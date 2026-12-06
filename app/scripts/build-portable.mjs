// Standalone build for the user-delivered source package. No platform dependencies.
import {copyFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const app=resolve(dirname(fileURLToPath(import.meta.url)),'..');
await mkdir(resolve(app,'public'),{recursive:true});
const result=await Bun.build({entrypoints:[resolve(app,'src/hard-entry.js')],outdir:resolve(app,'public'),naming:'hard.js',format:'esm',target:'browser',minify:true});
if(!result.success){console.error(result.logs);process.exit(1);}
await copyFile(resolve(app,'src/logic.js'),resolve(app,'public/rules.js'));
console.log('Ready: serve app/public with any static web server.');
