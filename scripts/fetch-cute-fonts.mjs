import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const OUT = path.join(ROOT, 'src', 'static', 'assets', 'fonts')
const CHARS_PATH = 'C:/Users/c8043/.gemini/antigravity/brain/8f84cac9-0b8f-4a1b-8b36-4c0073bce8c3/scratch/font_ux_pack/maomao_ui_font_and_ux_pack/ui_chars_380.txt'

const EXTRA_CHARS = '猫猫藏哪啦萌宠图鉴全部喵星人汪星人农场森林顶流已收集领奖励未集齐使用中装备金币体力连胜提示思路手册暂停继续退出确认设置音乐音效震动色盲存档萨摩耶阿拉斯加哈士奇柯基布偶招财金猫卡皮巴拉海豹企鹅浣熊红狐狸绵羊咩咩青蛙小熊熊猫兔兔小鸭小猪柴犬橘猫团子奶牛英短蓝三花看视频翻倍下一关返回主页'
const ASCII_NUM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-×=:/.,!?()%# '

async function fetchFontFromGoogle(family, text, ua, outFile) {
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}&text=${encodeURIComponent(text)}`
  const cssRes = await fetch(url, { headers: { 'User-Agent': ua } })
  if (!cssRes.ok) throw new Error(`Google Fonts CSS ${cssRes.status} for ${family}`)
  const css = await cssRes.text()
  const m = css.match(/url\((https:\/\/[^)]+)\)/)
  if (!m) throw new Error(`No font URL found in CSS for ${family}`)
  const fontRes = await fetch(m[1])
  if (!fontRes.ok) throw new Error(`Font download ${fontRes.status}`)
  const buf = Buffer.from(await fontRes.arrayBuffer())
  fs.writeFileSync(outFile, buf)
  console.log(`[GEN] ${path.basename(outFile)} -> ${(buf.length / 1024).toFixed(1)} KB`)
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true })
  const raw = fs.existsSync(CHARS_PATH) ? fs.readFileSync(CHARS_PATH, 'utf-8') : ''
  const chars = [...new Set((raw + EXTRA_CHARS).replace(/\s+/g, ''))].join('')
  console.log(`[INFO] Subsetting ${chars.length} unique UI chars via Google Fonts`)

  const UA_WOFF2 = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  const UA_TTF = 'Mozilla/5.0 (Linux; U; Android 2.2; en-us)'

  await fetchFontFromGoogle('ZCOOL KuaiLe', chars, UA_WOFF2, path.join(OUT, 'maomao_kuaile_subset.woff2'))
  await fetchFontFromGoogle('ZCOOL KuaiLe', chars, UA_TTF, path.join(OUT, 'maomao_kuaile_subset.ttf'))
  await fetchFontFromGoogle('Fredoka:wght@700', ASCII_NUM, UA_WOFF2, path.join(OUT, 'maomao_fredoka_num.woff2'))
  await fetchFontFromGoogle('Fredoka:wght@700', ASCII_NUM, UA_TTF, path.join(OUT, 'maomao_fredoka_num.ttf'))
}

main()
