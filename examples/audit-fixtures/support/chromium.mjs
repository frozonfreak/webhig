import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Node 20 exposes the WebSocket client only with --experimental-websocket.
// Node 22+ provides globalThis.WebSocket without that flag. CI invokes this
// file as `node regression.spec.mjs`, so relaunch once when the constructor
// is missing. The env guard stops a loop if the flag does not enable it.
if (typeof globalThis.WebSocket !== 'function') {
  if (process.env.WEB_HIG_EXPERIMENTAL_WEBSOCKET === '1') {
    throw new Error(
      'globalThis.WebSocket is not a constructor. Use Node 22+, or Node 20.10+ with --experimental-websocket.',
    );
  }
  const relaunched = spawnSync(
    process.execPath,
    ['--experimental-websocket', ...process.execArgv, ...process.argv.slice(1)],
    {
      stdio: 'inherit',
      env: { ...process.env, WEB_HIG_EXPERIMENTAL_WEBSOCKET: '1' },
    },
  );
  process.exit(relaunched.status === null ? 1 : relaunched.status);
}

function which(command) {
  const finder = process.platform === 'win32' ? 'where.exe' : 'which';
  const result = spawnSync(finder, [command], { encoding: 'utf8' });
  if (result.status !== 0) return null;
  return (
    result.stdout
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find(Boolean) || null
  );
}

export function findBrowser() {
  const fromEnv = process.env.WEB_HIG_BROWSER;
  if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
  if (fromEnv) {
    const resolved = which(fromEnv);
    if (resolved) return resolved;
  }
  const candidates =
    process.platform === 'win32'
      ? [
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        ]
      : [
          '/usr/bin/google-chrome-stable',
          '/usr/bin/google-chrome',
          '/usr/bin/chromium',
          '/usr/bin/chromium-browser',
        ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  for (const command of ['msedge', 'google-chrome-stable', 'google-chrome', 'chromium', 'chrome']) {
    const resolved = which(command);
    if (resolved && fs.existsSync(resolved)) return resolved;
  }
  throw new Error('No Chromium-family browser found. Set WEB_HIG_BROWSER to a browser executable.');
}

function killTree(child) {
  if (!child?.pid) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    child.kill('SIGKILL');
  }
}

export class Browser {
  constructor(executable) {
    this.executable = executable;
    this.userData = fs.mkdtempSync(path.join(os.tmpdir(), 'hig-browser-'));
    this.child = null;
    this.ws = null;
    this.nextId = 0;
    this.pending = new Map();
    this.listeners = [];
  }

  async launch() {
    const args = [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--disable-sync',
      '--remote-debugging-port=0',
      '--remote-allow-origins=*',
      `--user-data-dir=${this.userData}`,
      'about:blank',
    ];
    if (process.env.CI) args.splice(1, 0, '--no-sandbox', '--disable-dev-shm-usage');
    this.child = spawn(this.executable, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    const endpoint = await new Promise((resolve, reject) => {
      let buffer = '';
      const timer = setTimeout(
        () => reject(new Error('browser did not open a debugging port')),
        20000,
      );
      const onData = (chunk) => {
        buffer += chunk.toString();
        const match = buffer.match(/DevTools listening on (ws:\/\/\S+)/);
        if (match) {
          clearTimeout(timer);
          resolve(match[1]);
        }
      };
      this.child.stderr.on('data', onData);
      this.child.stdout.on('data', onData);
      this.child.once('exit', (code) => {
        clearTimeout(timer);
        reject(new Error(`browser exited before debugging port was ready (${code})`));
      });
    });
    this.ws = new globalThis.WebSocket(endpoint);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener(
        'error',
        () => reject(new Error('browser debugging socket failed')),
        {
          once: true,
        },
      );
    });
    this.ws.addEventListener('message', (event) => {
      const text = typeof event.data === 'string' ? event.data : String(event.data);
      const message = JSON.parse(text);
      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject } = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) reject(new Error(message.error.message));
        else resolve(message.result ?? {});
        return;
      }
      for (const listener of this.listeners) listener(message);
    });
  }

  send(method, params = {}, sessionId) {
    const id = ++this.nextId;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
    });
  }

  waitFor(sessionId, method, timeoutMs = 10000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.listeners = this.listeners.filter((item) => item !== onMessage);
        reject(new Error(`timeout waiting for ${method}`));
      }, timeoutMs);
      const onMessage = (message) => {
        if (message.method === method && message.sessionId === sessionId) {
          clearTimeout(timer);
          this.listeners = this.listeners.filter((item) => item !== onMessage);
          resolve(message.params ?? {});
        }
      };
      this.listeners.push(onMessage);
    });
  }

  async open(url, reducedMotion = 'no-preference', viewport = { width: 1280, height: 900 }) {
    const { targetId } = await this.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await this.send('Target.attachToTarget', { targetId, flatten: true });
    await this.send('Page.enable', {}, sessionId);
    await this.send('Runtime.enable', {}, sessionId);
    await this.send('Accessibility.enable', {}, sessionId);
    await this.send(
      'Emulation.setDeviceMetricsOverride',
      { ...viewport, deviceScaleFactor: 1, mobile: false },
      sessionId,
    );
    await this.send(
      'Emulation.setEmulatedMedia',
      {
        features: [
          { name: 'prefers-reduced-motion', value: reducedMotion },
          { name: 'prefers-color-scheme', value: 'light' },
        ],
      },
      sessionId,
    );
    const loaded = this.waitFor(sessionId, 'Page.loadEventFired');
    await this.send('Page.navigate', { url }, sessionId);
    await loaded;
    await this.send('Target.activateTarget', { targetId });
    return new Page(this, sessionId, targetId);
  }

  async close() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    killTree(this.child);
    this.child = null;
    for (let attempt = 0; attempt < 8; attempt += 1) {
      try {
        fs.rmSync(this.userData, { recursive: true, force: true });
        return;
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    }
  }
}

class Page {
  constructor(browser, sessionId, targetId) {
    this.browser = browser;
    this.sessionId = sessionId;
    this.targetId = targetId;
  }

  send(method, params) {
    return this.browser.send(method, params, this.sessionId);
  }

  async evaluate(expression, { awaitPromise = false } = {}) {
    const result = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      const text = result.exceptionDetails.text || 'evaluation failed';
      const description = result.exceptionDetails.exception?.description || '';
      throw new Error(`${text} ${description}`.trim());
    }
    return result.result?.value;
  }

  async reload() {
    const loaded = this.browser.waitFor(this.sessionId, 'Page.loadEventFired');
    await this.send('Page.reload', { ignoreCache: true });
    await loaded;
  }

  async box(id) {
    return this.evaluate(`(() => {
      const el = document.getElementById(${JSON.stringify(id)});
      const rect = el.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, width: rect.width };
    })()`);
  }

  async key(keyName, code, virtualKey, text = '') {
    const base = {
      key: keyName,
      code,
      windowsVirtualKeyCode: virtualKey,
      nativeVirtualKeyCode: virtualKey,
    };
    await this.send('Input.dispatchKeyEvent', {
      ...base,
      type: 'keyDown',
      text,
      unmodifiedText: text,
    });
    await this.send('Input.dispatchKeyEvent', { ...base, type: 'keyUp' });
  }

  async axNodes() {
    const tree = await this.send('Accessibility.getFullAXTree');
    return tree.nodes ?? [];
  }
}
