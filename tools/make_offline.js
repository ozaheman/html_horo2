const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const wasm = fs.readFileSync(path.join(ROOT,'wasm/swisseph.wasm'));
const data = fs.readFileSync(path.join(ROOT,'wasm/swisseph.data'));
fs.writeFileSync(path.join(ROOT,'src/core/swisseph_offline_data.js'), 'export const wasmBase64 = "' + wasm.toString('base64') + '";\nexport const dataBase64 = "' + data.toString('base64') + '";\n');
console.log('Done');
