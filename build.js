import fs from 'node:fs'
const html=fs.readFileSync('index.html','utf8').replace('/* SEARCH_LANGUAGE */',fs.readFileSync('language.js','utf8').replaceAll('export function','function'))
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js','const html='+JSON.stringify(html)+';\n'+fs.readFileSync('server.js','utf8'))
const browser=fs.readFileSync('server.js','utf8').split('export default')[0].replaceAll('export function','function')
fs.writeFileSync('SECOP.html',html.replace('<script>','<script>\n'+browser+'\n').replace(/async function requestData.*\n/,'async function requestData(p){return search(p,false)}\n'))
