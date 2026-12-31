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
    const page = await browser.newPage({ viewport: { width: 1220, height: 780 } })
    const errors = []
    page.on('pageerror', (err) => {
      console.log(err.stack)
      errors.push(err.message)
    })
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.log(msg.text())
        errors.push(msg.text())
      }
    })
    const snap = async (name) => {
      await page.waitForTimeout(370)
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
            '[data-do="' + n + '"]' + (v ? '[data-value="' + v + '"]' : ''),
          )
          if (!b || b.disabled) throw Error('Missing/disabled ' + n + ' ' + v)
          b.click()
        },
        [name, v],
      )
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('elfenoffice.v1')).state)
    await hit('speed', '0')
    await hit('fly')
    await page.waitForTimeout(900)
    await hit('fly')
    await hit('skills')
    await hit('cast', '2')
    await page.waitForTimeout(800)
    await snap('spell')
    await hit('arcade')
    await hit('level', '0')
    await hit('move', '3')
    await snap('game-dardalo')
    for (let i = 0; i < 22; i++) {
      if (await page.locator('#arcResult').innerText()) break
      await hit('move', i % 2 === 0 ? '1' : '3')
      await page.waitForTimeout(70)
    }
    await page.waitForFunction(() => document.querySelector('#arcResult')?.textContent)
    console.log('RPG', await page.innerText('#arcResult'))
    await hit('close')
    assert.equal((await saved()).coins, 15)
    await hit('shop')
    await hit('shelf', 'buff')
    await hit('buy', 'might')
    await hit('close')
    assert.equal((await saved()).coins, 3)
    await hit('edit')
    await hit('set', 'vampire')
    await snap('vampire')
    await hit('set', 'shirt')
    await snap('social')
    await hit('set', 'shinoa')
    await hit('commit')
    await page.waitForTimeout(1100)
    await snap('office-shinoa')
    await hit('travel')
    await page.waitForTimeout(2800)
    for (const realm of ['shinoa', 'krypta', 'fairylimer', 'dardalo']) {
      if (realm !== 'shinoa') {
        await hit('map')
        await hit('portal', realm)
        await page.waitForTimeout(1100)
      }
      await hit('speed', '0')
      await snap(realm)
      assert.equal((await saved()).actors[0].realm, realm)
      assert.equal(await page.isVisible('[data-do=fight]'), realm !== 'fairylimer')
      await hit('quests')
      await hit('close')
      await hit('shop')
      await snap('shop-' + realm)
      await hit('close')
      await hit('arcade')
      await hit('level', '2')
      await hit('move', realm === 'krypta' ? '2' : realm === 'dardalo' ? '1' : 'start')
      await page.waitForTimeout(550)
      await snap('game-' + realm)
      await hit('close')
      console.log(realm, 'OK')
    }
    await page.reload()
    await page.waitForSelector('body[data-ok]', { timeout: 45000 })
    await hit('speed', '0')
    assert.equal((await saved()).actors[0].realm, 'shinoa')
    assert.equal((await saved()).actors[0].sp <= 100, true)
    await hit('map')
    await snap('atlas')
    await hit('close')
    await hit('fight')
    await hit('duel')
    await page.keyboard.down('d')
    await page.waitForTimeout(610)
    await page.keyboard.up('d')
    await page.keyboard.press('3')
    await page.waitForTimeout(400)
    await snap('combat')
    await hit('stopFight')
    await hit('settings')
    await page.selectOption('#language', 'pt')
    await hit('close')
    await hit('skills')
    await snap('skills')
    await hit('close')
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()
