import http from 'http'
import fs from 'fs'
import path from 'path'

const root = path.resolve('dist/build/h5')
const subpath = '/wechat-mini-games-saolei'
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.json': 'application/json'
}

http
  .createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0]
    const rel = urlPath.startsWith(subpath) ? urlPath.slice(subpath.length) || '/' : urlPath
    const filePath = path.join(root, rel === '/' ? 'index.html' : rel)
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath)
      res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' })
      fs.createReadStream(filePath).pipe(res)
    } else {
      res.writeHead(404)
      res.end('404')
    }
  })
  .listen(4173, '127.0.0.1', () => {
    console.log('Preview server listening on http://127.0.0.1:4173/wechat-mini-games-saolei/')
  })
