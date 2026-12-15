# SECOP Inteligente

Buscador independiente para explorar la contratación pública colombiana sin aprender el lenguaje de filtros del portal. Pensado para periodistas, veedurías, investigadores y para cualquiera que necesite comprobar un dato en su fuente.

## Pruébalo

Requiere Node.js 24 y conexión a Internet para las consultas en vivo. No necesita claves ni instalar dependencias.

```sh
npm test
npm start
```

Abre http://127.0.0.1:8787 y escribe «Contratos más costosos de 2025». Comprueba qué filtros se aplicaron y abre el enlace al expediente. Otro ejemplo: «Procesos sobre café de abril de 2025». El menú permite ajustar filtros y descargar el CSV de la página visible. Para generar una copia HTML que abra directamente en el navegador, ejecuta `npm run build` y abre `SECOP.html`. No publiques el servidor local en internet.

## Qué significa cada cifra

- **Procesos:** fecha de publicación y precio base. **Contratos:** fecha de firma y valor reportado. Precio base, valor reportado y monto pagado no son equivalentes.
- Un aviso de monto alto pide revisar el expediente; no corrige los datos ni implica irregularidad.
- Las consultas usan reglas, no IA generativa. El texto que no reconoce como filtro se busca en la descripción. No introduzcas información reservada: la consulta se envía a Datos Abiertos Colombia.
- Un resultado no garantiza cobertura completa. La disponibilidad y los límites de la API dependen de la fuente.

Fuentes de Colombia Compra Eficiente: [procesos de contratación SECOP II](https://www.datos.gov.co/d/p6dx-8zbt) y [contratos electrónicos SECOP II](https://www.datos.gov.co/d/jbjy-vk9h). Este es un proyecto independiente, no un servicio oficial. No redistribuye un volcado de datos. La licencia MIT cubre únicamente el código de este repositorio; las fuentes conservan sus condiciones.

## Pruebas y contribuciones

`npm test` valida el intérprete y los filtros sin conectarse a SECOP. `npm run test:live` prueba la integración con los datos actuales y puede fallar por cambios o indisponibilidad de la fuente.

Para contribuir, abre un issue con la frase que escribiste, los filtros esperados y lo que devolvió. Para sugerir una corrección, enlaza la fuente pública, no subas credenciales, documentos privados ni datos personales. Para el primer piloto buscamos casos de uso concretos: buscar, verificar y explicar un dato. No atribuimos al proyecto usuarios ni resultados que todavía no se hayan documentado.
