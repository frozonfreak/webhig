import assert from 'node:assert/strict';
import { Browser, findBrowser } from '../support/chromium.mjs';

const fixture = (file) => new URL(file, import.meta.url).href;
const browser = new Browser(findBrowser());
const enter = (page) => page.key('Enter', 'Enter', 13, '\r');
const activeId = (page) => page.evaluate('document.activeElement.id');

function reachesElement(page, id) {
  return page.evaluate(`(() => {
    const element = document.getElementById(${JSON.stringify(id)});
    const rect = element.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + Math.min(8, rect.height / 2));
    return element.contains(hit);
  })()`);
}

try {
  await browser.launch();
  const normal = await browser.open(fixture('hybrid.html'));
  assert.equal(
    await normal.evaluate('document.getElementById("fixture-notice").checkVisibility()'),
    true,
  );
  assert.equal(
    await normal.evaluate('getComputedStyle(document.getElementById("fixture-header")).position'),
    'sticky',
  );

  await normal.evaluate('document.getElementById("replay").focus()');
  await enter(normal);
  assert.equal(
    await normal.evaluate('document.getElementById("notebook").getAnimations().length'),
    1,
  );
  await normal.evaluate('document.querySelector("main a").click()');
  assert.equal(await normal.evaluate('location.hash'), '#workflow');
  assert.ok(
    await reachesElement(normal, 'workflow-title'),
    'the active effect and notice leave the workflow heading visible',
  );

  await normal.evaluate('document.getElementById("workflow").focus()');
  await normal.key('Tab', 'Tab', 9);
  assert.equal(await activeId(normal), 'publication-details');
  assert.ok(
    await reachesElement(normal, 'publication-details'),
    'the header and notice leave the focused disclosure reachable',
  );
  await enter(normal);
  assert.equal(
    await normal.evaluate('document.getElementById("publication-details").parentElement.open'),
    true,
  );
  await normal.key('Tab', 'Tab', 9);
  assert.equal(await activeId(normal), 'preview-publication');
  await enter(normal);
  assert.equal(
    await normal.evaluate('document.querySelector("[role=status]").textContent.trim()'),
    'Preview complete. No observation was published.',
  );
  assert.equal(await normal.evaluate('location.hash'), '#workflow');
  await normal.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9,
    modifiers: 8,
  });
  await normal.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9,
    modifiers: 8,
  });
  assert.equal(await activeId(normal), 'publication-details');

  await normal.evaluate('document.getElementById("dismiss-notice").focus()');
  await enter(normal);
  assert.equal(await normal.evaluate('document.getElementById("fixture-notice").hidden'), true);
  assert.equal(await activeId(normal), 'workflow-nav');

  const deepLink = await browser.open(fixture('hybrid.html#main'), 'no-preference', {
    width: 1024,
    height: 660,
  });
  assert.ok(
    await reachesElement(deepLink, 'main'),
    'a direct fragment lands below the combined header',
  );
  await deepLink.evaluate(
    'document.documentElement.style.scrollPadding = "0px"; document.getElementById("main").scrollIntoView()',
  );
  assert.equal(
    await reachesElement(deepLink, 'main'),
    false,
    'the disposable missing offset reproduces fragment obstruction',
  );

  const narrow = await browser.open(fixture('hybrid.html'), 'reduce', { width: 320, height: 600 });
  assert.equal(await narrow.evaluate('innerWidth'), 320);
  assert.equal(
    await narrow.evaluate(
      'document.documentElement.scrollWidth <= document.documentElement.clientWidth',
    ),
    true,
  );
  assert.equal(
    await narrow.evaluate('getComputedStyle(document.getElementById("fixture-header")).position'),
    'static',
  );
  await narrow.evaluate('document.getElementById("replay").click()');
  assert.equal(
    await narrow.evaluate('document.getElementById("notebook").getAnimations().length'),
    0,
  );
  await narrow.evaluate('document.getElementById("publication-details").click()');
  assert.ok(await narrow.evaluate('document.querySelector("details p").checkVisibility()'));

  await narrow.send('Emulation.setScriptExecutionDisabled', { value: true });
  await narrow.reload();
  await narrow.send('Emulation.setScriptExecutionDisabled', { value: false });
  assert.equal(await narrow.evaluate('document.getElementById("enhancement").hidden'), true);
  assert.equal(
    await narrow.evaluate('document.getElementById("workflow-title").checkVisibility()'),
    true,
  );
  assert.ok(await narrow.evaluate('document.querySelector("main a[href]").checkVisibility()'));

  const documentPage = await browser.open(fixture('document.html#workflow'));
  assert.equal(
    await documentPage.evaluate('document.querySelector("#workflow h2").checkVisibility()'),
    true,
  );
  assert.equal(
    await documentPage.evaluate('document.querySelector("main form, [data-hig-motion-class]")'),
    null,
  );
  console.log('content-marketing composition regression passed');
} finally {
  await browser.close();
}
