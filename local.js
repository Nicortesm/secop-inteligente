import http from 'node:http'
import worker from './dist/server/index.js'
http.createServer(async(req,res)=>{
try{
if(!['127.0.0.1:8787','localhost:8787'].includes(req.headers.host)||req.headers.origin&&req.headers.origin!=='http://'+req.headers.host){res.writeHead(403).end();return}
let body=''
req.setEncoding('utf8')
for await(const chunk of req){body+=chunk;if(body.length>16000){res.writeHead(413).end();return}}
const r=await worker.fetch(new Request('http://'+req.headers.host+req.url,{method:req.method,body:body||undefined,headers:req.headers}))
res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text())
}catch{res.writeHead(400).end()}
}).listen(8787,'127.0.0.1',()=>console.log('http://127.0.0.1:8787'))
