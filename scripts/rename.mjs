// Rename the app everywhere users can see it, and set your own bundle ID.
//   node scripts/rename.mjs "New Name" com.yourname.newname
// Run it BEFORE `npm run setup:native`. If you already created ios/ and android/, the script tells you what to do.
// Saved data keeps working: storage keys are not renamed.
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const [name, appId] = process.argv.slice(2);
if (!name) { console.log('Usage: node scripts/rename.mjs "New Name" [com.yourname.app]'); process.exit(1); }
if (appId && !/^[a-zA-Z][\w]*(\.[a-zA-Z][\w]*)+$/.test(appId)) { console.error('The app ID should look like com.yourname.appname (letters, numbers, dots).'); process.exit(1); }

const cfg = JSON.parse(readFileSync('capacitor.config.json', 'utf8'));
const old = cfg.appName;
const re = new RegExp(`\\b${old.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g');

const files = [];
const walk = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (!['vendor', 'fonts', 'icons'].includes(f)) walk(p); } else if (/\.(html|js|css|webmanifest|md)$/.test(f)) files.push(p); } };
walk('www'); ['README.md', 'LAUNCH.md', 'store/listing.md', 'scripts/native-setup.mjs', 'supabase/schema.sql', 'package.json'].forEach(f => existsSync(f) && files.push(f));

let n = 0;
for (const f of files) {
  const s = readFileSync(f, 'utf8'), t = s.replace(re, name);
  if (s !== t) { writeFileSync(f, t); n++; console.log('updated', f); }
}
cfg.appName = name;
if (appId) {
  const oldId = cfg.appId; cfg.appId = appId;
  // the sign-in return link (APP_SCHEME) and the native URL scheme follow the app ID
  for (const f of ['www/js/config.js', 'www/js/app.js', 'LAUNCH.md']) {
    if (!existsSync(f)) continue;
    const s = readFileSync(f, 'utf8'), t = s.split(oldId).join(appId);
    if (s !== t) { writeFileSync(f, t); console.log('updated', f); }
  }
}
writeFileSync('capacitor.config.json', JSON.stringify(cfg, null, 2) + '\n');
console.log(`\nRenamed "${old}" to "${name}" in ${n} files${appId ? `, app ID is now ${appId}` : ''}.`);
if (existsSync('ios') || existsSync('android')) {
  console.log(`\nYou already have native projects. The simplest way to apply the new name${appId ? ' and app ID' : ''}:
  1. Delete the ios and android folders (they are generated, nothing of yours is lost)
  2. Run: npm run setup:native`);
}
