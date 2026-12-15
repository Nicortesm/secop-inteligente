const zones=['Distrito Capital de Bogotá','Valle del Cauca','Norte de Santander','San Andrés','Antioquia','Atlántico','Bolívar','Boyacá','Caldas','Caquetá','Casanare','Cauca','Cesar','Chocó','Córdoba','Cundinamarca','Guainía','Guaviare','Huila','La Guajira','Magdalena','Meta','Nariño','Putumayo','Quindío','Risaralda','Santander','Sucre','Tolima','Vaupés','Vichada','Amazonas','Arauca'];
const months=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export function interpret(input){
 let s=input.normalize('NFC').trim(),p={};
 if(!s)return p;
 if(s.length>220)throw Error('Escribe una consulta de hasta 220 caracteres.');
 const take=(re,fn)=>{const m=s.match(re);if(m){fn(m);s=s.replace(re,' ').replace(/\s+/g,' ').trim();}return m};
 const year='((?:19|20)\\d{2})';
 const setDates=(y,a,b)=>{p.desde=y+'-'+a;p.hasta=y+'-'+b;};
 const pad=n=>String(n).padStart(2,'0');
 if(/\bcontratos?\b/i.test(s))p.tipo='contratos';
 if(/\bprocesos?\b/i.test(s)&&p.tipo&&/\bprocesos?\s+y\s+contratos?\b|\bcontratos?\s+y\s+procesos?\b/i.test(s))throw Error('Busca contratos o procesos por separado: tienen fuentes y valores distintos.');
 take(/\b(?:m[aá]s (?:costosos?|caros?|grandes?)|de mayor (?:valor|cuant[ií]a|monto)|por mayor (?:valor|monto|precio))\b/i,()=>p.orden='precio');
 take(/\b(?:m[aá]s (?:baratos?|econ[oó]micos?)|de menor (?:valor|cuant[ií]a|monto))\b/i,()=>p.orden='precio_asc');
 take(/\b(?:m[aá]s recientes?|[uú]ltimos?)\b/i,()=>{if(!p.orden)p.orden='fecha'});
 const monetary=/\b(?:por\s+)?(m[aá]s de|mayores? (?:a|de)|superiores? a|desde|al menos)\s+\$?\s*(\d+(?:[.,]\d+)*)\s*(mil millones?|mill[oó]n(?:es)?|mil)?(?:\s+(?:de\s+)?(?:pesos|cop))?(?=\s|$)/i;
 const moneyFn=([,op,amount,unit])=>{
   const base=/^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(amount)?Number(amount.replaceAll('.','').replace(',','.')):Number(amount.replace(',','.'));
   const u=fold(unit||'');const n=base*(u.startsWith('mil millon')?1e9:u.startsWith('millon')?1e6:u==='mil'?1e3:1);
   if(!Number.isSafeInteger(n))throw Error('No pude interpretar el monto en pesos. Usa el filtro de monto mínimo.');
   p.minimo=n+(/^(m[aá]s de|mayor|superior)/i.test(op)?1:0);
 };
 if(!/\bdesde\s+(?:19|20)\d{2}\b/i.test(s)||/pesos|cop|mil|mill[oó]n/i.test(s))take(monetary,moneyFn);
 const d='((?:19|20)\\d{2}-\\d{2}-\\d{2})';
 if(!take(new RegExp('(?:desde|del?|entre)\\s+'+d+'\\s+(?:hasta|al?|y)\\s+'+d,'i'),m=>{p.desde=m[1];p.hasta=m[2];})){
   if(!take(new RegExp('(?:\\bde\\s+|\\ben\\s+|\\bdurante\\s+)?('+months.join('|')+')\\s+(?:de(?:l)?\\s+)?'+year+'\\b','i'),m=>{const month=months.indexOf(fold(m[1]))+1;setDates(m[2],pad(month)+'-01',pad(month)+'-'+pad(new Date(Date.UTC(+m[2],month,0)).getUTCDate()));})){
     if(!take(new RegExp('(?:\\b(?:entre|de|desde)\\s+)?'+year+'\\s+(?:y|a|hasta)\\s+'+year+'\\b','i'),m=>{p.desde=m[1]+'-01-01';p.hasta=m[2]+'-12-31';})){
       if(!take(new RegExp('\\bdesde\\s+'+year+'\\b','i'),m=>p.desde=m[1]+'-01-01')){
         take(new RegExp('(?:\\b(?:de(?:l)?|en|durante)\\s+(?:el\\s+año\\s+)?)?\\b'+year+'\\b','i'),m=>setDates(m[1],'01-01','12-31'));
       }
     }
   }
 }
 for(const zone of zones){
   const alias=zone==='Distrito Capital de Bogotá'?'bogota|distrito capital de bogota':fold(zone);
   const token=fold(s).match(new RegExp('\\b(?:en|departamento de)\\s+('+alias+')\\b'));
   if(token){const label=zone==='Distrito Capital de Bogotá'?'Bogotá':zone;p.departamento=label;s=s.slice(0,token.index)+' '+s.slice(token.index+token[0].length);break;}
 }
 take(/\b(?:con modalidad|modalidad)\s+(.+?)(?=\s+(?:sobre|para|con proveedor|de la entidad)\b|$)/i,m=>p.modalidad=m[1].trim());
 take(/\b(?:con proveedor|del proveedor)\s+(.+?)(?=\s+(?:sobre|para|de la entidad)\b|$)/i,m=>p.proveedor=m[1].trim());
 take(/\b(?:de la entidad|de la alcald[ií]a de|del ministerio de)\s+(.+?)(?=\s+(?:sobre|para)\b|$)/i,m=>p.entidad=m[0].replace(/^de la entidad\s+|^de la\s+|^del\s+/i,'').trim());
 s=s.replace(/^(?:(?:por favor|mu[eé]strame|busca(?:r)?|dame|quiero ver|lista(?:do)? de|los|las|qu[eé]|cu[aá]les son)\b\s*)+/gi,'');
 s=s.replace(/\b(?:contratos?(?:\s+electr[oó]nicos?|\s+firmados?)?|procesos?(?:\s+de contrataci[oó]n|\s+publicados?)?|SECOP II)\b/gi,' ');
 s=s.trim().replace(/^(?:sobre|para|relacionad[oa]s? con)\s+/i,'').replace(/^[\s?¿!¡.,;:]+|[\s?¿!¡.,;:]+$/g,'').trim();
 if(s && !/^(?:de|en|del|el|la|los|las|por|ordenados?)$/i.test(s))p.texto=s;
 if(p.texto?.length>100)throw Error('Usa una descripción más corta o separa los criterios con los filtros avanzados.');
 return p;
}
