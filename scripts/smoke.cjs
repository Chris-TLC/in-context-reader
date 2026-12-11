const assert = require('node:assert/strict');
const { _electron: electron } = require('playwright-core');

(async () => {
  const executablePath = process.argv[2];
  const instance = await electron.launch({ executablePath, args: [], timeout: 60000 });
  try {
    const page = await instance.firstWindow();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.context().setOffline(true);
    await page.reload();
    await page.waitForSelector('#prose p');
    assert.equal(await page.title(), '托福语境读本');
    assert.equal(await page.locator('.brand').innerText(), '托福语境读本');
    assert.equal(await instance.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getTitle()), '托福语境读本');
    assert.equal(await page.locator('#title').innerText(), 'Enough Flour');
    await page.locator('#sidebarToggle').click();
    assert.equal(await page.locator('#sidebarRail').isVisible(), false);
    await page.locator('#searchBtn').click();
    await page.locator('#query').fill('quasar');
    await page.locator('.entry').first().click();
    assert.equal(await page.locator('#title').innerText(), 'Four Points of Light');
    assert.match(await page.locator('#prose .selected mark').first().innerText(), /quasar/i);
    await page.emulateMedia({ colorScheme: 'dark' });
    assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).colorScheme), 'dark');
    assert.deepEqual(errors, []);
    console.log('Packaged app opened, read and searched offline, collapsed the sidebar, and changed theme.');
  } finally {
    await instance.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
