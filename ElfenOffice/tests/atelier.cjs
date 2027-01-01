const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { execFileSync } = require('node:child_process')
const local = path.resolve('Atelier.local.html')
execFileSync(process.execPath, ['scripts/atelier.mjs', local])
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const errors = []
    const page = await browser.newPage({ viewport: { width: 1400, height: 910 } })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.goto(pathToFileURL(local).href)
    await page.waitForSelector('body[data-ready]')
    const key = (k) => page.locator('[data-key="' + k + '"]')
    const pick = async (k) => key(k).click()
    const snap = async (name) => {
      await page.waitForTimeout(640)
      await page.screenshot({ path: 'tests/atelier-' + name + '.png' })
    }
    await snap('fairy')
    await pick('face')
    await snap('portrait')
    await page.mouse.move(700, 436)
    await page.mouse.down()
    await page.mouse.move(845, 412, { steps: 5 })
    await page.mouse.up()
    await page.mouse.wheel(0, -109)
    await snap('angle')
    await pick('body')
    await pick('spell')
    await snap('spell')
    await pick('spin')
    await page.waitForTimeout(830)
    await pick('1')
    await pick('idle')
    await snap('elf')
    assert.equal(await key('fly').count(), 0)
    await pick('2')
    await pick('fly')
    await snap('vampire')
    await pick('office')
    await pick('0')
    await pick('idle')
    await snap('office')
    await pick('walk')
    const frame = () => page.locator('canvas').screenshot()
    const before = await frame()
    await page.waitForTimeout(500)
    assert.notDeepEqual(await frame(), before)
    await pick('pause')
    const still = await frame()
    await page.waitForTimeout(210)
    assert.deepEqual(await frame(), still)
    await pick('play')
    await pick('body')
    await pick('lang')
    assert.equal(await key('face').innerText(), 'Face')
    await page.setViewportSize({ width: 390, height: 820 })
    await page.waitForTimeout(550)
    await snap('compact')
    assert.ok(
      await page.locator('button').evaluateAll((list) =>
        list.every((el) => {
          const b = el.getBoundingClientRect()
          return b.left >= 0 && b.right <= innerWidth
        }),
      ),
    )
    assert.deepEqual(errors, [])
    console.log(
      '3D characters, close-up, camera, office, motion, pause, language and narrow layout passed',
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
