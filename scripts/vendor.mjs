// Copies third-party runtime files (three.js, fonts) from node_modules into www/.
import { copyFileSync, mkdirSync } from 'node:fs';
const nm = new URL('../node_modules/', import.meta.url), www = new URL('../www/', import.meta.url);
const cp = (from, to) => { mkdirSync(new URL('.', new URL(to, www)), { recursive: true }); copyFileSync(new URL(from, nm), new URL(to, www)); console.log('copied', to); };
cp('three/build/three.min.js', 'vendor/three.min.js');
for (const sub of ['latin', 'latin-ext']) {
  cp(`@fontsource-variable/fraunces/files/fraunces-${sub}-wght-normal.woff2`, `fonts/fraunces-${sub}.woff2`);
  cp(`@fontsource-variable/fraunces/files/fraunces-${sub}-wght-italic.woff2`, `fonts/fraunces-${sub}-italic.woff2`);
  cp(`@fontsource-variable/inter/files/inter-${sub}-wght-normal.woff2`, `fonts/inter-${sub}.woff2`);
}
