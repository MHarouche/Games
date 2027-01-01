const { chromium } = require('playwright')
const { pathToFileURL } = require('node:url')
const path = require('node:path'),
  assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const errors = []
    page.on('pageerror', (err) => {
      console.error(err)
      errors.push(err.message)
    })
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.error(msg.text())
        errors.push(msg.text())
      }
    })
    const snap = async (name) => {
      await page.waitForTimeout(350)
      await page.screenshot({ path: 'tests/' + name + '.png' })
    }
    const hit = async (n, v = null, attr = 'do') =>
      page.evaluate(
        ([n, v, attr]) => {
          const b = (document.querySelector('dialog[open]') || document).querySelector(
            '[data-' + attr + '="' + n + '"]' + (v == null ? '' : '[data-value="' + v + '"]'),
          )
          if (!b || b.disabled) throw Error('Unavailable ' + n + ' ' + v)
          b.click()
        },
        [n, v, attr],
      )
    const room = (n, v) => hit(n, v, 'room')
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('elfenoffice.v1')).state)
    await page.goto(pathToFileURL(path.resolve('ElfenOffice.html')).href, {
      waitUntil: 'domcontentloaded',
    })
    await page.waitForSelector('body[data-ok]', { timeout: 45000 })
    await hit('speed', '0')
    await page.addInitScript(() => {
      const data = JSON.parse(localStorage.getItem('elfenoffice.v1'))
      if (!data) return
      if (data.state.coins > 0) return
      data.state.coins = 850
      localStorage.setItem('elfenoffice.v1', JSON.stringify(data))
    })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('body[data-ok]', { timeout: 45000 })
    await hit('edit')
    await hit('set', 'phoenix')
    await hit('set', 'gala')
    await snap('couture')
    await hit('commit')
    await hit('shop')
    await hit('catalog')
    await snap('catalog')
    for (const i of ['bed', 'plant', 'table', 'rug', 'couch', 'chair', 'lamp', 'library', 'vanity'])
      await hit('buyFurniture', 'blossom/' + i)
    await hit('housing')
    await hit('buyHouse')
    await room('place', 'blossom/bed')
    await page.mouse.move(338, 315)
    await snap('placing')
    await page.mouse.click(338, 315)
    assert.equal((await saved()).houses.dardalo.length, 1)
    await room('exit')
    await page.addInitScript(() => {
      const data = JSON.parse(localStorage.getItem('elfenoffice.v1'))
      if (!data) return
      if (data.state.houses.dardalo?.length !== 1) return
      data.state.houses.dardalo = [
        'bed',
        'plant',
        'table',
        'rug',
        'couch',
        'chair',
        'lamp',
        'library',
        'vanity',
      ].map((key, i) => {
        const [x, z, rot] = [
          [0, 0, 0],
          [5, 0, 0],
          [3, 3, 0],
          [3, 3, 0],
          [3, 2, 0],
          [5, 3, 1],
          [2, 1, 0],
          [3, 0, 0],
          [6, 0, 0],
        ][i]
        data.state.furniture['blossom/' + key] = 0
        return { id: 'blossom/' + key, x, z, rot }
      })
      localStorage.setItem('elfenoffice.v1', JSON.stringify(data))
    })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('body[data-ok]', { timeout: 45000 })
    await hit('housing')
    await hit('enterHouse')
    await snap('cottage')
    await page.mouse.click(568,376)
    await room('sit')
    await page.mouse.click(568,376)
    await room('move')
    await page.keyboard.press('r')
    await page.mouse.click(810,512)
    assert.equal((await saved()).houses.dardalo[4].rot,1)
    await room('exit')
    for (const realm of ['dardalo', 'shinoa', 'krypta', 'fairylimer']) {
      if (realm !== 'dardalo') {
        await hit('map')
        await hit('portal', realm)
      }
      await hit('dungeon')
      if (realm === 'dardalo') await snap('dungeon-menu')
      await hit('descend', '0')
      if (realm === 'dardalo') await room('spell', '2')
      await page.waitForTimeout(800)
      await snap('dungeon-' + realm)
      if (realm === 'dardalo') {
        await page.waitForFunction(
          () => JSON.parse(localStorage.getItem('elfenoffice.v1')).state.profiles[0].xp > 0,
          null,
          { timeout: 35000 },
        )
      }
      await room('exit')
      console.log(realm, 'visited')
    }
    const before = await saved()
    assert.ok(before.profiles[0].xp > 0)
    assert.equal(before.profiles[0].wings, 'phoenix')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('body[data-ok]', { timeout: 45000 })
    await hit('dungeon')
    assert.match(await page.innerText('#dialog'), new RegExp('XP ' + before.profiles[0].xp + ' /'))
    await hit('close')
    await hit('settings')
    await page.selectOption('#language', 'pt')
    await hit('close')
    await hit('dungeon')
    assert.match(await page.innerText('#dialog'),/Abadia da Raiz Oca/)
    await hit('close')
    await hit('housing')
    await hit('catalog')
    assert.match(await page.innerText('#dialog'),/Cama com dossel/)
    assert.deepEqual(errors, [])
    console.log('Wardrobe, housing, dungeon visits and saved XP verified')
  } finally {
    await browser.close()
  }
})().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
