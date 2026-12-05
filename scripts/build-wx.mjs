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
      navigationBarTextStyle: 'black',
      subpackages: [
        {
          name: 'skins',
          root: 'subpackages/skins/'
        }
      ]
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

// Main package assets: audio + 4 initial 20f sheets + 24 thumbs (well under 4MB limit)
fs.cpSync(path.join(ROOT, 'src', 'static', 'audio'), path.join(OUT, 'static', 'audio'), { recursive: true })
fs.cpSync(path.join(ROOT, 'src', 'static', 'assets', 'main_pkg'), path.join(OUT, 'assets', 'main_pkg'), { recursive: true })
fs.cpSync(path.join(ROOT, 'src', 'static', 'assets', 'thumbs'), path.join(OUT, 'assets', 'thumbs'), { recursive: true })
fs.cpSync(path.join(ROOT, 'src', 'static', 'assets', 'tiles'), path.join(OUT, 'assets', 'tiles'), { recursive: true })
fs.mkdirSync(path.join(OUT, 'assets', 'fonts'), { recursive: true })
fs.copyFileSync(
  path.join(ROOT, 'src', 'static', 'assets', 'fonts', 'maomao_kuaile_subset.ttf'),
  path.join(OUT, 'assets', 'fonts', 'maomao_kuaile_subset.ttf')
)
fs.copyFileSync(
  path.join(ROOT, 'src', 'static', 'assets', 'fonts', 'maomao_fredoka_num.ttf'),
  path.join(OUT, 'assets', 'fonts', 'maomao_fredoka_num.ttf')
)

// Subpackage: 20 unlockable 20f sheets + empty game.js entry
const subOut = path.join(OUT, 'subpackages', 'skins')
fs.mkdirSync(subOut, { recursive: true })
fs.cpSync(path.join(ROOT, 'src', 'static', 'subpackages', 'skins', 'sprites_20f'), path.join(subOut, 'sprites_20f'), {
  recursive: true
})
fs.writeFileSync(path.join(subOut, 'game.js'), 'module.exports = {};\n')

// Remove legacy unused folders in wx-minigame/static if present to keep main package slim
fs.rmSync(path.join(OUT, 'static', 'pets'), { recursive: true, force: true })
fs.rmSync(path.join(OUT, 'static', 'sprites'), { recursive: true, force: true })

console.log('WeChat Mini Game build complete (with skins subpackage) -> dist/wx-minigame/')
