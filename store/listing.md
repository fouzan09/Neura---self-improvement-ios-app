# Store listing text for Neura

Copy and paste these into App Store Connect and Google Play Console. Character limits are in brackets.

## Name
- **App Store name** [30]: `Neura: Brain Coach`
- **Subtitle** [30]: `See your patterns. Rewire them.`
- **Google Play title** [30]: `Neura: Brain Coach`
- **Google Play short description** [80]: `Name your patterns, see your brain at work, and watch it light up as you grow.`

> Store names must be unique. "Neura" on its own is a popular name and may already be taken, so use the full `Neura: Brain Coach`. If that is taken too, try `Neura: Mind & Brain Coach` or `Neura: Pattern Coach`. The icon on the phone still just says Neura.

## Promotional text (App Store) [170]
Tell Neura what's on your mind. It names the pattern, lights up the brain regions behind it, and hands you a way to shift it. Then watch your brain light up.

## Description [4000]
Your brain is running patterns all day. Neura helps you see them, and change them.

SAY ANYTHING
Vent, ramble or celebrate. Neura's coach, powered by Claude from Anthropic, reads what you wrote and shows you:
• the pattern you are in, like overthinking, procrastination, self-criticism or catastrophizing
• which brain regions are doing the heavy lifting, on a 3D brain you can spin
• the chemistry involved, and what is really going on in plain words
• thinking traps in your own sentences, and a kinder, truer reframe
• how today connects to your past patterns, your goals and your timing
• gentle questions about where a pattern may have started

SHIFT YOUR STATE IN MINUTES
Breathing, grounding, urge surfing, a two-minute start, self-compassion, NSDR and more. Rate how you feel before and after, and Neura learns which tools actually work for you.

GOALS THAT PLAN FOR YOUR WEAK SPOTS
Set a goal for the week, month or year. Neura uses your own patterns to predict where you are likely to slip, writes an if-then plan for each, spaces out milestones with surprise rewards, and gives you a brain chemistry playbook to keep it rewarding.

A BRAIN THAT GROWS WITH YOU
Every talk, tool, lesson and check-in lights up the regions it used on your own 3D brain, and grows a branch on your personal neuron. Light all three daily sparks for a full bloom. Skip a few days and it dims a little, the way unused connections fade. Come back and it lights up again.

LEARN HOW YOUR BRAIN WORKS
A 3D brain atlas and bite-size lessons with quick quizzes, plus a new brain fact every day.

PRIVATE BY DESIGN
Sign in with Apple, Google or your email, and your journal syncs privately to your own account, so a new phone picks up right where you left off. Claude analysis asks before it starts, and you can switch it off any time. No ads, no tracking, and your data is never sold.

Neura is a learning and self-reflection tool based on mainstream psychology and neuroscience. It is not therapy or medical care. If you are in crisis, it points you to real people who can help.

## Keywords (App Store) [100]
`mood,journal,cbt,anxiety,overthinking,habits,mindfulness,neuroscience,psychology,focus,self care`

## Links
- **Support URL** (required by Apple): `https://YOURNAME.github.io/neura/support.html` (see LAUNCH.md, Part 5)
- **Privacy policy URL**: `https://YOURNAME.github.io/neura/privacy.html`

## Category
- App Store: Primary **Health & Fitness**, secondary **Education**
- Google Play: **Health & Fitness**

## App Review notes (App Store)
```
Neura is a self-reflection and psychology-education app.
AI disclosure: analysis is written by Claude (Anthropic) through our own server function. Before anything is sent, the app shows a permission screen (on the first talk) that explains what is shared and with whom. Users can decline, or switch it off later in You > Settings; an on-device engine then reads everything and no text is sent to Anthropic.
Sign-in is required so each person's journal syncs privately to their own account. Reviewers can create a free account in seconds with "Continue with Apple", or use the demo Google account below with "Continue with Google".
Demo account (Continue with Google): [reviewer Gmail address] / [password]
To try it: sign in, finish the short welcome, then tap "What's on your mind?" and type something like "I keep putting off my work and feel anxious at night". You will see the pattern read, the 3D brain view and suggested tools.
Native features: daily local reminders (You > Settings), haptics, voice dictation (microphone button in Talk), offline use, and the share sheet.
Safety: messages that mention suicide or self-harm show crisis line numbers. The app states clearly that it is not therapy or medical advice.
Account deletion: You > Your data > Delete my account. It permanently deletes the account and all its data.
```

**Demo account:** make a fresh Gmail address used only for reviewers, sign in to Neura with it once, and put its address and password in App Store Connect (App Review Information → Sign-in required) and in Google Play (App content → App access). Turn off 2-step verification on that one account, or reviewers get stuck at a code.

---

## Privacy answers

Suggested answers. Read each store's definitions once yourself, because you are the one declaring them.

### A. Accounts on, Claude on (the default)

**App Store, App Privacy → Data collected** (all **linked to the user**, none used for tracking, purpose **App Functionality** for each):
| Data type | Why |
|---|---|
| Contact Info → Email Address | Signing in (with Apple's "Hide My Email" this is a relay address) |
| Contact Info → Name | Your first name, if you give it or it comes from Apple or Google sign-in |
| Identifiers → User ID | The account ID that keeps each person's data separate |
| User Content → Other User Content | Talks, goals, origin stories: synced to the account, and sent to Claude for analysis when that is on |
| Health & Fitness → Health | Mood check-ins |

**Google Play, Data safety:**
- Collects data: **Yes**. Shares data: **No** (Supabase and Anthropic process it on your behalf as service providers, which Google does not count as sharing).
- Encrypted in transit: **Yes**. Users can request deletion: **Yes**, in the app (You → Delete my account) and by email.
- Data types, all for **App functionality** and **Account management** where it fits: **Personal info → Email address, Name**; **Personal info → User IDs**; **App activity → Other user-generated content**; **Health and fitness → Health info** (mood check-ins).
- Collection is optional: **No** for email and user ID (sign-in is required); **Yes** for Claude analysis, which people can decline.
- Account deletion link (Play asks for a web link too): `https://YOURNAME.github.io/neura/support.html`. It explains in-app deletion and deletion by email.

**Privacy policy:** already covers all of this. Host it (Part 5 of LAUNCH.md).

### B. Accounts off (`ACCOUNTS: false` and no Supabase keys)

**App Store:** Data Not Collected. **Google Play:** collects or shares data: **No** (data that never leaves the device does not count as collected).

## Microphone (both stores)
Voice dictation uses the phone's speech recognition only while the mic button is on. Neura does not record or store audio. On Google Play, the RECORD_AUDIO permission comes from this feature.

## Screenshot ideas (in this order)
1. Home with a glowing brain: "A brain that lights up every time you show up"
2. A Talk read with the headline and brain view: "Say anything. See what your brain is doing."
3. Thinking traps and reframe: "Catch the trap. Get a truer thought."
4. A goal plan with "Where you'll likely slip": "Goals that plan for your weak spots"
5. Tools list: "Shift your state in minutes"
6. Brain atlas: "Learn how your brain works"
