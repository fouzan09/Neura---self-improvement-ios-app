// One command to create (or refresh) the iPhone and Android projects.
//   npm run setup:native            -> both
//   npm run setup:native -- ios     -> iPhone only
//   npm run setup:native -- android -> Android only
// Safe to run again after you change anything in www/.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const run = cmd => { console.log('\n> ' + cmd); execSync(cmd, { stdio: 'inherit' }); };
const say = msg => console.log('\n' + msg);

const major = +process.versions.node.split('.')[0];
if (major < 24) {
  console.error(`\nNeura's native build (Capacitor 9) needs Node.js 24 or newer. You have ${process.version}.\nInstall the current LTS from https://nodejs.org, open a new Terminal window, and run this again.\n`);
  process.exit(1);
}
const only = (process.argv[2] || '').toLowerCase();
const appId = JSON.parse(readFileSync('capacitor.config.json', 'utf8')).appId; // also the link Apple and Google sign-in return to
const want = p => !only || only === p;
const mac = process.platform === 'darwin';

if (!existsSync('node_modules/@capacitor/cli')) run('npm install');
if (!existsSync('www/vendor/three.min.js') || !existsSync('www/fonts/inter-latin.woff2')) run('node scripts/vendor.mjs');

if (want('ios') && !existsSync('ios')) {
  if (mac) run('npx cap add ios');
  else say('Skipping iPhone: building for iOS needs a Mac with Xcode.');
}
if (want('android') && !existsSync('android')) run('npx cap add android');

/* ---- iOS: permission texts Apple requires, and settings that save you questions in App Store Connect ---- */
const plist = 'ios/App/App/Info.plist';
if (existsSync(plist)) {
  let s = readFileSync(plist, 'utf8');
  const add = (k, v) => { if (!s.includes(`<key>${k}</key>`)) s = s.replace('<dict>', `<dict>\n\t<key>${k}</key>\n\t${v}`); };
  add('NSMicrophoneUsageDescription', '<string>Neura uses the microphone only while you dictate, so you can talk instead of type.</string>');
  add('NSSpeechRecognitionUsageDescription', '<string>Neura turns your voice into text so you can say what is on your mind.</string>');
  add('ITSAppUsesNonExemptEncryption', '<false/>');
  add('UIUserInterfaceStyle', '<string>Dark</string>');
  add('CFBundleURLTypes', `<array>\n\t\t<dict>\n\t\t\t<key>CFBundleURLName</key>\n\t\t\t<string>${appId}</string>\n\t\t\t<key>CFBundleURLSchemes</key>\n\t\t\t<array><string>${appId}</string></array>\n\t\t</dict>\n\t</array>`);
  writeFileSync(plist, s);
  say('iOS: added microphone and speech permission texts, and the sign-in return link, to Info.plist.');
}

/* ---- Android: drop the exact-alarm permission (Google Play only allows it for alarm and calendar apps),
        and add a small white notification icon ---- */
const man = 'android/app/src/main/AndroidManifest.xml';
if (existsSync(man)) {
  let s = readFileSync(man, 'utf8');
  if (!s.includes('xmlns:tools=')) s = s.replace(/<manifest\b/, '<manifest xmlns:tools="http://schemas.android.com/tools"');
  if (!s.includes('SCHEDULE_EXACT_ALARM')) s = s.replace('</manifest>', '    <!-- Daily nudges do not need exact timing. -->\n    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove" />\n</manifest>');
  // Apple and Google sign-in send people back to appId://auth
  if (!s.includes(`android:scheme="${appId}"`)) s = s.replace('</activity>', `    <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="${appId}" android:host="auth" />
            </intent-filter>
        </activity>`);
  writeFileSync(man, s);
  const dr = 'android/app/src/main/res/drawable';
  mkdirSync(dr, { recursive: true });
  writeFileSync(`${dr}/ic_stat_icon.xml`, `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
  <path android:fillColor="#FFFFFFFF" android:pathData="M9,12a3,3 0,1 0,6 0a3,3 0,1 0,-6 0z"/>
  <path android:strokeColor="#FFFFFFFF" android:strokeWidth="1.7" android:strokeLineCap="round" android:pathData="M12,9V3M14.6,10.5L19.5,7M14.6,13.5L19.5,17M12,15V21M9.4,13.5L4.5,17M9.4,10.5L4.5,7"/>
</vector>
`);
  say('Android: removed the exact-alarm permission, added the sign-in return link and the notification icon.');
}

/* ---- icons and splash screens from assets/ ---- */
const targets = [existsSync('ios') && want('ios') ? '--ios' : '', existsSync('android') && want('android') ? '--android' : ''].filter(Boolean);
if (targets.length) run(`npx capacitor-assets generate ${targets.join(' ')} --iconBackgroundColor "#0a0a1c" --iconBackgroundColorDark "#0a0a1c" --splashBackgroundColor "#0a0a1c" --splashBackgroundColorDark "#0a0a1c"`);

run('npx cap sync');
say(`Done.
  iPhone:  npm run ios       (opens Xcode)
  Android: npm run android   (opens Android Studio)
After you change anything in www/, run: npm run sync`);
