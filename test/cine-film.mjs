// 영상용 화면을 한 장씩 넘기며 찍어 영상 파일로 만들 사진을 모아요: node test/cine-film.mjs [가로] [세로] [사진 폴더] [초당 장수] [주소]
import { chromium } from 'playwright'
import { existsSync, mkdirSync } from 'node:fs'
const [w = '1280', h = '720', out = 'film', fps = '24', base = 'http://localhost:5173'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const exe = existsSync('/usr/bin/google-chrome') && process.env.CINE_CHROME !== '0' ? { executablePath: '/usr/bin/google-chrome' } : {}
const b = await chromium.launch({ ...exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] })
const page = await (await b.newContext({ viewport: { width: +w, height: +h } })).newPage()
const errs = []
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message))
await page.goto(`${base}/cinema.html?still=1`, { timeout: 120000 })
await page.waitForSelector('#boot', { state: 'detached', timeout: 120000 })
// 일부만 다시 찍으려면 CINE_FROM=15 CINE_TO=25 처럼 (초)
const from = Math.round(+(process.env.CINE_FROM || 0) * +fps)
const len = await page.evaluate((t) => { window.__cinema.seek(t); return window.__cinema.LEN }, from / +fps)
const n = Math.round(Math.min(len, +(process.env.CINE_TO || len)) * +fps)
for (let i = from; i <= n; i++) {
  if (i > from) await page.evaluate((dt) => window.__cinema.advance(dt), 1 / +fps)
  await page.screenshot({ path: `${out}/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90, timeout: 120000 })
}
console.log(JSON.stringify({ frames: n - from + 1, errors: errs }))
await b.close()
