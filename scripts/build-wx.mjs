import esbuild from 'esbuild'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const OUT = path.join(ROOT, 'dist', 'wx-minigame')

fs.mkdirSync(OUT, { recursive: true })

await esbuild.build({
  entryPoints: [path.join(ROOT, 'src', 'entry-wx.ts')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2019'],
  outfile: path.join(OUT, 'game.js'),
  alias: {
    '@': path.join(ROOT, 'src')
  }
})

fs.writeFileSync(
  path.join(OUT, 'game.json'),
  JSON.stringify(
    {
      deviceOrientation: 'portrait',
      showStatusBar: false,
      navigationBarTextStyle: 'black'
    },
    null,
    2
  )
)

fs.writeFileSync(
  path.join(OUT, 'project.config.json'),
  JSON.stringify(
    {
      description: '猫猫藏哪啦 微信小游戏',
      packOptions: { ignore: [] },
      setting: { urlCheck: false, es6: true, minified: true },
      compileType: 'game',
      appid: 'touristappid',
      projectname: 'maomao-cang-na-la'
    },
    null,
    2
  )
)

fs.cpSync(path.join(ROOT, 'src', 'static'), path.join(OUT, 'static'), { recursive: true })

console.log('WeChat Mini Game build complete -> dist/wx-minigame/')
