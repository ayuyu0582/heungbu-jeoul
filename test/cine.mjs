// 영상용 화면(cinema.html)의 순간들을 찍어 보기: node test/cine.mjs [가로] [세로] [사진 폴더] [초,초,초…] [주소]
import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
const [w = '1280', h = '720', out = '.', times = '2.5,7.5,12.5,17.5,22.5,27.5', base = 'http://localhost:5173'] = process.argv.slice(2)
const exe = existsSync('/usr/bin/google-chrome') && process.env.CINE_CHROME !== '0' ? { executablePath: '/usr/bin/google-chrome' } : {}
const b = await chromium.launch({ ...exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] })
const page = await (await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.CINE_DPR || 1) })).newPage()
const errs = []
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message))
page.on('console', (m) => m.type() === 'error' && errs.push('CONSOLE ' + m.text()))
await page.goto(`${base}/cinema.html?still=1`, { timeout: 120000 })
await page.waitForSelector('#boot', { state: 'detached', timeout: 120000 })
for (const t of times.split(',').map(Number)) {
  await page.evaluate((t) => window.__cinema.seek(t), t)
  await page.waitForTimeout(350) // 자막이 나타날 때까지
  await page.screenshot({ path: `${out}/cine-${w}x${h}-${String(t).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88, timeout: 120000 })
}
console.log(JSON.stringify({ errors: errs }))
await b.close()
