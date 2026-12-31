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
    page.on('pageerror', (err) => {
      console.log(err.message)
      errors.push(err.message)
    })
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.log(msg.text())
        errors.push(msg.text())
      }
    })
    const snap = async (name) => {
      await page.waitForTimeout(360)
      await page.screenshot({ path: 'tests/' + name + '.png' })
    }
    await page.goto(pathToFileURL(path.resolve('ElfenOffice.html')).href, {
      waitUntil: 'domcontentloaded',
    })
    await page.waitForSelector('body[data-ok]', { timeout: 45000 })
    const hit = async (name, v = '') =>
      page.evaluate(
        ([n, v]) => {
          const b = (document.querySelector('dialog[open]') || document).querySelector(
            '[data-do="' +
              n +
              '"]' +
              (v ? '[data-' + (n === 'address' || n === 'duel' ? 'id' : 'value') + '="' + v + '"]' : ''),
          )
          if (!b) throw Error('Missing ' + n)
          b.click()
        },
        [name, v],
      )
    await hit('speed', '0')
    await snap('ElfenOffice')
    await hit('edit')
    await snap('elfvisual')
    await hit('close')
    await hit('mail')
    await hit('address', 'muse')
    await hit('invite')
    await page.fill('#letter', '{"id":"m1","actions":["wave","tea","chat"]}')
    await hit('send')
    console.log('Muse OK')
    await page.evaluate(() => document.querySelector('[data-do="focus"][data-id="chiara"]').click())
    await hit('close')
    await hit('map')
    await hit('act', 'fruit')
    await hit('speed', '3')
    await page.waitForFunction(
      () => JSON.parse(localStorage.getItem('elfenoffice.v1')).state.bag[0] > 0,
      {},
      { timeout: 55000, polling: 500 },
    )
    await hit('speed', '0')
    await snap('orchard')
    console.log('Fruit OK')
    await hit('fight')
    await snap('rivals')
    await hit('duel', 'muse')
    await page.waitForTimeout(1600)
    await snap('duel')
    await page.waitForFunction(
      () => !document.querySelector('[data-do="power"]').disabled,
      {},
      { timeout: 35000, polling: 500 },
    )
    await hit('power')
    await hit('eatFight')
    console.log('Attack, spell and healing OK')
    await page.waitForFunction(
      () => document.querySelector('#result')?.textContent,
      {},
      { timeout: 50000, polling: 500 },
    )
    console.log(await page.innerText('#result'))
    await hit('stopFight')
    // Either character can win. At 1 HP another duel is locked until recovery.
    await hit('speed', '3')
    await page.waitForFunction(() => Number(document.querySelector('#hp')?.dataset.hp) > 10)
    await hit('speed', '0')
    await hit('fruit')
    await snap('bag')
    await hit('close')
    await hit('settings')
    await page.selectOption('#language', 'pt')
    await hit('close')
    await hit('fight')
    console.log(await page.innerText('dialog'))
    await hit('duel', 'training')
    await snap('training')
    await hit('stopFight')
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()
