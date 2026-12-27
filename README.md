# Neura

A brain coach that grows with you. You tell it what's on your mind. It names the pattern, shows which brain regions are running it, connects it to your history and goals, and hands you a way to shift your state. A living 3D brain on the home screen lights up where you have been using it, and a personal neuron grows a branch every time you show up.

Runs as an iPhone app, an Android app and a website, all from the same code in `www/`.

**To launch it, read [LAUNCH.md](LAUNCH.md).**

## The website
Neura's web version is published from the `www` folder at **https://fouzan09.github.io/Neura---self-improvement-ios-app/**. Every change to `www` on `main` republishes it automatically, in a minute or two (`.github/workflows/pages.yml`).

To connect sign-in, the database and Claude, follow `store/host-online.html` (open it in a browser). The only file you change here is `www/js/config.js`: open it on GitHub, press the pencil, paste, and commit. It only ever holds public values; secret keys and your Claude API key go into Supabase, never into this repository.

## Quick start
```
npm install
npm run dev          # browser preview at http://localhost:8080
npm run setup:native # creates the iPhone and Android projects (needs Node 24+)
npm run ios          # opens Xcode
npm run android      # opens Android Studio
npm run sync         # after any change in www/
```

## What's inside
```
www/                  the whole app (plain HTML, CSS and JavaScript; no build step)
  index.html
  css/app.css         design system
  js/config.js        the one settings file: Supabase keys, accounts and Claude switches, sign-in methods, your name, support email
  js/data.js          the knowledge base: 16 brain regions, patterns, thinking traps, tools, lessons, facts
  js/ai.js            Claude: prompts, the connection, and checks on every answer (see below)
  js/engine.js        Neura Mind, the on-device backup coach
  js/app.js           screens and behaviour
  js/neuron.js        the growing neuron in the growth sheet (three.js)
  js/brain.js         the 3D brain: home, atlas, talk, goals (three.js)
  js/store.js         accounts (Apple, Google, email code) and storage: on the device, synced to each person's Supabase account
  js/native.js        reminders, haptics, voice and sharing on iPhone and Android
  privacy.html, terms.html
supabase/schema.sql   database tables and security rules (each account's data, plus Claude fair-use counters)
supabase/functions/neura-mind/   the server function that talks to Claude and holds your API key
assets/               source images for the app icon and splash screen
scripts/              native-setup.mjs, rename.mjs, vendor.mjs
store/listing.md      App Store and Google Play text and privacy answers
store/host-online.html   step-by-step guide to putting the web version online (open it in a browser)
store/app-store-checklist.html   step-by-step App Store checklist
capacitor.config.json app ID, name and native settings
```

## How Neura thinks
**Claude** (Anthropic's AI) writes the talk analysis, chat replies, goal plans, coaching, deep pattern reads, origin-story conversations and balanced thoughts. `js/ai.js` builds each prompt with a short profile of the person (patterns, recent talks, goals, tools that helped, origins that fit or don't), and checks every answer before the app uses it: unknown brain regions, patterns or tools are dropped, and anything missing is filled in from the on-device read.

How the app reaches Claude:
- **In the claude.ai preview:** through the page's own Claude access. No keys needed.
- **In the iPhone, Android and web app:** through `supabase/functions/neura-mind`, which keeps your Anthropic key on the server, checks who is signed in, and enforces daily limits per person and for the whole app. Setup and costs: LAUNCH.md, Part 3.
- **Consent:** people are asked before anything goes to Claude, and can switch it off in You → Settings.

**Neura Mind** (`js/engine.js`) is the on-device backup: a rule-based expert system that scores 20 patterns and 7 thinking traps, remembers history, and ranks tools by what worked. It takes over whenever Claude is off, unreachable, refuses, or the daily limit is reached, so the app never stops working.

## Name
To change the name and bundle ID everywhere: `node scripts/rename.mjs "New Name" com.you.newname`.

## Not medical advice
Neura is a learning and self-reflection tool. It is not therapy, diagnosis or medical care, and it shows crisis resources when it detects crisis language.
