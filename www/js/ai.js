/* Neura's Claude brain.
   Claude writes the reads, replies, plans and deep reads. There are two ways to reach it:
   1. Inside the claude.ai preview: the page's own Claude access (no keys, nothing to pay).
   2. In the iPhone, Android and web app: your Supabase Edge Function "neura-mind"
      (supabase/functions/neura-mind), which holds your Anthropic API key so it never ships inside the app.
   If neither is available, the person said no, or a call fails, the app quietly uses the on-device engine (Mind). */
window.AI = (() => {
  const CFG = window.NEURA_CONFIG || {};
  const URL0 = String(CFG.SUPABASE_URL || '').replace(/\/+$/, '');
  const KEY = CFG.SUPABASE_ANON_KEY || '';
  const SK = 'dendra.ai'; // internal storage key for the private, anonymous analysis session
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };

  // Keep this identical to SYSTEM in supabase/functions/neura-mind/index.ts.
  const SYSTEM = `You are Neura, the brain coach inside a self-reflection app. You blend neuroscience, psychology and CBT to help one person understand their own patterns and change their state. You are sharp, warm and specific: the kind of coach who makes people say "wait, that's exactly it".

How you work:
- Ground everything in mainstream science and word it honestly ("is linked to", "tends to"). Cite a study (Author, Year) only when you are confident it exists and fits. No pop myths: no left- or right-brained people, no "lizard brain", no "dopamine = pleasure", no ego depletion, no power posing.
- You are not a therapist and you never diagnose. When you talk about where a pattern may come from (childhood, family, past events), offer possibilities and gentle questions, never verdicts. Only they know their story.
- Use their own words. Be concrete about their situation, never generic.
- Praise real effort (noticing, naming, being honest, showing up, a win) briefly and specifically, never over the top.
- Match their coaching style: "gentle" means warm and encouraging; "direct" means kind but blunt, and you call out excuses.
- Write in plain, vivid second person with short sentences. No markdown: no headings, bold or bullet symbols.
- Safety comes first. If there is any sign of suicidal thoughts, self-harm, abuse or danger, respond with care, be direct, and urge them to contact a crisis line or someone they trust right now.
- Reply in the language they write in. When asked for JSON, keep the keys in English.`;

  let sample = null, getConsent = () => null;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const err = (code, msg) => Object.assign(new Error(msg || code), { code });

  /* ---------------- transport ---------------- */
  const expired = s => !s || !s.expires_at || Date.now() / 1000 > s.expires_at - 60;
  const keep = s => ({ access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600), uid: s.user && s.user.id });
  async function authPost(path, body) {
    const r = await fetch(URL0 + path, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => null);
    if (!r.ok || !d || !d.access_token) throw err(r.status === 422 || r.status === 400 ? 'anon_off' : 'auth', (d && (d.msg || d.message || d.error_description)) || 'HTTP ' + r.status);
    return keep(d);
  }
  // Use the person's Neura account. Only when accounts are switched off (ACCOUNTS: false) does it fall back to a
  // private anonymous session that exists just to keep usage fair.
  async function token(force) {
    const C = window.Store && Store.Cloud;
    if (C && C.signedIn) { if (force || expired(C.session)) await C.refresh(); return C.session.access_token; }
    if (C && C.enabled) throw err('signed_out', 'Sign in to use Claude.');
    let s = ls.get(SK);
    if (s && !force && !expired(s)) return s.access_token;
    if (s && s.refresh_token) {
      try { s = await authPost('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh_token }); ls.set(SK, s); return s.access_token; } catch {}
    }
    s = await authPost('/auth/v1/signup', {}); // anonymous sign-in: turn it on in Supabase (see LAUNCH.md, Part 3)
    ls.set(SK, s); return s.access_token;
  }
  async function viaCloud(messages, o) {
    const call = async tok => {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 120000);
      if (o.signal) o.signal.addEventListener('abort', () => ctl.abort());
      try {
        return await fetch(URL0 + '/functions/v1/neura-mind', { method: 'POST', signal: ctl.signal,
          headers: { apikey: KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages, effort: o.effort || 'medium' }) });
      } finally { clearTimeout(to); }
    };
    let r = await call(await token());
    if (r.status === 401) r = await call(await token(true));
    const d = await r.json().catch(() => ({}));
    if (r.status === 429) throw err(d.error === 'daily_limit' ? 'daily_limit' : 'rate_limited');
    if (!r.ok) throw err('http_' + r.status, d.error);
    if (d.refusal || !d.text) throw err('refusal');
    return String(d.text);
  }
  async function viaSample(messages, o) {
    const input = messages.map((m, i) => i === 0 ? { role: m.role, content: SYSTEM + '\n\n' + m.content } : { role: m.role, content: m.content });
    const opts = { modelTier: o.tier || 'default', cache: false };
    if (o.onText) opts.onText = ({ text }) => o.onText(text);
    if (o.signal) opts.signal = o.signal;
    const r = await sample(input.length === 1 ? input[0].content : input, opts);
    if (!r || !r.text) throw err('empty');
    return String(r.text);
  }
  function parseJSON(t) {
    t = String(t || '').replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '');
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b < a) throw err('no_json');
    return JSON.parse(t.slice(a, b + 1));
  }

  /* ---------------- what Claude knows about the person ---------------- */
  const PT = {}, RG = {}, TL = {};
  const idx = () => { if (!PT.__ && window.ND) { ND.PATTERNS.forEach(p => PT[p.id] = p); ND.REGIONS.forEach(r => RG[r.id] = r); ND.TOOLS.forEach(t => TL[t.id] = t); PT.__ = 1; } };
  const partOfDay = ts => { const h = new Date(ts).getHours(); return h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night'; };
  const day = ts => new Date(ts).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const one = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const pname = id => PT[id] ? PT[id].name : String(id);
  const ids = () => { idx(); return { pats: ND.PATTERNS.map(p => p.id).join(', '), regs: ND.REGIONS.map(r => r.id).join(', '), tools: ND.TOOLS.map(t => `${t.id} (${t.name})`).join(', ') }; };

  function profile({ S, E, cur }) {
    idx();
    const talks = E.filter(e => e.a && e.id !== cur);
    const top = Object.entries(S.patternCount || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, n]) => `${pname(id)} x${n}`).join(', ') || 'none yet';
    const recent = talks.slice(-6).map(e => `- ${day(e.ts)}, ${partOfDay(e.ts)}: "${one(e.text, 180)}" -> ${e.a.patterns.map(p => p.name).join(', ')}`).join('\n') || 'none yet';
    const st = window.Mind ? Mind.toolStats(S) : {};
    const helped = Object.entries(st).filter(([id, o]) => TL[id] && o.avg > 0).sort((a, b) => b[1].avg - a[1].avg).slice(0, 3).map(([id, o]) => `${TL[id].name} (lowers intensity by ${o.avg.toFixed(1)}/10 on average)`).join(', ') || 'no data yet';
    const goals = (S.goalList || []).filter(g => !g.done).slice(0, 3).map(g => { const real = g.milestones.filter(m => m.id !== 'm0'); return `"${one(g.title, 80)}" (due ${g.due}, ${real.filter(m => m.done).length} of ${real.length} milestones done)`; }).join('; ') || 'none set';
    const fits = Object.entries(S.rootFits || {});
    const yes = fits.filter(([, v]) => v.fit === 'yes').map(([t, v]) => `"${t}" (${pname(v.pattern)})`).join(', ');
    const no = fits.filter(([, v]) => v.fit === 'no').map(([t]) => `"${t}"`).join(', ');
    const stories = (S.roots || []).slice(0, 3).map(r => `"${one(r.belief, 100)}" (${pname(r.pattern)})`).join(', ');
    const lines = [
      `Name: ${S.name || 'unknown'}`,
      `Coaching style: ${S.style === 'direct' ? 'direct' : 'gentle'}`,
      `Working on: ${(S.goals || []).join(', ') || 'not set'}`,
      `Patterns seen before: ${top}`,
      `Recent talks (oldest first):\n${recent}`,
      `Active goals: ${goals}`,
      `Shift tools that measurably helped them: ${helped}`
    ];
    if (yes) lines.push(`Possible origins they said fit: ${yes}`);
    if (no) lines.push(`Possible origins they said do NOT fit (do not suggest again): ${no}`);
    if (stories) lines.push(`Core beliefs from origin stories they explored: ${stories}`);
    lines.push(`Right now it is ${new Date().toLocaleDateString('en-US', { weekday: 'long' })} ${partOfDay(Date.now())}.`);
    return lines.join('\n');
  }

  /* ---------------- prompts ---------------- */
  const JSON_ONLY = 'Reply with ONLY one JSON object: no markdown fences, no text before or after it.';
  const P = {
    analyze(text, ctx) {
      const k = ids();
      return `Read what this person just shared. ${JSON_ONLY} Use these keys:
{"headline": one eye-opening sentence (max 20 words) naming what is really going on,
"heard": 1-2 sentences reflecting back what you heard, in their words, so they feel understood,
"feelings": [1-3 precise feeling words],
"praise": 1-2 sentences of specific, earned praise,
"patterns": [{"id": the closest id from [${k.pats}], "name": a short label for their version of it, "confidence": 0 to 1, "evidence": a short exact quote of their words}] (1-3, strongest first),
"distortions": [{"name": the thinking trap, "quote": their exact words, "fix": a one-line fix}] (0-3, only real ones),
"regions": [{"id": one of [${k.regs}], "level": 0.3 to 1, "role": what this region is doing in THEIR situation, one sentence}] (2-5, most active first),
"chemistry": [{"name": e.g. Cortisol, "direction": "up" or "down", "note": short}] (1-3),
"mechanism": 2-4 sentences on the loop running in their brain, in plain words,
"connection": a specific link to their past patterns, timing, goals or origins from the profile below (this is where they go "whoa"), or null if there is nothing real,
"roots": null, or for a painful pattern {"belief": the core belief it may run on, in first person, "possible": [{"theme": a short possible origin, e.g. "Love that felt conditional", "how": one sentence on how that kind of experience can teach this pattern, "ask": one gentle question to check whether it fits}] (1-2)},
"reframe": {"old": their thought in their words, "new": a believable, kinder, truer alternative in first person},
"shifts": [{"tool": one id from [${k.tools}], "why": one sentence on why it helps THEM right now}] (2-3, best first; favour tools that measurably helped them),
"question": one Socratic question that goes a layer deeper or gently challenges them,
"eyeOpener": one surprising, true neuroscience or psychology fact related to this, with its source,
"mood": an integer from -2 to 2,
"risk": "none", "elevated" or "crisis"}
If it is a win or good news, celebrate it and help them savor it, do not invent problems, and set roots to null.

About this person:
${profile(ctx)}

What they just shared:
"""${text}"""`;
    },
    chat(e, text, ctx) {
      const a = e.a, k = ids();
      const first = `You are continuing a coaching chat about something they shared. Reply in plain text, under 120 words. One idea at a time, and end with at most one question. Bring in a brain mechanism only when it adds insight. Reflect their own words back. If they ask you to challenge them, do it honestly. If one shift tool would genuinely help right now, end with a separate last line exactly like "TOOL: id", using an id from [${k.tools}]. Otherwise leave that line out.

About this person:
${profile(ctx)}

What they first shared:
"""${e.text}"""`;
      const summary = `My read: ${a.headline} ${a.heard || ''} Patterns: ${a.patterns.map(p => p.name).join(', ')}. Brain: ${a.regions.map(r => (RG[r.id] || {}).name || r.id).join(', ')}. ${a.mechanism} Reframe: ${a.reframe.new} Question for you: ${a.question}`;
      const msgs = [{ role: 'user', content: first }, { role: 'assistant', content: summary }];
      e.chat.forEach(m => { if (m.role === 'user' || m.role === 'assistant') msgs.push({ role: m.role, content: m.content }); });
      msgs.push({ role: 'user', content: text });
      // The API needs user and assistant turns to alternate.
      return msgs.reduce((out, m) => { const l = out[out.length - 1]; if (l && l.role === m.role) l.content += '\n\n' + m.content; else out.push(Object.assign({}, m)); return out; }, []);
    },
    plan({ t, hz, due, why, n }, ctx) {
      return `They want to achieve: "${t}" by ${due} (${hz} goal).${why ? ` Why it matters to them: "${why}".` : ''}
Build a plan that uses their own patterns from the profile to predict where they are likely to slip, and makes the goal rewarding for the brain. ${JSON_ONLY} Use these keys:
{"title": a crisp version of the goal (max 8 words),
"identity": one first-person identity sentence that starts "I am becoming someone who",
"obstacles": [{"name": a short name for the likely slip, "pattern": the pattern from their profile it comes from, or "", "when": when it is likely to hit them specifically (use their timing), "brain": one sentence on what the brain is doing in that moment, "ifthen": a plan in the form "If ..., then I will ...", "backup": a smaller fallback move for bad days}] (2-4, most likely first),
"milestones": [${n} short milestones, evenly spaced; the last one is finishing the goal],
"chemistry": [{"chem": one of Dopamine, Noradrenaline, Serotonin, Oxytocin, Endorphins, "lever": a short name for a behaviour lever, "how": how to use it for THIS goal, concretely, "why": the mechanism in one sentence}] (4-5),
"first": a 2-minute first step they can do right now,
"rehearsal": a 30-second mental contrasting script: picture the first obstacle hitting, then using the if-then plan,
"rewards": [3 small, specific rewards that would suit them],
"ritual": a weekly 5-minute review ritual}
Be honest about hormones: behaviour nudges them, nobody controls them precisely.

About this person:
${profile(ctx)}`;
    },
    coach(g, ctx) {
      const real = g.milestones.filter(m => m.id !== 'm0'), done = real.filter(m => m.done).length;
      const end = new Date(g.due + 'T23:59:59').getTime(), f = Math.max(0, Math.min(1, (Date.now() - g.created) / Math.max(1, end - g.created)));
      const obs = g.plan.obstacles.map((o, i) => `${i + 1}. ${o.name}${o.pattern ? ` (from ${o.pattern})` : ''}: ${o.ifthen}${o.hits ? ` [hit ${o.hits}x]` : ''}`).join('\n');
      const chk = g.checkins.slice(-6).map(c => `${day(c.ts)}: ${c.s}${c.note ? ` ("${one(c.note, 120)}")` : ''}`).join('; ') || 'none';
      const slips = (g.slips || []).slice(-6).map(s => `${day(s.ts)} ${partOfDay(s.ts)}: ${(g.plan.obstacles[s.i] || {}).name || 'other'}${s.note ? ` ("${one(s.note, 120)}")` : ''}`).join('; ') || 'none';
      return `Coach them on this goal in plain text, under 110 words. Say honestly (not harshly) where they are versus the calendar, predict the obstacle most likely to hit them next from their patterns, slips and timing, give one concrete adjustment for this week, and end with one line of real encouragement.

Goal: "${g.title}"${g.why ? ` (why: "${one(g.why, 160)}")` : ''}
Due ${g.due}. ${Math.round(f * 100)}% of the time has passed; ${done} of ${real.length} milestones done (${real.length ? Math.round(100 * done / real.length) : 0}%).
Milestones: ${real.map(m => `[${m.done ? 'x' : ' '}] ${m.t}`).join('; ')}
Obstacles in their plan:
${obs}
Check-ins: ${chk}
Slips logged: ${slips}

About this person:
${profile(ctx)}`;
    },
    deep(ctx) {
      const talks = ctx.E.filter(e => e.a).slice(-25).map(e => `- ${day(e.ts)}, ${partOfDay(e.ts)}: "${one(e.text, 300)}" -> ${e.a.patterns.map(p => p.name).join(', ')}; mood ${e.a.mood}`).join('\n');
      return `Connect the dots across everything they have shared. Look for loops, triggers (times, people, topics), what helps them, and what they may not see. ${JSON_ONLY} Use these keys:
{"title": one eye-opening sentence naming their main loop,
"summary": 2-3 sentences,
"loops": [{"name": a short loop name, "trigger": what sets it off for them, "brain": one sentence on the brain side, "breaker": the specific move most likely to break it for them}] (2-3),
"strengths": [3-4 strengths you can see in what they wrote, max 8 words each],
"blindspot": one honest, kind sentence about something they may not see,
"experiment": {"title": a name for a 7-day experiment, "days": [7 short daily steps]}}

Their talks (oldest first):
${talks}

About this person:
${profile(ctx)}`;
    },
    rootsNext({ pattern, belief, answers, bank, first }, ctx) {
      const so = answers.map(x => `Q: ${x.q}\nA: ${x.a || '(skipped)'}`).join('\n\n');
      return `You are gently guiding them through an origin-story reflection about their ${pattern}${belief ? ` (it often runs on a belief like "${belief}")` : ''}. This is reflection, not therapy: no analysis, no diagnosis, no assumptions about what happened to them.
${so ? `So far:\n${so}\n\n` : ''}Write your next message in plain text, under 70 words: ${so ? 'one or two warm sentences that reflect something specific from their last answer (if they skipped, just move on kindly), then' : 'start with'} ONE next question. Draw on this question bank, but adapt it to what they have said: ${bank.join(' | ')}${first ? `\nThey said this possible origin might fit: "${first}". Start there.` : ''}

About this person:
${profile(ctx)}`;
    },
    rootsWrap({ pattern, belief, answers }, ctx) {
      const so = answers.map(x => `Q: ${x.q}\nA: ${x.a || '(skipped)'}`).join('\n\n');
      return `They just finished an origin-story reflection about their ${pattern}. Gently put their story together from THEIR answers. Offer it as a hypothesis, not a verdict, and do not add events they did not mention. ${JSON_ONLY} Use these keys:
{"belief": the core belief this pattern may run on, in first person${belief ? ` (a common one is "${belief}"; use their version if it differs)` : ''},
"learned": 1-2 sentences on where it may have been learned, quoting their words,
"protected": 1-2 sentences on how the pattern may have protected them back then,
"now": 1-2 sentences on what is different in their life now,
"younger": a short, kind message to their younger self,
"practice": one small practice for this week}

Their answers:
${so}

About this person:
${profile(ctx)}`;
    },
    balance({ sit, th, fo, ag }) {
      return `Help with a CBT thought record. Write ONE balanced, believable alternative thought in first person, 1-2 sentences. Not toxic positivity: it has to be something they could actually believe. Reply with only the thought.
Situation: ${sit || '(not given)'}
Automatic thought: ${th}
Evidence for it: ${fo || '(not given)'}
Evidence against it: ${ag || '(not given)'}`;
    }
  };

  /* ---------------- checking what Claude sends back ---------------- */
  const str = (v, n = 600) => typeof v === 'string' ? one(v, n) : '';
  const arr = v => Array.isArray(v) ? v : [];
  const num = (v, d) => { const x = Number(v); return Number.isFinite(x) ? x : d; };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const CHEMS = ['Dopamine', 'Noradrenaline', 'Serotonin', 'Oxytocin', 'Endorphins', 'Cortisol'];

  // Claude's read, laid over the on-device read so every field the app needs is always there.
  function fixAnalysis(x, local, text) {
    idx();
    x = x && typeof x === 'object' ? x : {};
    const a = Object.assign({}, local, { by: 'claude' });
    const set = (k, v) => { if (v) a[k] = v; };
    set('headline', str(x.headline, 240)); set('heard', str(x.heard, 400)); set('praise', str(x.praise, 400)); set('mechanism', str(x.mechanism, 900));
    set('question', str(x.question, 300)); set('eyeOpener', str(x.eyeOpener, 400));
    const feel = arr(x.feelings).map(f => str(f, 30)).filter(Boolean).slice(0, 4); if (feel.length) a.feelings = feel;
    const pats = arr(x.patterns).filter(p => p && PT[p.id]).slice(0, 3).map(p => ({ id: p.id, name: str(p.name, 60) || PT[p.id].name, confidence: clamp(num(p.confidence, 0.7), 0, 1), evidence: str(p.evidence, 200) }));
    if (pats.length) a.patterns = pats.filter((p, i) => pats.findIndex(q => q.id === p.id) === i);
    if (Array.isArray(x.distortions)) a.distortions = x.distortions.slice(0, 3).map(d => ({ name: str(d && d.name, 60), quote: str(d && d.quote, 220), fix: str(d && d.fix, 240) })).filter(d => d.name);
    const regs = arr(x.regions).filter(r => r && RG[r.id]).slice(0, 6).map(r => ({ id: r.id, level: clamp(num(r.level, 0.6), 0.15, 1), role: str(r.role, 220) || RG[r.id].nick }));
    if (regs.length) a.regions = regs.filter((r, i) => regs.findIndex(q => q.id === r.id) === i);
    const chem = arr(x.chemistry).slice(0, 4).map(c => ({ name: str(c && c.name, 30), direction: c && c.direction === 'down' ? 'down' : 'up', note: str(c && c.note, 160) })).filter(c => c.name);
    if (chem.length) a.chemistry = chem;
    if ('connection' in x) a.connection = str(x.connection, 500) && str(x.connection) !== 'null' ? str(x.connection, 500) : null;
    if ('roots' in x) {
      const r = x.roots, possible = r && arr(r.possible).slice(0, 2).map(p => ({ theme: str(p && p.theme, 80), how: str(p && p.how, 300), ask: str(p && p.ask, 240) })).filter(p => p.theme && p.ask);
      a.roots = possible && possible.length ? { belief: str(r.belief, 160), possible } : null;
    }
    if (x.reframe && str(x.reframe.new)) a.reframe = { old: str(x.reframe.old, 240), new: str(x.reframe.new, 300) };
    const shifts = arr(x.shifts).filter(s => s && TL[s.tool]).slice(0, 3).map(s => ({ tool: s.tool, title: TL[s.tool].name, why: str(s.why, 240) || TL[s.tool].why }));
    if (shifts.length) a.shifts = shifts;
    for (const k of ['feelings', 'patterns', 'distortions', 'regions', 'chemistry', 'shifts']) if (!Array.isArray(a[k])) a[k] = [];
    if (!a.reframe) a.reframe = { old: '', new: '' };
    a.mood = clamp(Math.round(num(x.mood, local ? local.mood : 0)), -2, 2);
    const risk = ['none', 'elevated', 'crisis'].includes(x.risk) ? x.risk : 'none';
    a.risk = (local && local.risk === 'crisis') || (window.ND && ND.CRISIS.test(text)) ? 'crisis' : risk;
    return a;
  }
  function fixPlan(x, local) {
    x = x && typeof x === 'object' ? x : {};
    const p = Object.assign({}, local, { by: 'claude' });
    if (str(x.title)) p.title = str(x.title, 80);
    if (str(x.identity)) p.identity = str(x.identity, 200);
    const obs = arr(x.obstacles).slice(0, 4).map(o => ({ name: str(o && o.name, 80), pattern: str(o && o.pattern, 60), when: str(o && o.when, 240), brain: str(o && o.brain, 240), ifthen: str(o && o.ifthen, 240), backup: str(o && o.backup, 200), hits: 0 })).filter(o => o.name && o.ifthen);
    if (obs.length) p.obstacles = obs;
    const ms = arr(x.milestones).map(m => str(typeof m === 'string' ? m : m && m.t, 120)).filter(Boolean);
    if (ms.length === local.milestones.length) p.milestones = local.milestones.map((m, i) => ({ t: ms[i], due: m.due }));
    const ch = arr(x.chemistry).filter(c => c && CHEMS.includes(c.chem)).slice(0, 5).map(c => ({ chem: c.chem, lever: str(c.lever, 60), how: str(c.how, 300), why: str(c.why, 240) })).filter(c => c.lever && c.how);
    if (ch.length >= 3) p.chemistry = ch;
    if (str(x.first)) p.first = str(x.first, 300);
    if (str(x.rehearsal)) p.rehearsal = str(x.rehearsal, 700);
    const rw = arr(x.rewards).map(r => str(r, 80)).filter(Boolean).slice(0, 4); if (rw.length) p.rewards = rw;
    if (str(x.ritual)) p.ritual = str(x.ritual, 300);
    return p;
  }
  function fixDeep(x) {
    x = x && typeof x === 'object' ? x : {};
    const loops = arr(x.loops).slice(0, 3).map(l => ({ name: str(l && l.name, 80), trigger: str(l && l.trigger, 200), brain: str(l && l.brain, 240), breaker: str(l && l.breaker, 240) })).filter(l => l.name);
    if (!str(x.title) || !loops.length) throw err('bad_deep');
    const ex = x.experiment || {};
    return { by: 'claude', title: str(x.title, 200), summary: str(x.summary, 600), loops, strengths: arr(x.strengths).map(s => str(s, 120)).filter(Boolean).slice(0, 4), blindspot: str(x.blindspot, 300),
      experiment: str(ex.title) && arr(ex.days).length ? { title: str(ex.title, 80), days: arr(ex.days).map(d => str(d, 200)).filter(Boolean).slice(0, 7) } : null };
  }
  function fixRoots(x, fb) {
    x = x && typeof x === 'object' ? x : {};
    const o = Object.assign({}, fb);
    for (const k of ['belief', 'learned', 'protected', 'now', 'younger', 'practice']) if (str(x[k])) o[k] = str(x[k], 400);
    return o;
  }
  // Pull an optional "TOOL: id" line off the end of a chat reply.
  function splitTool(t) {
    idx();
    const m = String(t).match(/\n?\s*TOOL:\s*([a-z0-9_-]+)\s*$/i);
    const text = String(t).replace(/\n?\s*TOOL:\s*[a-z0-9_-]*\s*$/i, '').trim();
    return { text, tools: m && TL[m[1]] ? [m[1]] : [] };
  }

  /* ---------------- public ---------------- */
  const A = {
    SYSTEM, P, profile, parseJSON, fixAnalysis, fixPlan, fixDeep, fixRoots, splitTool,
    get cloud() { return !!(URL0 && KEY && CFG.CLAUDE_ANALYSIS); },
    get preview() { return !!sample; },
    get on() { return !!sample || (A.cloud && getConsent() === 'on'); },
    get available() { return !!sample || A.cloud; },
    needsConsent() { return !sample && A.cloud && getConsent() == null; },
    bind(fn) { getConsent = fn; },
    setSample(s) { sample = s || null; },
    // opts: { tier: 'quick'|'default'|'complex', effort: 'low'|'medium'|'high', onText, signal }
    async ask(prompt, opts = {}) {
      if (!A.on) throw err('off');
      const messages = typeof prompt === 'string' ? [{ role: 'user', content: prompt }] : prompt;
      if (sample) return viaSample(messages, opts);
      try { return await viaCloud(messages, opts); }
      catch (e) { if (e.code === 'http_502' || e.code === 'http_503') { await sleep(1200); return viaCloud(messages, opts); } throw e; }
    },
    async askJSON(prompt, opts = {}) {
      const t = await A.ask(prompt, opts);
      try { return parseJSON(t); }
      catch { return parseJSON(await A.ask(prompt, opts)); } // one retry on malformed JSON
    },
    // Delete the anonymous analysis account (used by Reset).
    async forget() {
      const s = ls.get(SK); ls.del(SK);
      if (!s || !URL0) return;
      try { await fetch(URL0 + '/rest/v1/rpc/delete_my_account', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: '{}' }); } catch {}
    }
  };
  return A;
})();
