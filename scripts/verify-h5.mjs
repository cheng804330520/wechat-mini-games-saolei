import http from 'http'
import fs from 'fs'
import path from 'path'

const root = path.resolve('dist/build/h5')
const subpath = '/wechat-mini-games-saolei'

const srv = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0]
  if (!urlPath.startsWith(subpath)) {
    res.writeHead(404)
    res.end('Not under subpath')
    return
  }
  const rel = urlPath.slice(subpath.length) || '/'
  const filePath = path.join(root, rel === '/' ? 'index.html' : rel)
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200)
    fs.createReadStream(filePath).pipe(res)
  } else {
    res.writeHead(404)
    res.end('404')
  }
})

srv.listen(4173, '127.0.0.1', async () => {
  try {
    const baseUrl = `http://127.0.0.1:4173${subpath}/`
    const res = await fetch(baseUrl)
    const html = await res.text()
    const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1])
    const assets = [
      ...refs,
      './static/pets/pet_cat.png',
      './static/pets/pet_cat_blink.png',
      './static/pets/pet_cat_act.png',
      './static/pets/pet_pig.png',
      './static/pets/pet_pig_act.png',
      './static/pets/pet_shiba.png',
      './static/pets/pet_shiba_act.png',
      './static/pets/pet_duck.png',
      './static/pets/pet_duck_act.png',
      './static/pets/pet_panda.png',
      './static/pets/pet_panda_act.png',
      './static/pets/pet_bunny.png',
      './static/pets/pet_bunny_act.png',
      './static/pets/pet_frog.png',
      './static/pets/pet_frog_act.png',
      './static/pets/pet_bear.png',
      './static/pets/pet_bear_act.png',
      './static/audio/sfx_x.mp3',
      './static/audio/sfx_win.mp3'
    ]
    let fail = 0
    for (const ref of assets) {
      const full = new URL(ref, baseUrl).href
      const r = await fetch(full)
      if (r.status !== 200) {
        fail++
        console.error('FAIL', r.status, full)
      }
    }
    console.log(`HTML_STATUS=${res.status} CHECKED=${assets.length} FAIL=${fail}`)
    console.log('HTML_REFS:', refs)
    if (res.status !== 200 || fail > 0) process.exitCode = 1
  } finally {
    srv.close()
  }
})
