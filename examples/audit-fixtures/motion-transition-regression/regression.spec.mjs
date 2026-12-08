import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Browser, findBrowser } from '../support/chromium.mjs';

const fixedDir = path.dirname(fileURLToPath(import.meta.url));
const css = fs.readFileSync(path.join(fixedDir, 'fixture.css'), 'utf8');
const html = fs.readFileSync(path.join(fixedDir, 'index.html'), 'utf8');
const script = fs.readFileSync(path.join(fixedDir, 'fixture.js'), 'utf8');
const readme = fs.readFileSync(path.join(fixedDir, 'README.md'), 'utf8');

function ruleBodies(source, selector) {
  const bodies = [];
  const re = /(^|\n)\s*([^{}]+)\{([^}]*)\}/g;
  let match = re.exec(source);
  while (match) {
    const selectors = match[2].split(',').map((item) => item.trim());
    if (selectors.includes(selector)) bodies.push(match[3]);
    match = re.exec(source);
  }
  return bodies;
}

function tokenMap(block) {
  const map = new Map();
  for (const match of block.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    map.set(`--${match[1]}`, match[2].trim());
  }
  return map;
}

function resolveToken(map, value, depth = 0) {
  if (depth > 8) throw new Error(`token cycle at ${value}`);
  const varMatch = value.match(/^var\((--[a-z0-9-]+)\)$/);
  if (!varMatch) return value;
  const next = map.get(varMatch[1]);
  if (!next) throw new Error(`missing token ${varMatch[1]}`);
  return resolveToken(map, next, depth + 1);
}

function channel(value) {
  const scaled = value / 255;
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const normalized = hex.replace('#', '');
  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
}

function contrast(foreground, background) {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

function assertSource() {
  assert.match(readme, /illustrative/i);
  assert.match(readme, /normative/i);
  assert.doesNotMatch(readme, /https?:\/\/\S*1human/i);
  assert.doesNotMatch(html + script + css, /aria-live|role="alert"|role="status"/);

  const conforming = ruleBodies(css, '.fixture-button').join('\n');
  assert.match(conforming, /transition-property:\s*background-color,\s*transform;/);
  assert.doesNotMatch(conforming, /transition\s*:\s*[^;\n]*\ball\b/);

  const negative = ruleBodies(css, '.fixture-button--negative').join('\n');
  assert.match(negative, /transition\s*:\s*all\s+var\(--motion-duration-fast\)/);

  const shorthand = [...css.matchAll(/transition\s*:\s*[^;\n]*\ball\b/gi)];
  assert.equal(shorthand.length, 1, 'planted unscoped transition must appear once');
  assert.match(css, /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/);
  assert.match(css, /inline-size:\s*var\(--fixture-button-inline-rest\)/);
  assert.match(css, /inline-size:\s*var\(--fixture-button-inline-invalid\)/);

  for (const line of css.split(/\r?\n/)) {
    if (line.includes('#') && !line.includes('--')) {
      throw new Error(`hex outside a token declaration: ${line.trim()}`);
    }
  }

  assert.match(html, /<button[\s\S]*id="conform-button"/);
  assert.match(html, /<button[\s\S]*id="negative-button"/);
  assert.match(html, /<label[^>]*for="reference-code"/);
  assert.match(html, /aria-describedby="reference-code-error"/);
  assert.match(html, /Error: Enter the 6-digit reference code\./);
  assert.match(html, /Deliberately non-conformant/);
  assert.match(html, /fixture instrumentation/);
  assert.doesNotMatch(script, /innerHTML|insertAdjacentHTML/);

  const rootBlocks = [...css.matchAll(/:root\s*\{([^}]*)\}/g)].map((match) => match[1]);
  assert.ok(rootBlocks.length >= 2, 'light and dark token blocks');
  const light = tokenMap(rootBlocks[0]);
  const dark = new Map(light);
  for (const [key, value] of tokenMap(rootBlocks[1])) dark.set(key, value);

  const pairs = [
    ['--button-fg', '--button-bg', 4.5],
    ['--button-fg', '--button-bg-active', 4.5],
    ['--status-danger-text', '--surface-base', 4.5],
    ['--text-primary', '--surface-base', 4.5],
    ['--text-secondary', '--surface-base', 4.5],
    ['--focus-ring', '--surface-base', 3],
  ];
  for (const [theme, map] of [
    ['light', light],
    ['dark', dark],
  ]) {
    for (const [foreground, background, minimum] of pairs) {
      const ratio = contrast(
        resolveToken(map, `var(${foreground})`),
        resolveToken(map, `var(${background})`),
      );
      assert.ok(
        ratio >= minimum,
        `${theme} ${foreground} on ${background} contrast ${ratio.toFixed(2)} < ${minimum}`,
      );
    }
  }
}

function near(actual, expected, tolerance = 1.5) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `expected ${expected}px ± ${tolerance}, received ${actual}`,
  );
}

function assertNoDimensionInterpolation(samples) {
  const between = samples.filter((value) => value > 148 && value < 232);
  assert.deepEqual(between, [], `width interpolated: ${samples.join(', ')}`);
}

async function readButton(page, id) {
  return page.evaluate(`(() => {
    const el = document.getElementById(${JSON.stringify(id)});
    const style = getComputedStyle(el);
    return {
      transitionProperty: style.transitionProperty,
      transitionDuration: style.transitionDuration,
      width: el.getBoundingClientRect().width,
      invalid: el.classList.contains('is-invalid'),
    };
  })()`);
}

async function pressSnapshot(page, id) {
  const target = await page.box(id);
  const before = await page.evaluate(`(() => {
    const el = document.getElementById(${JSON.stringify(id)});
    const style = getComputedStyle(el);
    return { background: style.backgroundColor, transform: style.transform };
  })()`);
  const pointer = {
    x: target.x,
    y: target.y,
    button: 'left',
    pointerType: 'mouse',
  };
  await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...pointer, buttons: 0 });
  await page.send('Input.dispatchMouseEvent', {
    type: 'mousePressed',
    ...pointer,
    buttons: 1,
    clickCount: 1,
  });
  const during = await page.evaluate(`(() => {
    const el = document.getElementById(${JSON.stringify(id)});
    for (const animation of el.getAnimations()) {
      const timing = animation.effect && animation.effect.getComputedTiming();
      if (!timing || typeof timing.duration !== 'number') continue;
      animation.pause();
      animation.currentTime = timing.duration;
    }
    const style = getComputedStyle(el);
    const hit = document.elementFromPoint(${target.x}, ${target.y});
    return {
      background: style.backgroundColor,
      transform: style.transform,
      active: el.matches(':active'),
      hit: hit && hit.id,
    };
  })()`);
  await page.send('Input.dispatchMouseEvent', {
    type: 'mouseReleased',
    ...pointer,
    buttons: 0,
    clickCount: 1,
  });
  return { before, during, target };
}

async function activateAndMeasure(page, id) {
  return page.evaluate(
    `(() => new Promise((resolve) => {
      const el = document.getElementById(${JSON.stringify(id)});
      const samples = [];
      const dimRuns = [];
      let mid = null;
      let atStart = null;
      const onRun = (event) => {
        if (event.target !== el) return;
        if (!['inline-size', 'width', 'block-size', 'height'].includes(event.propertyName)) return;
        dimRuns.push(event.propertyName);
        const animation = el.getAnimations().find((item) => item.transitionProperty === event.propertyName);
        if (!animation || mid !== null) return;
        animation.pause();
        const duration = animation.effect.getComputedTiming().duration;
        animation.currentTime = 0;
        atStart = el.getBoundingClientRect().width;
        for (let step = 1; step < 20 && mid === null; step += 1) {
          animation.currentTime = (duration * step) / 20;
          const width = el.getBoundingClientRect().width;
          if (width > atStart + 8 && width < atStart + 92) mid = width;
        }
        animation.currentTime = duration;
      };
      el.addEventListener('transitionrun', onRun);
      el.click();
      const started = performance.now();
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        el.removeEventListener('transitionrun', onRun);
        resolve({
          samples,
          dimRuns,
          mid,
          atStart,
          width: el.getBoundingClientRect().width,
        });
      };
      const tick = () => {
        samples.push(Number(el.getBoundingClientRect().width.toFixed(2)));
        if (performance.now() - started < 280) requestAnimationFrame(tick);
        else finish();
      };
      requestAnimationFrame(tick);
      setTimeout(finish, 1000);
    }))()`,
    { awaitPromise: true },
  );
}

async function armDimensionSeek(page, id) {
  await page.evaluate(`(() => {
    const el = document.getElementById(${JSON.stringify(id)});
    window.__dimensionSeek = new Promise((resolve) => {
      const timer = setTimeout(() => resolve({ fired: false, mid: null }), 600);
      el.addEventListener('transitionrun', (event) => {
        if (event.propertyName !== 'inline-size' && event.propertyName !== 'width') return;
        clearTimeout(timer);
        const animation = el.getAnimations().find((item) => item.transitionProperty === event.propertyName);
        let mid = null;
        if (animation) {
          animation.pause();
          const duration = animation.effect.getComputedTiming().duration;
          animation.currentTime = 0;
          const atStart = el.getBoundingClientRect().width;
          for (let step = 1; step < 20 && mid === null; step += 1) {
            animation.currentTime = (duration * step) / 20;
            const width = el.getBoundingClientRect().width;
            if (width > atStart + 8 && width < atStart + 92) mid = width;
          }
          animation.currentTime = duration;
        }
        resolve({ fired: true, property: event.propertyName, mid });
      });
    });
  })()`);
}

async function validationState(page) {
  return page.evaluate(`(() => {
    const field = document.getElementById('reference-code');
    const error = document.getElementById('reference-code-error');
    return {
      activeId: document.activeElement && document.activeElement.id,
      invalid: field.getAttribute('aria-invalid'),
      describedBy: field.getAttribute('aria-describedby'),
      hidden: error.hidden,
      text: error.textContent.trim(),
      liveCount: document.querySelectorAll('[aria-live], [role="alert"], [role="status"]').length,
    };
  })()`);
}

function assertValidation(state) {
  assert.equal(state.hidden, false);
  assert.equal(state.invalid, 'true');
  assert.equal(state.describedBy, 'reference-code-error');
  assert.equal(state.text, 'Error: Enter the 6-digit reference code.');
  assert.equal(state.liveCount, 0);
  assert.equal(state.activeId, 'reference-code');
}

async function runBrowser() {
  const browser = new Browser(findBrowser());
  await browser.launch();
  let failure = null;
  try {
    const normal = await browser.open(new URL('index.html', import.meta.url).href);
    const initial = await readButton(normal, 'conform-button');
    const initialNegative = await readButton(normal, 'negative-button');
    const initialValidation = await validationState(normal);
    near(initial.width, 140);
    near(initialNegative.width, 140);
    assert.equal(initial.invalid, false);
    assert.equal(initial.transitionProperty, 'background-color, transform');
    assert.equal(initial.transitionDuration, '0.1s');
    assert.equal(initialNegative.transitionProperty, 'all');
    assert.doesNotMatch(initial.transitionProperty, /\ball\b|\bwidth\b|\bheight\b|\binline-size\b/);
    assert.equal(initialValidation.hidden, true);
    assert.equal(initialValidation.invalid, 'false');

    const conformPress = await pressSnapshot(normal, 'conform-button');
    assert.equal(conformPress.during.active, true, JSON.stringify(conformPress));
    assert.notEqual(
      conformPress.during.background,
      conformPress.before.background,
      JSON.stringify(conformPress),
    );
    assert.notEqual(conformPress.during.transform, 'none', JSON.stringify(conformPress));
    assert.match(conformPress.during.transform, /matrix\(0\.9/, JSON.stringify(conformPress));
    assert.notEqual(
      conformPress.during.transform,
      conformPress.before.transform,
      JSON.stringify(conformPress),
    );

    await normal.reload();
    const conformWatch = await activateAndMeasure(normal, 'conform-button');
    near(conformWatch.width, 240);
    assert.equal(conformWatch.mid, null);
    assert.deepEqual(conformWatch.dimRuns, []);
    assertNoDimensionInterpolation(conformWatch.samples);
    assertValidation(await validationState(normal));

    await normal.reload();
    const sought = await activateAndMeasure(normal, 'negative-button');
    near(sought.width, 240);
    near(sought.atStart, 140);
    assert.ok(
      sought.dimRuns.includes('inline-size') || sought.dimRuns.includes('width'),
      `dimension transition did not run: ${JSON.stringify(sought)}`,
    );
    assert.ok(
      sought.mid > 148 && sought.mid < 232,
      `expected an intermediate width, received ${sought.mid} from ${JSON.stringify(sought)}`,
    );

    await normal.reload();
    await normal.evaluate(`document.getElementById('reference-code').focus()`);
    await normal.key('Tab', 'Tab', 9);
    const focused = await normal.evaluate(`(() => {
      const el = document.activeElement;
      const style = getComputedStyle(el);
      return { id: el.id, outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
    })()`);
    assert.equal(focused.id, 'conform-button');
    assert.notEqual(focused.outlineStyle, 'none');
    assert.ok(Number.parseFloat(focused.outlineWidth) >= 3, focused.outlineWidth);
    await normal.key('Enter', 'Enter', 13, '\r');
    const afterEnter = await readButton(normal, 'conform-button');
    near(afterEnter.width, 240);
    assert.equal(afterEnter.invalid, true);
    assertValidation(await validationState(normal));
    const negativeUntouched = await readButton(normal, 'negative-button');
    near(negativeUntouched.width, 140);

    await normal.reload();
    await normal.evaluate(`document.getElementById('conform-button').focus()`);
    await normal.key('Tab', 'Tab', 9);
    const negativeFocus = await normal.evaluate('document.activeElement.id');
    assert.equal(negativeFocus, 'negative-button');
    await armDimensionSeek(normal, 'negative-button');
    await normal.key(' ', 'Space', 32, ' ');
    const spaceSeek = await normal.evaluate('window.__dimensionSeek', { awaitPromise: true });
    const afterSpace = await readButton(normal, 'negative-button');
    near(afterSpace.width, 240);
    assert.equal(spaceSeek.fired, true, JSON.stringify(spaceSeek));
    assert.ok(spaceSeek.mid > 148 && spaceSeek.mid < 232, JSON.stringify(spaceSeek));
    assertValidation(await validationState(normal));

    const reduced = await browser.open(new URL('index.html', import.meta.url).href, 'reduce');
    const reducedButton = await readButton(reduced, 'conform-button');
    assert.equal(reducedButton.transitionDuration, '0s');
    const reducedPress = await pressSnapshot(reduced, 'conform-button');
    assert.equal(reducedPress.during.active, true, JSON.stringify(reducedPress));
    assert.equal(reducedPress.during.transform, 'none', JSON.stringify(reducedPress));
    assert.notEqual(
      reducedPress.during.background,
      reducedPress.before.background,
      JSON.stringify(reducedPress),
    );
    await reduced.reload();
    const reducedWatch = await activateAndMeasure(reduced, 'conform-button');
    near(reducedWatch.width, 240);
    assert.equal(reducedWatch.mid, null);
    assert.deepEqual(reducedWatch.dimRuns, []);
    assertNoDimensionInterpolation(reducedWatch.samples);
    assertValidation(await validationState(reduced));

    const nodes = await reduced.axNodes();
    const textbox = nodes.find(
      (node) =>
        node.role?.value === 'textbox' && (node.name?.value || '').includes('Reference code'),
    );
    assert.ok(textbox, 'accessibility tree is missing the reference code field');
    const invalid = (textbox.properties || []).find((property) => property.name === 'invalid');
    assert.equal(invalid?.value?.value, 'true');
    const described = `${textbox.description?.value || ''} ${(textbox.properties || [])
      .map((property) => JSON.stringify(property.value?.value ?? ''))
      .join(' ')}`;
    assert.match(described, /6-digit reference code/);
    const alerts = nodes.filter(
      (node) => node.role?.value === 'alert' || node.role?.value === 'status',
    );
    assert.deepEqual(alerts, []);
    const conformNode = nodes.find(
      (node) =>
        node.role?.value === 'button' && (node.name?.value || '').includes('Conforming control'),
    );
    const negativeNode = nodes.find(
      (node) =>
        node.role?.value === 'button' &&
        (node.name?.value || '').includes('Deliberately non-conformant'),
    );
    assert.ok(conformNode, 'conforming button name missing from the accessibility tree');
    assert.ok(negativeNode, 'comparison button name missing from the accessibility tree');
    assert.match(conformNode.name.value, /Check code/);
    assert.match(negativeNode.name.value, /Check code/);
    console.log(
      `observed rest ${initial.width}px → invalid ${conformWatch.width}px; negative interior ${sought.mid}px; keyboard interior ${spaceSeek.mid}px`,
    );
  } catch (error) {
    failure = error;
  } finally {
    await browser.close();
  }
  if (failure) throw failure;
}

assertSource();
await runBrowser();
console.log('motion-transition-regression passed');
