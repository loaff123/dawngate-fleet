// Local, read-only film server. Windows assigns a free loopback port.
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { spawn } = require('node:child_process')
const types = { '.js':'text/javascript', '.html':'text/html', '.bin':'application/octet-stream' }
function createServer() {
  return http.createServer((req,res) => {
    const fail = () => { res.writeHead(404); res.end() }
    let url
    try { url = decodeURIComponent(new URL(req.url,'http://127.0.0.1/').pathname) }
    catch { return fail() }
    if (url==='/') url='/index.html'
    if (!['GET','HEAD'].includes(req.method) || !(url==='/index.html'||/^\/(src|vendor)\/[a-zA-Z0-9_-][a-zA-Z0-9._-]*\.(js|bin)$/.test(url))) return fail()
    fs.readFile(path.join(__dirname,url), (e,body) => {
      if (e) return fail()
      res.writeHead(200,{'Content-Type':types[path.extname(url)]+'; charset=utf-8',
        'Content-Length':body.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
      res.end(body)
    })
  })
}
function findChrome() {
  const chrome = [process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA]
    .filter(Boolean).map(dir=>path.join(dir,'Google','Chrome','Application','chrome.exe')).find(p=>fs.existsSync(p))
  if (!chrome) throw new Error('Google Chrome installation not found')
  return chrome
}
module.exports = { createServer,findChrome }
if (require.main===module) {
  const chrome=findChrome(), server=createServer()
  server.listen(0,'127.0.0.1',()=>{
    const url='http://127.0.0.1:'+server.address().port+'/index.html'
    console.log('\n   曦门   /   DAWNGATE\n\n   '+url+'\n\n   请保留此窗口。关闭窗口即可停止本地服务。')
    spawn(chrome,['--new-window',url],{detached:true,stdio:'ignore'}).unref()
  })
}
