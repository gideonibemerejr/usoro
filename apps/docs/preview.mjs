// Local preview of the private static export. No installation required.
import {createServer} from "node:http"
import {readFile} from "node:fs/promises"
import {fileURLToPath} from "node:url"
import {resolve,extname} from "node:path"
const dir=fileURLToPath(new URL('./out/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.png':'image/png','.json':'application/json','.svg':'image/svg+xml'}
const server=createServer(async(req,res)=>{
try{
const url=new URL(req.url,'http://localhost')
let pathname=decodeURIComponent(url.pathname).replace(/\/$/,'')||'/index'
if(!extname(pathname))pathname+='.html'
const file=resolve(dir,'.'+pathname)
if(!file.startsWith(dir))throw Error()
const data=await readFile(file)
res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'})
res.end(data)
}catch{res.writeHead(404);res.end('Not found')}
})
server.listen(4173,'127.0.0.1',()=>console.log('Usoro preview · http://127.0.0.1:4173'))
