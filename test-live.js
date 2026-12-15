import worker,{makeURL,flagContract} from './dist/server/index.js'
import assert from 'node:assert/strict'
async function rpc(method,params={}){
const r=await worker.fetch(new Request('http://localhost/mcp',{method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})}))
return (await r.json()).result
}
assert.equal((await rpc('tools/list')).tools.length,2)
assert.ok((await rpc('server/discover')).capabilities.tools)
assert.throws(()=>makeURL({desde:'2025-02-31'}))
assert.throws(()=>makeURL({texto:'%'}))
assert.throws(()=>makeURL({sql:'x'}))
for(const name of ['buscar_procesos','resumen_secop']){
const result=await rpc('tools/call',{name,arguments:{desde:'2025-04-01',hasta:'2025-04-07',texto:'café'}})
assert.ok(!result.isError,result.content[0].text)
const records=JSON.parse(result.content[0].text).filas
assert.ok(records.length)
console.log(name,records.length,records[0].entidad)
}

const {interpret}=await import('./language.js')
const top=interpret('Contratos más costosos de 2025')
assert.deepEqual(top,{tipo:'contratos',orden:'precio',desde:'2025-01-01',hasta:'2025-12-31'})
assert.deepEqual(interpret('Contratos de 2025 en Antioquia sobre transporte escolar'),{tipo:'contratos',desde:'2025-01-01',hasta:'2025-12-31',departamento:'Antioquia',texto:'transporte escolar'})
assert.deepEqual(interpret('Procesos sobre café de abril de 2025'),{desde:'2025-04-01',hasta:'2025-04-30',texto:'café'})
assert.equal(interpret('Contratos por más de 1,5 mil millones de pesos de 2025').minimo,1500000001)
assert.throws(()=>makeURL({tipo:'otro'}))
const run=await worker.fetch(new Request('http://localhost/api',{method:'POST',body:JSON.stringify(top)}))
const report=await run.json()
assert.equal(run.status,200,JSON.stringify(report))
assert.equal(report.tipo,'contratos')
assert.equal(report.fuente,'https://www.datos.gov.co/d/jbjy-vk9h')
assert.equal(report.filas.length,20)
assert.ok(report.filas.every((r,i,a)=>r.fecha_de_firma?.startsWith('2025')&&r.valor_del_contrato&&(!i||Number(a[i-1].valor_del_contrato)>=Number(r.valor_del_contrato))))
console.log('Contratos firmados 2025, orden real por valor:',report.filas.length)
const group=await rpc('tools/call',{name:'resumen_secop',arguments:{...top,entidad:'PASTO DEPORTE',desde:'2025-10-01',hasta:'2025-10-31'}})
assert.ok(!group.isError,group.content[0].text)

assert.equal(flagContract({id_del_proceso:'other',valor_del_contrato:'2000000000000'}).verificacion,'monto_alto')
