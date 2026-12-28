import http from 'node:http'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import run from './engine.mjs'

const dir = new URL('./', import.meta.url)
const page = readFileSync(new URL('index.html',dir))
export const createShop = ()=>http.createServer((req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  if(req.method !== 'GET')return res.writeHead(405,{Allow:'GET'}).end()
  if(!req.url.startsWith('/') || req.url.startsWith('//') || req.url.includes('\\'))return res.writeHead(400).end()
  if(req.url.length>1024)return res.writeHead(414).end()
  const url = new URL(req.url, 'http://localhost')
  if(url.pathname==='/api/spice-route'){
    res.setHeader('Content-Type','application/json;charset=utf-8')
    res.setHeader('Cache-Control','no-store')
    try{
      return res.end(JSON.stringify(run(url.searchParams)))
    }catch(err){return res.writeHead(400).end(JSON.stringify({error:err.message}))}
  }
  if(url.pathname!=='/' && url.pathname!=='/index.html')return res.writeHead(404).end()
  res.setHeader('Content-Type','text/html;charset=utf-8')
  res.end(page)
})
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
 createShop().listen(8080,'127.0.0.1',()=>console.log('Open http://127.0.0.1:8080'))
}
