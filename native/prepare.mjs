// faulttrace/ klasöründeki web uygulamasını www/ içine kopyalar, derleme numarasını yazar.
import { cpSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', 'faulttrace');
const out = join(here, 'www');
const skip = new Set(['tests', 'package.json', 'README.md', 'node_modules']);

rmSync(out, { recursive: true, force: true });
cpSync(src, out, { recursive: true, filter: (p) => !skip.has(p.slice(src.length + 1).split(/[\\/]/)[0]) });

const build = String(Number(process.env.BUILD_NUMBER) || 1);
const app = join(out, 'js', 'app.js');
const store = process.env.STORE === 'play' ? 'play' : 'direct';
writeFileSync(app, readFileSync(app, 'utf8').replace("'__BUILD__'", `'${build}'`).replace("'__STORE__'", `'${store}'`));
console.log(`www hazır (derleme ${build}, kanal ${store})`);
