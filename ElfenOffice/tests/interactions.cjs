const { chromium } = require('playwright')
const { pathToFileURL } = require('url')
const path = require('path'),
  assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1250, height: 780 } })
    const errors = []
    page.on('pageerror', (e) => {
      console.error(e.stack)
      errors.push(e.message)
    })
    const snap = async (name) => page.screenshot({ path: 'tests/' + name + '.png' })
    await page.goto(pathToFileURL(path.resolve('ElfenOffice.html')).href, {
      waitUntil: 'domcontentloaded',
    })
    await page.waitForSelector('body[data-ok]', { timeout: 45000 })
    const click = async (name, v = '') =>
      page.evaluate(
        ([n, v]) => {
          const e = (document.querySelector('dialog[open]') || document).querySelector(
            '[data-do="' +
              n +
              '"]' +
              (v ? '[data-value="' + v + '"],[data-do="' + n + '"][data-id="' + v + '"]' : ''),
          )
          if (!e || e.disabled)
            throw Error(n + ' ' + v + ' ' + document.querySelector('dialog')?.innerText)
          e.click()
        },
        [name, v],
      )
    await click('speed', '0')
    await page.mouse.click(405, 287)
    await page.locator('[data-do="sit"]').first().waitFor({ timeout: 5000 })
    await click('sit', 'desk2')
    await page.waitForFunction(() => document.querySelector('#status')?.innerText.includes('Seated'))
    await page.waitForTimeout(450)
    await snap('seated')
    await click('actor')
    await click('act', 'idle')
    await click('actor')
    await click('seats')
    await click('sit', 'sofa0')
    await page.waitForFunction(() => document.querySelector('#status')?.innerText.includes('Seated'))
    await page.waitForTimeout(450)
    await snap('sofa')
    await click('map')
    await click('visit', 'shop')
    await page.waitForSelector('.encounter', { timeout: 22000 })
    await snap('greeting')
    await click('shop')
    await click('close')
    await click('map')
    await click('visit', 'arcade')
    await page.waitForSelector('.encounter', { timeout: 22000 })
    await click('arcade')
    await click('close')
    console.log('Chair, sofa, shop and arcade OK')
    await click('speed', '0')
    await click('mail')
    await click('address', 'muse')
    await click('invite')
    await click('close')
    await page.reload()
    await page.waitForSelector('body[data-ok]', { timeout: 45000 })
    await click('focus', 'chiara')
    await click('talk')
    await click('meet', 'muse')
    await snap('interactions')
    await click('together', 'hug')
    await page.waitForSelector('.saying', { timeout: 17000 })
    await page.waitForTimeout(4400)
    await snap('embrace')
    assert.equal(await page.locator('dialog[open]').count(), 0)
    assert.deepEqual(errors, [])
    console.log('Social menu and hug OK')
  } finally {
    await browser.close()
  }
})()
