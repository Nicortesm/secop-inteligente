import {test} from 'node:test';
import assert from 'node:assert/strict';
import {interpret} from './language.js';
import {makeURL, flagContract} from './server.js';

test('Ordena contratos firmados en 2025 por monto reportado', () => {
  const filters=interpret('Contratos más costosos de 2025');
  assert.deepEqual(filters,{tipo:'contratos',orden:'precio',desde:'2025-01-01',hasta:'2025-12-31'});
  const u=new URL(makeURL(filters));
  assert.equal(u.pathname,'/resource/jbjy-vk9h.json');
  assert.match(u.searchParams.get('$order'),/valor_del_contrato DESC/i);
  assert.match(u.searchParams.get('$where'),/fecha_de_firma/);
});
test('Distingue procesos de contratos y entiende mes, departamento y texto',()=>{
  assert.deepEqual(interpret('Procesos sobre café de abril de 2025'),{desde:'2025-04-01',hasta:'2025-04-30',texto:'café'});
  assert.deepEqual(interpret('Contratos de 2025 en Antioquia sobre transporte escolar'),{tipo:'contratos',desde:'2025-01-01',hasta:'2025-12-31',departamento:'Antioquia',texto:'transporte escolar'});
});
test('Una alerta de monto alto no modifica el valor de origen',()=>{
  const sample={id_del_proceso:'EJEMPLO',valor_del_contrato:'2000000000000'};
  assert.deepEqual(flagContract(sample),{...sample,verificacion:'monto_alto'});
});
test('Rechaza fechas imposibles y filtros desconocidos',()=>{
  assert.throws(()=>makeURL({desde:'2025-02-31'}));
  assert.throws(()=>makeURL({tipo:'otro'}));
  assert.throws(()=>makeURL({sql:'x'}));
});
