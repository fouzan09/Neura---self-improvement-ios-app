# Launching Neura on the App Store and Google Play

This guide takes you from this folder to a live app, on your Mac. Do the parts in order. Part 1 has you running Neura on your own iPhone within an hour.

## What it costs

| Thing | Cost | Needed for |
|---|---|---|
| Apple Developer Program | $99 a year | App Store |
| Google Play Console | $25 once | Google Play |
| Claude API (Anthropic) | Pay as you go, about 4¢ per talk on the default model (Part 3) | Claude analysis |
| Supabase (accounts, database, server function) | Free | Sign-in, sync, Claude analysis |
| Resend (sends sign-in codes) | Free (3,000 emails a month) | Email sign-in |
| Google Cloud | Free | Sign in with Google |
| A domain name | About $10 a year | Sending sign-in emails, hosting your privacy policy (optional, see Part 5) |

Claude is the only running cost, and you control it: prepaid credits plus Neura's daily cap mean the bill can never surprise you. Until Claude is set up, Neura still works fully with its on-device engine.

**How accounts work:** everyone signs in before they start, with Apple, Google or a 6-digit code sent to their email. Their talks, growth and goals sync to their own account, so a new phone picks up exactly where the old one left off, and a shared device never mixes two people's data. Part 3 sets it all up on one free Supabase project.

---

## Part 1: Run it on your iPhone (free, about 1 hour)

1. **Install Xcode** from the Mac App Store. It is big, so start it first. Open it once and let it finish installing its components.
2. **Install Node.js 24 LTS** from https://nodejs.org (the "LTS" button, macOS installer).
3. Unzip `neura.zip`, for example into your Documents folder.
4. Open **Terminal** (press Cmd+Space, type Terminal) and run, one line at a time:
   ```
   cd ~/Documents/neura
   npm install
   npm run setup:native -- ios
   npm run ios
   ```
   The last command opens the project in Xcode.
5. In Xcode, click **App** in the left sidebar, then the **Signing & Capabilities** tab. Under **Team**, choose **Add an Account...** and sign in with your Apple ID. Pick your name as the team.
6. Plug in your iPhone with a cable. On the iPhone: Settings → Privacy & Security → **Developer Mode** → on (it restarts).
7. At the top of Xcode, pick your iPhone as the run destination and press the **▶ Play** button. Neura installs and opens on your phone.

With a free Apple ID the app works on your phone for 7 days, then you press Play again. A paid developer account removes that limit.

> Want a different name or bundle ID? Do it before step 4:
> `node scripts/rename.mjs "Your Name" com.yourname.appname`
> If you already ran setup, delete the `ios` and `android` folders and run `npm run setup:native` again.

### After you change anything
Edit files in `www/`, then run `npm run sync` and press Play in Xcode again.
You can also preview in a browser: `npm run dev` and open http://localhost:8080.

---

## Part 2: Put your details in

Open `www/js/config.js` in any text editor and fill in:
- `OWNER_NAME`: your name or company (shown in the privacy policy and terms)
- `SUPPORT_EMAIL`: an email where people can reach you

Then run `npm run sync`.

---

## Part 3: Accounts and Claude (about 1 hour)

People sign in with Apple, Google or an emailed code, and their data syncs to their own account. Claude writes Neura's analysis, chat replies, goal plans, coaching, deep pattern reads and origin stories, through a small function on the same Supabase project, so your Anthropic key never sits inside the app where someone could pull it out. If Claude is ever unreachable, Neura quietly falls back to its on-device engine.

Until Part 3 is done, the sign-in screen shows a single **Get started** button and says accounts are coming soon: everything is saved on the device only. So you can test on your phone, and visitors to the website can already use Neura.

**1. Create the Supabase project (free)**
1. https://supabase.com → **New project**. Pick a region close to your users and save the database password somewhere safe.
2. **SQL Editor → New query**: paste everything from `supabase/schema.sql` → **Run**.
3. **Project Settings → API Keys**: copy the **Project URL** and the **publishable** key (older projects call it the `anon public` key). Paste them into `www/js/config.js` as `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Never put the `secret` or `service_role` key in the app.
4. **Authentication → Sign In / Providers**: make sure **Allow anonymous sign-ins** is **off**. Everyone has a real account, which also stops anyone from dodging the daily Claude limits with throwaway IDs.

**2. Email sign-in codes (optional: needs a domain, about $10 a year)**
Skipping email for now? Remove `'email'` from `SIGN_IN_WITH` in `www/js/config.js` and launch with Apple and Google.
1. **Set up email sending first.** Supabase's built-in email only reaches your own team's addresses, 2 an hour, and new free projects can't change their email templates until custom SMTP is on.
   - Make a free account at https://resend.com, add your domain, and add the DNS records it shows you.
   - Create an API key.
   - In Supabase: Authentication → **Emails → SMTP Settings** → enable custom SMTP. Host `smtp.resend.com`, port `465`, username `resend`, password = your Resend API key, sender like `hello@yourdomain.com`, sender name `Neura`.
2. **Make the email send a code:** Authentication → **Emails → Templates**. Change **both** the **Magic link or OTP** and the **Confirm sign up** templates (new people get the second one): subject `Your Neura code`, body:
   ```
   <h2>Your Neura code</h2>
   <p>Enter this code in Neura: <strong>{{ .Token }}</strong></p>
   <p>It expires in an hour. If you didn't ask for it, you can ignore this email.</p>
   ```
3. **Authentication → Sign In / Providers → Email**: on. If you see **Email OTP Length**, make sure it is 6.

**3. Sign in with Google (free, about 15 minutes)**
1. https://console.cloud.google.com → create a project called Neura.
2. **Google Auth Platform → Branding** (older consoles: **APIs & Services → OAuth consent screen**): app name Neura, your support email, your privacy policy link (Part 5). Audience: **External**, then **Publish app** so anyone can sign in, not just test users.
3. **Clients → Create client → Web application**. Under **Authorized redirect URIs** add `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`. Supabase shows this exact link on its Google provider page.
4. Copy the **Client ID** and **Client secret** into Supabase → Authentication → Sign In / Providers → **Google** → enable → Save.

**4. Sign in with Apple (about 20 minutes, needs the paid Apple Developer Program from Part 4, step 1)**
Apple requires it on iPhone whenever an app offers Google sign-in.
1. https://developer.apple.com/account → **Certificates, Identifiers & Profiles → Identifiers**: open your app's ID (`app.neura.mind`), tick **Sign in with Apple**, save. If it is not there yet, add it with **+ → App IDs**.
2. **Identifiers → + → Services IDs**: description "Neura sign-in", identifier `app.neura.mind.signin`. Open it, tick **Sign in with Apple → Configure**: primary App ID = your app, Domains = `YOUR-PROJECT-REF.supabase.co`, Return URLs = `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`.
3. **Keys → +**: name it "Neura sign-in", tick **Sign in with Apple**, configure it with your app, then download the `.p8` file. Note the **Key ID**, and your **Team ID** (top right of the page).
4. Supabase → Authentication → Sign In / Providers → **Apple** → enable. Client IDs: `app.neura.mind.signin`. For the **Secret Key**, use the generator Supabase links on that page: give it your Team ID, Key ID, Services ID and the `.p8` file. Save.
5. **Put a reminder in your calendar for 5 months from now.** Apple's secret expires every 6 months. Make a new one the same way and paste it in, or Apple sign-in stops working.

**5. Tell Supabase where to send people back**
Authentication → **URL Configuration**:
- **Site URL**: your web address from Part 5, for example `https://YOURNAME.github.io/neura/`.
- **Redirect URLs**: add `app.neura.mind://auth` (the iPhone and Android app), your web address, and your web address followed by `index.html` (for example `https://YOURNAME.github.io/neura/index.html`).

Skipping Apple or Google for now? Remove it from `SIGN_IN_WITH` in `www/js/config.js`. On iPhone, Google without Apple breaks Apple's rules, so keep both or use email only.

**6. Get a Claude API key**
1. Go to https://platform.claude.com (the Claude Console) and create an account. It is separate from a claude.ai account.
2. **Billing**: add a card and buy credits ($5 is plenty to test). Leave auto-reload off and you can never be charged more than the credits you bought. If the Console offers a monthly spend limit, set one too.
3. **API keys → Create key**. Copy it somewhere safe. It goes into Supabase, never into the app.

**7. Deploy the Claude function**
1. **Edge Functions → Deploy a new function → Via Editor**.
2. Name it exactly `neura-mind`.
3. Replace the sample code with everything in `supabase/functions/neura-mind/index.ts`, then **Deploy**.
4. Leave **Verify JWT** on, as it is by default: only signed-in people call this function, and it checks each of them again itself. It works with both the new `sb_` keys and older projects' keys.
5. **Edge Functions → Secrets**: add `ANTHROPIC_API_KEY` with your key.

Prefer the terminal? From this folder: `npx supabase login`, then `npx supabase link --project-ref YOUR_PROJECT_REF`, `npx supabase secrets set ANTHROPIC_API_KEY=your-key`, and `npx supabase functions deploy neura-mind`.

**8. Choose the model and limits (optional secrets, same place)**

| Secret | Default | What it does |
|---|---|---|
| `NEURA_MODEL` | `claude-opus-5-5` | Which Claude writes the reads. `claude-sonnet-5-5` costs about half, `claude-haiku-5-5` about a fortieth. You can change it any time without updating the app. |
| `NEURA_DAILY_PER_USER` | `30` | Claude requests one person can make per day. After that, the on-device engine covers until tomorrow. |
| `NEURA_DAILY_TOTAL` | `300` | Claude requests for the whole app per day. This is your hard cost ceiling. |

**9. Switch it on in the app**
1. In `www/js/config.js`, set `CLAUDE_ANALYSIS: true`. (`ACCOUNTS` is already `true`.)
2. Run `npm run setup:native` once more (it adds the sign-in return link to the iPhone and Android projects), then `npm run sync`, and run Neura on your phone (Part 1, step 7).
3. Sign in. Try all three ways if you set them up.
4. Write your first talk. Neura asks permission first (Apple and Google require that before sending anything to an AI service). Tap **Use Claude**. The read should end with "Read by Claude".
5. You → Your account → **Sign out**, then sign in again. Everything should come back.

**What it costs** (rough estimates at December 2026 prices; check real numbers on the Console's usage page after a few days):

| Model | One talk analysis | One chat reply | A daily user (1 talk and 3 replies a day) for a month |
|---|---|---|---|
| Opus 5.5 (default, best) | about 4¢ | about 1.5¢ | about $2.50 |
| Sonnet 5.5 | about 2¢ | under 1¢ | about $1.25 |
| Haiku 5.5 (cheapest) | about 0.1¢ | under 0.1¢ | about 7¢ |

Start on Opus while you have few users: the reads are the best. If costs climb, switch `NEURA_MODEL` to `claude-sonnet-5-5`, or later add a paid tier inside the app.

Accounts and Claude decide the store privacy answers: see `store/listing.md`, "Privacy answers".

---

## Part 4: Publish on the App Store

1. **Join the Apple Developer Program** at https://developer.apple.com/programs/ ($99/year). Approval usually takes a day or two.
2. **Host your privacy policy** at a public web address (Part 5). Apple requires the link.
3. In Xcode, set **Team** to your paid developer team (Signing & Capabilities).
4. **iPhone only (simpler):** click App → General → Supported Destinations, and remove iPad. Otherwise Apple also asks for iPad screenshots.
5. Set the version: App → General → **Version** `1.0`, **Build** `1`. Each upload needs a higher build number.
6. Go to https://appstoreconnect.apple.com → **Apps** → **+** → **New App**. Choose iOS, the name (see `store/listing.md`), and the bundle ID Xcode registered (`app.neura.mind` unless you renamed it).
7. In Xcode: pick **Any iOS Device (arm64)** as the destination, then **Product → Archive**. When it finishes, click **Distribute App → App Store Connect → Upload**.
8. After 10 to 30 minutes the build appears in App Store Connect under **TestFlight**. Install it on your phone with the TestFlight app and test it properly.
9. Fill in the App Store page using `store/listing.md`:
   - Screenshots: 6.9-inch iPhone (1320 × 2868). Take them on an iPhone 16/17 Pro Max simulator: in Xcode choose that simulator, run, then press Cmd+S.
   - **App Privacy:** see `store/listing.md`, "Privacy answers".
   - **App Review Information → Sign-in required:** see "Review notes" in `store/listing.md` for what to put there.
   - Age rating questionnaire: answer honestly. Neura discusses mental health and links to crisis lines.
   - Category: Health & Fitness.
   - Review notes: paste the text from `store/listing.md`.
10. Pick your build, then press **Add for Review → Submit**. Reviews usually take a day or two. If Apple asks questions, answer in App Store Connect; the review notes already cover the usual ones.

---

## Part 5: Host the privacy policy (and get a free web version)

Both stores need a public link to your privacy policy. The easiest free option is GitHub Pages, which also gives you a working web version of Neura.

**Only want the web version for now?** Open `store/host-online.html` in your browser. It is a step-by-step guide to putting Neura online with GitHub Pages, Supabase, Google sign-in and Claude, all in the browser with no Mac tools. You type in your GitHub username and Supabase details, and it builds your `config.js` and every address you need to paste.

1. Make a free account at https://github.com and create a new **public** repository called `neura`.
2. Click **Add file → Upload files** and drag in **everything inside the `www` folder** (not the folder itself). Commit.
3. Repository **Settings → Pages** → Source: **Deploy from a branch**, branch `main`, folder `/ (root)` → Save.
4. In a minute your app is at `https://YOURNAME.github.io/neura/`, the policy at `https://YOURNAME.github.io/neura/privacy.html`, and the support page (Apple's required Support URL) at `https://YOURNAME.github.io/neura/support.html`. Use those links in both stores.

Netlify and Cloudflare Pages work too: drag the `www` folder onto their site.

---

## Part 6: Publish on Google Play

1. **Install Android Studio** from https://developer.android.com/studio. Open it once and let it download the SDK.
2. In Terminal, in the neura folder:
   ```
   npm run setup:native -- android
   npm run android
   ```
3. Try it on an Android phone (Settings → About → tap Build number 7 times → Developer options → USB debugging on), or on an emulator, using the ▶ Run button.
4. **Create a Play Console account** at https://play.google.com/console ($25 once). Google verifies your identity, which takes a few days.
5. Set the version in `android/app/build.gradle`: `versionCode 1` and `versionName "1.0"`. Raise `versionCode` for every upload.
6. In Android Studio: **Build → Generate Signed App Bundle / APK → Android App Bundle**. Create a new keystore when asked.
   **Back up the keystore file and its passwords.** You need them for every future update.
7. In Play Console: **Create app**, then work through **App content**:
   - Privacy policy: your link from Part 5
   - Ads: No
   - App access: sign-in is required. Give the reviewer login from "Review notes" in `store/listing.md`
   - Data safety: see `store/listing.md`
   - **Health apps** declaration: choose the mental health/wellness category; Neura is not a medical device
   - Content rating questionnaire, target audience (13+), news app: No
8. **Testing first:** new personal developer accounts must run a **closed test with at least 12 testers for 14 days** before Google allows a production release. Upload your `.aab` to **Testing → Closed testing**, invite 12+ friends by email, and ask them to keep it installed for 14 days. Then apply for production access.
9. **Production → Create release**, upload the `.aab`, fill in the store listing from `store/listing.md` (icon 512×512 from `www/icons/icon-512.png`, a 1024×500 feature graphic, phone screenshots), and send it for review.

---

## Updating the app later

1. Change files in `www/`.
2. `npm run sync`
3. iPhone: raise the Build number in Xcode, then Archive and Upload. Android: raise `versionCode`, generate a new signed bundle, and upload it.

## If something goes wrong

- **"Capacitor 9 needs Node.js 24"**: install Node 24 LTS from nodejs.org, then open a new Terminal window.
- **Xcode signing errors**: choose your Team again under Signing & Capabilities. If the bundle ID is taken, rename it (`node scripts/rename.mjs "Neura" com.yourname.neura`), delete `ios/`, and run setup again.
- **iOS packages fail to resolve**: File → Packages → Reset Package Caches, then build again.
- **Sign-in code never arrives**: check spam, then check Part 3, step 2. Supabase → Authentication → Logs shows what happened.
- **The email has a link instead of a code**: put `{{ .Token }}` in both the Magic link or OTP and the Confirm sign up templates (Part 3, step 2). On a new free project, custom SMTP has to be on before templates can be changed.
- **On the website, signing in goes to localhost or a blank page**: in Supabase → Authentication → URL Configuration, set the Site URL to your web address and add it (with and without `index.html`) under Redirect URLs.
- **Apple or Google sign-in opens, then nothing happens back in the app**: check that Part 3, step 5 lists `app.neura.mind://auth` exactly, and that you ran `npm run setup:native` after updating, so the app knows the link.
- **Google says "redirect_uri_mismatch"**: the Authorized redirect URI in Google Cloud must be exactly your Supabase callback link (Part 3, step 3).
- **Apple sign-in stopped working after months**: the Apple secret expired. Make a new one (Part 3, step 4).
- **Apple review asks about revoking Sign in with Apple tokens when someone deletes their account**: Neura deletes the account and all its data; ask Claude to add Apple's token revocation to the server function if they insist.
- **The 3D brain is missing**: the phone's WebGL is off; everything else still works.
- **Talks say "Read by Neura's on-device engine" even with Claude set up**: check that `CLAUDE_ANALYSIS` is `true` and you ran `npm run sync`, that the function is named exactly `neura-mind`, and that the `ANTHROPIC_API_KEY` secret is set. Supabase → Edge Functions → neura-mind → **Logs** shows the exact error. Also check You → Settings → "Deep analysis by Claude" is on.
- **"You have used today's Claude reads"**: that person hit `NEURA_DAILY_PER_USER`, or the whole app hit `NEURA_DAILY_TOTAL`. Raise them in Edge Functions → Secrets if your budget allows.
