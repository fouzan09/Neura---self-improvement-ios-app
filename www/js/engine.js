/* Neura Mind: the on-device engine.
   Reads what you write, finds patterns, feelings, people and context, connects it to your own history,
   and coaches you. Runs entirely on the device: no internet, no outside AI service, nothing leaves the phone. */
window.Mind = (() => {
  const PT = Object.fromEntries(ND.PATTERNS.map(p => [p.id, p]));
  const TL = Object.fromEntries(ND.TOOLS.map(t => [t.id, t]));
  const RG = Object.fromEntries(ND.REGIONS.map(r => [r.id, r]));
  const SH = { pfc: 'prefrontal cortex', ofc: 'orbitofrontal cortex', motor: 'motor cortex', parietal: 'parietal cortex', temporal: 'temporal cortex', visual: 'visual cortex', amygdala: 'amygdala', hippocampus: 'hippocampus', acc: 'anterior cingulate', insula: 'insula', striatum: 'striatum', hypothalamus: 'hypothalamus', thalamus: 'thalamus', pcc: 'posterior cingulate', brainstem: 'brainstem', cerebellum: 'cerebellum' };

  /* ---------------- small utils ---------------- */
  const clean = t => String(t || '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  const sentences = t => clean(t).split(/(?<=[.!?\n])\s+/).map(s => s.trim()).filter(Boolean);
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const firstSent = t => String(t).split(/(?<=\.)\s/)[0].replace(/\.*$/, '.');
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const pick = (a, h, k = 0) => a[(h + k * 7919) % a.length];
  const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
  const list = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const cut = (s, n = 120) => s.length > n ? s.slice(0, n - 3).replace(/\s+\S*$/, '') + '...' : s;
  const trimP = s => s.replace(/[.!?,;:\s]+$/, '');
  const partOfDay = ts => { const h = new Date(ts).getHours(); return h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night'; };
  const dayName = ts => new Date(ts).toLocaleDateString('en-US', { weekday: 'long' });
  const nick = id => RG[id].nick.replace(/^the /i, '').toLowerCase();
  const NEG = /\b(not|no|never|isn'?t|wasn'?t|aren'?t|don'?t|didn'?t|doesn'?t|won'?t|can'?t|without|hardly|barely|no longer)\s+(\w+\s+){0,2}$/i;

  /* every match of re in text that is not negated just before it */
  function hits(re, text) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'); let m, out = [];
    while ((m = g.exec(text))) { if (!m[0]) { g.lastIndex++; continue; } const before = text.slice(Math.max(0, m.index - 28), m.index); if (!NEG.test(before) || /^(no|not|never|can'?t|don'?t)/i.test(m[0])) out.push(m); }
    return out;
  }

  /* ---------------- lexicons ---------------- */
  // [regex, label, valence -2..2, region boosts]
  const EMO = [
    [/\b(anxious|anxiety|nervous|uneasy|on edge|jittery|restless)\b/i, 'anxious', -1, { amygdala: .8, insula: .5 }],
    [/\b(scared|afraid|terrified|frightened|fearful)\b/i, 'scared', -1.5, { amygdala: .9 }],
    [/\b(worried|worry|worrying|worries)\b/i, 'worried', -1, { amygdala: .6, pfc: .4 }],
    [/\b(panic|panicking|panicked|panicky|panic attack)\b/i, 'panicked', -2, { amygdala: 1, brainstem: .7, insula: .7 }],
    [/\b(stressed|stressful|stress|pressure|pressured|tense)\b/i, 'stressed', -1, { hypothalamus: .7, amygdala: .6 }],
    [/\b(overwhelm|overwhelmed|overwhelming|too much|drowning|swamped)\b/i, 'overwhelmed', -1.5, { amygdala: .6, pfc: .4 }],
    [/\b(sad|sadness|unhappy|depressed|miserable|feel(ing)? (so )?(down|low|blue)|heartbroken)\b/i, 'sad', -1.5, { pcc: .5, acc: .5 }],
    [/\b(cry|crying|cried|tears|in tears)\b/i, 'tearful', -1.5, { insula: .5, amygdala: .5 }],
    [/\b(lonely|loneliness|alone|isolated|left out|no one cares|nobody cares)\b/i, 'lonely', -1.5, { acc: .7, insula: .5 }],
    [/\b(hurt|hurts|betrayed|let down|rejected)\b/i, 'hurt', -1.6, { acc: .8, insula: .6 }],
    [/\b(angry|mad|furious|pissed|rage|livid|annoyed|irritated|irritable)\b/i, 'angry', -1.4, { amygdala: .8, hypothalamus: .6 }],
    [/\b(frustrated|frustrating|frustration|fed up)\b/i, 'frustrated', -1.2, { acc: .7, amygdala: .5 }],
    [/\b(resentful|resentment|bitter)\b/i, 'resentful', -1.3, { acc: .6, amygdala: .5 }],
    [/\b(jealous|envious|envy|jealousy)\b/i, 'envious', -1.2, { acc: .7, striatum: .4 }],
    [/\b(ashamed|shame|shameful|humiliated|embarrassed|embarrassing|cringe)\b/i, 'ashamed', -1.8, { insula: .8, acc: .7 }],
    [/\b(guilty|guilt|regret|regretful)\b/i, 'guilty', -1.3, { acc: .7, ofc: .6 }],
    [/\b(tired|exhausted|drained|burn(ed|t)? ?out|burnout|fatigued|worn out|sleepy)\b/i, 'drained', -1, { hypothalamus: .5, pfc: .3 }],
    [/\b(numb|empty|flat|hollow|nothing matters|don'?t care anymore)\b/i, 'numb', -1.6, { striatum: .4, pcc: .5 }],
    [/\b(bored|boring|meh|unmotivated)\b/i, 'bored', -.6, { striatum: .5 }],
    [/\b(confused|lost|stuck|don'?t know what to do|no idea what)\b/i, 'stuck', -.8, { pfc: .6, acc: .5 }],
    [/\b(insecure|inadequate|not good enough|not enough|worthless|useless)\b/i, 'inadequate', -1.6, { acc: .7, ofc: .5 }],
    [/\b(happy|glad|great|awesome|amazing|fantastic|joy|joyful|delighted|wonderful)\b/i, 'happy', 1.5, { striatum: .8, ofc: .5 }],
    [/\b(proud|accomplished|nailed it|crushed it|did it)\b/i, 'proud', 1.7, { striatum: .8, pfc: .5 }],
    [/\b(grateful|thankful|blessed|appreciative)\b/i, 'grateful', 1.5, { ofc: .7, striatum: .5 }],
    [/\b(excited|thrilled|pumped|can'?t wait|hyped)\b/i, 'excited', 1.6, { striatum: .9, brainstem: .4 }],
    [/\b(calm|peaceful|relaxed|at ease|content)\b/i, 'calm', 1, { pfc: .5 }],
    [/\b(relieved|relief)\b/i, 'relieved', 1.2, { pfc: .4, hypothalamus: .3 }],
    [/\b(hopeful|optimistic|motivated|inspired|determined)\b/i, 'hopeful', 1.3, { striatum: .6, pfc: .5 }],
    [/\b(loved|connected|supported|close to)\b/i, 'connected', 1.4, { hypothalamus: .4, ofc: .5 }],
    [/\b(disgusted|disgusting|gross|sick of)\b/i, 'disgusted', -1.3, { insula: .9 }]
  ];
  const P_EMO = { anxiety: ['anxious', 'scared', 'panicked', 'worried', 'stressed'], catastrophizing: ['scared', 'worried', 'panicked'], rumination: ['worried', 'stuck'], lowmood: ['sad', 'numb', 'tearful'], anger: ['angry', 'frustrated', 'resentful'], loneliness: ['lonely'], selfcriticism: ['ashamed', 'inadequate', 'guilty'], imposter: ['inadequate'], overwhelm: ['overwhelmed', 'stressed'], motivation: ['bored', 'numb'], sleep: ['drained'], comparison: ['envious'], rejection: ['hurt'], grief: ['tearful'], win: ['happy', 'proud', 'grateful', 'excited', 'relieved', 'hopeful', 'calm', 'connected'], procrastination: ['stuck'], focus: [], craving: [], perfectionism: [] };
  const WHO = /\b(mom|mum|mother|mama|ammi|amma|dad|father|papa|abbu|abba|parents|family|brother|sister|siblings?|boss|manager|supervisor|coworkers?|colleagues?|teammates?|friends?|best friend|bestie|partner|boyfriend|girlfriend|husband|wife|bf|gf|fianc[eé]e?|crush|ex|teacher|professor|tutor|lecturer|kids|son|daughter|roommates?|classmates?|therapist|grandma|grandpa|grandmother|grandfather|aunt|uncle|cousin)\b/i;
  const BODY = /\b(chest|heart (is )?(racing|pounding)|heart rate|stomach|gut|throat|shaky|shaking|trembl\w*|sweat\w*|headache|head hurts|can'?t breathe|breathing|tight|jaw|shoulders|nause\w*|dizzy|numb hands)\b/i;
  const DOM = [['work', /\b(work|job|boss|office|shift|career|meetings?|deadlines?|clients?|manager|colleagues?|coworkers?|promotion|interview|salary)\b/i], ['your studies', /\b(school|college|uni|university|exams?|tests?|class(es)?|study|studying|assignments?|homework|grades?|semester|lectures?|thesis|essay|marks)\b/i],
    ['your relationship', /\b(relationship|partner|boyfriend|girlfriend|husband|wife|dating|breakup|broke up|crush|ex|marriage|situationship)\b/i], ['family', /\b(mom|mum|mother|dad|father|parents|family|brother|sister|home)\b/i], ['friends', /\b(friends?|social|party|group chat|hang ?out)\b/i],
    ['your health', /\b(health|sick|ill|pain|doctor|weight|gym|diet|body)\b/i], ['money', /\b(money|rent|bills?|debt|broke|afford|savings?|loan)\b/i], ['your phone', /\b(phone|scroll\w*|instagram|tiktok|youtube|reels|social media|netflix|gaming|games?)\b/i], ['the future', /\b(future|career path|purpose|direction in life|what to do with my life)\b/i]];
  const NIGHT = /\b(tonight|at night|last night|midnight|[1-4] ?am|in bed|can'?t sleep|couldn'?t sleep|lying awake|insomnia)\b/i;
  const AHEAD = /\b(tomorrow|next week|upcoming|on monday|this weekend|soon|in a few days)\b/i;
  const AWARE = /\b(i (notice|noticed|reali[sz]e|realised|realized|think it'?s because|wonder if|guess it'?s|know (that )?i)|maybe it'?s|i keep doing this|pattern)\b/i;
  const INTENS = /\b(really|so|very|extremely|super|totally|completely|literally|constantly|every (single )?time)\b/ig;

  const ROLE = {
    amygdala: ['Sounding the alarm: it has tagged this as a threat', 'Tagging this moment as important and worth remembering'],
    pfc: ['Trying to hold the plan and keep the brakes on', 'Steering: holding your goal and plan in mind'],
    ofc: ['Weighing what this means for you and what it is worth', 'Weighing how much this matters to you'],
    acc: ['Flagging a gap between how things are and how they "should" be', 'Tracking effort and noticing what is working'],
    insula: ['Reading your body: the tightness, the heat, the knot', 'Feeling the good stuff in your body'],
    striatum: ['Hunting for relief or a quick reward', 'Lighting up with reward: this is dopamine territory'],
    hypothalamus: ['Pushing stress hormones out into your body', 'Running the body side of this feeling'],
    hippocampus: ['Pulling up memories that feel similar', 'Saving this moment as a memory'],
    pcc: ['Running the inner storyteller: replaying and reviewing', 'Linking this moment to your sense of who you are'],
    brainstem: ['Revving up your heart rate and alertness', 'Setting your energy and alertness'],
    thalamus: ['Routing everything your senses pick up', 'Routing your attention to what matters'],
    temporal: ['Reading people: their tone, faces and intentions', 'Making sense of the people around you'],
    visual: ['Painting vivid pictures of what might happen', 'Replaying the scene in vivid detail'],
    parietal: ['Juggling where your attention goes', 'Keeping your attention on target'],
    motor: ['Getting your body ready to act', 'Ready to move'],
    cerebellum: ['Running habits and well-practised routines', 'Fine-tuning a skill you are building']
  };

  const COMBOS = [
    [['perfectionism', 'procrastination'], 'Perfectionism and procrastination are a known pair: if it has to be perfect, starting feels risky, so your brain delays.'],
    [['selfcriticism', 'procrastination'], 'Being hard on yourself tends to make procrastination worse. Students who forgave themselves for procrastinating procrastinated less before the next exam (Wohl et al., 2010).'],
    [['sleep', 'anxiety'], 'Sleep loss can make the amygdala around 60% more reactive (Yoo et al., 2007). Part of this anxiety may be a tired brain, not a real threat.'],
    [['sleep', 'anger'], 'Short sleep weakens the link between your prefrontal cortex and amygdala, so irritation flares faster (Yoo et al., 2007).'],
    [['sleep', 'lowmood'], 'Sleep and mood move together. One rough night makes the next day feel heavier than it really is.'],
    [['comparison', 'imposter'], 'Comparison feeds the imposter feeling: you are comparing your behind-the-scenes to everyone else\'s highlight reel.'],
    [['rumination', 'lowmood'], 'Rumination and low mood feed each other: replaying problems keeps mood low, and low mood makes replaying more likely (Nolen-Hoeksema, 2000).'],
    [['loneliness', 'lowmood'], 'Loneliness and low mood loop: feeling low makes reaching out harder, and not reaching out deepens the low.'],
    [['craving', 'focus'], 'Easy dopamine and scattered focus go together: each quick hit trains your brain to expect novelty every few seconds.'],
    [['overwhelm', 'procrastination'], 'Overwhelm often looks like procrastination: when everything feels urgent, the brain freezes and grabs quick relief instead.'],
    [['anxiety', 'catastrophizing'], 'Anxiety and worst-case thinking amplify each other: the body alarm makes the scary story feel true, and the story keeps the alarm on.'],
    [['rejection', 'anxiety'], 'Fear of rejection runs on the same alarm as physical danger. For most of human history, being left out really was dangerous.'],
    [['rumination', 'sleep'], 'Replaying things at night keeps the stress system switched on exactly when your brain needs to wind down.'],
    [['selfcriticism', 'lowmood'], 'Self-criticism is one of the strongest predictors of low mood. Being on your own side is not soft; it protects your mood.']
  ];

  const CHALLENGE = {
    catastrophizing: 'Honest check: how many of your past worst-case predictions actually came true? Your brain is a great storyteller and a terrible forecaster.',
    rumination: 'Straight talk: replaying this is not problem-solving anymore. If thinking about it were going to fix it, it would have by now. What is the one action you are avoiding by thinking instead?',
    anxiety: 'Here is the hard truth: avoiding what scares you feels like relief, but it teaches your brain the threat was real. What is the smallest version of the scary thing you could do today?',
    procrastination: 'Real talk: you do not need motivation, you need a start. Motivation usually shows up after you begin, not before. What is stopping you from doing two minutes right now?',
    selfcriticism: 'Pushback: if beating yourself up worked, you would be perfect by now. It does not make you better, it makes you scared. What would you actually need to hear to try again?',
    imposter: 'Challenge: you are treating "I don\'t feel ready" as if it means "I am not capable". Nobody feels ready. What evidence of your ability are you ignoring?',
    perfectionism: 'Straight talk: "perfect" is a moving target that keeps you from finishing. What would "good enough to ship" look like here?',
    rejection: 'Honest question: are you protecting yourself from rejection, or from connection? The fear costs you the same either way.',
    lowmood: 'Gentle push: waiting to feel better before doing things often keeps the low going. Action tends to come first, then mood. What is one tiny thing you used to enjoy?',
    anger: 'Hard question: what is the hurt or fear underneath the anger? Anger is often a bodyguard for something softer.',
    craving: 'Real talk: the urge promises relief, and then hands you more of the same. What are you actually needing right now: rest, connection, or a break from something?',
    overwhelm: 'Pushback: not everything on your list is equally urgent, even though it all feels that way. If you could only do one thing today, which one?',
    loneliness: 'Honest question: when did you last reach out first? Loneliness makes us wait to be chosen. You can make the first move.',
    motivation: 'Straight talk: waiting to feel motivated is a trap. Motivation follows action. What is a task so small you could not say no to it?',
    sleep: 'Real talk: no productivity trick will out-work a tired brain. What are you trading your sleep for, and is it worth it?',
    comparison: 'Challenge: you are measuring your inside against their outside. Whose life are you actually trying to live?',
    focus: 'Honest check: is it really focus you lack, or is the task unclear, boring or scary? Distraction is often avoidance in disguise.',
    grief: 'There is nothing to push back on here. Grief is love with nowhere to go. Let yourself feel it, without a deadline.',
    win: 'Push: you are probably already moving on to the next thing. Stay with this win for 20 more seconds. What did you do that made it happen?',
    reflection: 'Challenge: what is the thing you have not said yet? The thing underneath is usually where the real insight is.'
  };
  const LADDER = [
    'What is the story your mind is telling you about this, in one sentence?',
    'What evidence do you have for that story, and what evidence goes against it?',
    'If your best friend were in this exact spot, what would you tell them?',
    'What is one small thing, ten minutes or less, that would make this 5% better?',
    'What would the version of you who has already rewired this do next?',
    'What do you need most right now: to be heard, to fix something, or to rest?'
  ];
  const ACKS = ['Thank you for saying that.', 'I hear you.', 'That makes sense.', 'That is worth noticing.', 'Okay, let\'s stay with that.', 'That is real, and it counts.'];
  const NOUN = { anxious: 'anxiety', scared: 'fear', worried: 'worry', panicked: 'panic', stressed: 'stress', overwhelmed: 'overwhelm', sad: 'sadness', tearful: 'tears', lonely: 'loneliness', hurt: 'hurt', angry: 'anger', frustrated: 'frustration', resentful: 'resentment', envious: 'envy', ashamed: 'shame', guilty: 'guilt', drained: 'exhaustion', numb: 'numbness', bored: 'boredom', stuck: 'confusion', inadequate: 'a sense of not being enough', happy: 'happiness', proud: 'pride', grateful: 'gratitude', excited: 'excitement', calm: 'calm', relieved: 'relief', hopeful: 'hope', connected: 'connection', disgusted: 'disgust' };
  const CHIPS = { why: 'Why does my brain do this?', help: 'What can I do right now?', wrong: 'That\'s not quite it', push: 'Challenge me' };

  /* ---------------- reading the text ---------------- */
  function read(text) {
    const t = clean(text), low = t.toLowerCase();
    const emos = [], regs = {};
    EMO.forEach(([re, label, val, boost]) => { if (hits(re, low).length && !emos.some(e => e.label === label)) emos.push({ label, val, boost }); });
    const who = [...new Set((low.match(new RegExp(WHO.source, 'gi')) || []).map(w => w.toLowerCase()))].slice(0, 3);
    const doms = DOM.filter(([, re]) => hits(re, low).length).map(([d]) => d);
    const body = (low.match(BODY) || [])[0] || null;
    const scored = ND.PATTERNS.filter(p => p.id !== 'reflection').map(p => {
      let s = hits(p.kw, low).length;
      (P_EMO[p.id] || []).forEach(l => { if (emos.some(e => e.label === l)) s += 0.6; });
      return [p, s];
    }).filter(x => x[1] > 0.5).sort((a, b) => b[1] - a[1]);
    const neg = emos.filter(e => e.val < 0).length, pos = emos.filter(e => e.val > 0).length;
    if (pos > neg && !scored.some(([p]) => p.id === 'win')) scored.push([PT.win, pos * 0.6]);
    if (scored.length > 1 && scored[0][0].id === 'win' && neg >= pos) scored.push(scored.shift());
    const intensity = (low.match(INTENS) || []).length + (t.match(/!{2,}/g) || []).length + (t.match(/\b[A-Z]{3,}\b/g) || []).filter(w => !/^(I|OK|AM|PM|USA|UK)$/.test(w)).length;
    const sents = sentences(t);
    const score = s => { const l = s.toLowerCase(); let n = 0; scored.forEach(([p]) => n += hits(p.kw, l).length * 2); emos.forEach(e => EMO.find(x => x[1] === e.label)[0].test(l) && n++); return n; };
    const key = sents.slice().sort((a, b) => score(b) - score(a))[0] || '';
    return { t, low, emos, who, doms, body, scored, intensity, sents, key: score(key) > 0 ? key : '', night: NIGHT.test(low), ahead: AHEAD.test(low), aware: AWARE.test(low) };
  }

  /* ---------------- history insights: the "whoa" moments ---------------- */
  function insights(r, top, ctx) {
    const { S, E } = ctx, out = [], past = E.filter(e => e.a && e.id !== ctx.cur);
    const withP = past.filter(e => e.a.patterns.some(p => p.id === top.id));
    const n = withP.length;
    // goal link
    for (const g of (S.goalList || []).filter(g => !g.done)) {
      const ob = g.plan.obstacles.find(o => o.pattern && o.pattern.toLowerCase() === top.name.toLowerCase());
      if (ob) { out.push([1, `Heads up: this is the "${ob.name.toLowerCase()}" you predicted for your goal "${g.title}". Your plan for exactly this moment: ${ob.ifthen}`]); break; }
    }
    // origin story link
    const root = (S.roots || []).find(x => x.pattern === top.id);
    if (root) out.push([0.9, `You traced this pattern back to a belief: "${root.belief}". Worth asking right now: is this about today, or about then?`]);
    // progress: a long gap since last time
    if (n >= 2) {
      const last = Math.max(...withP.map(e => e.ts)), gap = Math.round((Date.now() - last) / 864e5);
      const span = (last - Math.min(...withP.map(e => e.ts))) / 864e5 / Math.max(1, n - 1);
      if (gap >= 10 && gap > span * 2.5) out.push([0.85, `Your last ${top.name.toLowerCase()} was ${gap} days ago. Before that it showed up about every ${Math.max(1, Math.round(span))} days. That gap is real change, and today does not erase it.`]);
    }
    // combos inside this message
    const ids = r.scored.map(([p]) => p.id);
    for (const [pair, line] of COMBOS) if (pair.every(id => ids.includes(id))) { out.push([0.8, line]); break; }
    // co-occurrence across history
    if (n >= 2) {
      const co = {}; withP.forEach(e => e.a.patterns.forEach(p => { if (p.id !== top.id && PT[p.id]) co[p.id] = (co[p.id] || 0) + 1; }));
      const best = Object.entries(co).sort((a, b) => b[1] - a[1])[0];
      if (best && best[1] >= 2 && best[1] / n >= 0.5) out.push([0.75, `${cap(top.name.toLowerCase())} rarely shows up alone for you: ${PT[best[0]].name.toLowerCase()} came with it ${best[1]} of ${n} times. Work on one and the other usually eases too.`]);
    }
    // people
    for (const w of r.who) {
      const m = past.filter(e => new RegExp('\\b' + w + '\\b', 'i').test(e.text)).length;
      if (m >= 2) { out.push([0.7, `Your ${w} has come up in ${m + 1} of your talks now. That is a thread worth following.`]); break; }
    }
    // timing
    if (n >= 1) {
      const times = [...withP.map(e => partOfDay(e.ts)), partOfDay(Date.now())], c = {}; times.forEach(x => c[x] = (c[x] || 0) + 1);
      const pk = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
      const days = [...withP.map(e => dayName(e.ts)), dayName(Date.now())], d = {}; days.forEach(x => d[x] = (d[x] || 0) + 1);
      const dk = Object.entries(d).sort((a, b) => b[1] - a[1])[0];
      let line = `This is the ${ord(n + 1)} time Neura has seen ${top.name.toLowerCase()} in what you share`;
      if (pk[1] >= 2) line += `, and ${pk[1]} of ${n + 1} were in the ${pk[0]}`;
      if (dk[1] >= 3) line += `. ${dk[0]}s are a hotspot`;
      out.push([pk[1] >= 2 ? 0.66 : 0.5, line + '. Patterns that repeat are predictable, and predictable means you can prepare.']);
    }
    // domain recurrence
    for (const dm of r.doms) {
      const tough = past.filter(e => e.a.mood < 0 && DOM.find(x => x[0] === dm)[1].test(e.text)).length;
      if (tough >= 2) { out.push([0.6, `${cap(dm)} has come up in ${tough + 1} of your tough moments. Your brain may have started to link it with stress.`]); break; }
    }
    // in-the-moment context
    if (r.night && !out.some(x => x[0] >= 0.8)) out.push([0.55, 'It is hitting at night, when a tired prefrontal cortex is worst at checking the alarm. Things genuinely feel bigger after dark.']);
    if (r.ahead && ['anxiety', 'catastrophizing', 'rumination'].includes(top.id)) out.push([0.52, 'This is about something that has not happened yet. Your brain is reacting to a prediction, which means the feeling is real but the event is still open.']);
    return out.sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1]).join(' ') || null;
  }

  function toolStats(S) {
    const st = {}; (S.toolLog || []).forEach(x => { if (x.before == null || x.after == null) return; const o = st[x.id] || (st[x.id] = { n: 0, sum: 0 }); o.n++; o.sum += x.before - x.after; });
    Object.values(st).forEach(o => o.avg = o.sum / o.n); return st;
  }

  function rootsFor(id, S) {
    const L = ND.ROOTS[id]; if (!L) return null;
    const possible = L.themes.filter(t => !(S.rootFits[t[0]] && S.rootFits[t[0]].fit === 'no')).slice(0, 2).map(([theme, how, ask]) => ({ theme, how, ask }));
    return possible.length ? { belief: L.belief, possible } : null;
  }

  function factFor(p, h) {
    const words = [...Object.keys(p.regions).map(k => SH[k]), ...p.name.toLowerCase().split(/\s+/)].filter(w => w.length > 3);
    const sc = ND.FACTS.map((f, i) => [i, words.filter(w => f[0].toLowerCase().includes(w)).length]).sort((a, b) => b[1] - a[1] || ((a[0] + h) % 7) - ((b[0] + h) % 7));
    const f = ND.FACTS[sc[0][1] ? sc[0][0] : h % ND.FACTS.length];
    return f[0] + ' (' + f[1] + ')';
  }

  /* ---------------- the main read ---------------- */
  function analyze(text, ctx) {
    const { S } = ctx, r = read(text), h = hash(r.t);
    const pats = r.scored.length ? r.scored.slice(0, 3).map(x => x[0]) : [PT.reflection];
    const top = pats[0];
    const regs = {};
    pats.forEach((p, k) => { for (const id in p.regions) regs[id] = Math.max(regs[id] || 0, p.regions[id] * (k ? 0.75 : 1)); });
    r.emos.forEach(e => { for (const id in e.boost) regs[id] = Math.max(regs[id] || 0, e.boost[id] * 0.8); });
    if (r.body) regs.insula = Math.max(regs.insula || 0, 0.75);
    if (r.who.length && ['rejection', 'loneliness', 'anger', 'comparison'].includes(top.id)) regs.temporal = Math.max(regs.temporal || 0, 0.55);
    if (r.intensity >= 2) { for (const id of ['amygdala', 'hypothalamus']) if (regs[id]) regs[id] = Math.min(1, regs[id] + 0.1); }
    const regList = Object.entries(regs).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topR = regList[0][0];
    const positive = top.id === 'win';
    const mood = r.emos.length ? Math.max(-2, Math.min(2, Math.round(r.emos.reduce((s, e) => s + e.val, 0) / r.emos.length))) : positive ? 2 : top.id === 'reflection' ? 0 : -1;

    // what I'm hearing
    const feel = r.emos.slice(0, 3).map(e => e.label);
    const where = r.who.length ? `, and your ${r.who[0]} is part of it` : r.doms.length ? `, mostly about ${r.doms[0]}` : '';
    let heard = feel.length ? `It sounds like you're feeling ${list(feel)}${where}.` : r.who.length ? `You're working through something involving your ${r.who[0]}.` : r.doms.length ? `You're working through something about ${r.doms[0]}.` : top.id === 'reflection' ? 'You are thinking out loud and looking at your own mind, which is exactly the point.' : '';
    if (r.key && r.key.length > 12 && r.sents.length > 1) heard += ` The line that stands out: "${cut(trimP(r.key), 130)}."`;
    if (r.body) heard += ` Your body is in on it too (you mentioned your ${r.body.replace(/^(heart|breathing).*/, 'heart and breathing')}).`;

    // headline
    const ctxTxt = r.who.length ? ` around your ${r.who[0]}` : r.doms.length ? ` about ${r.doms[0]}` : '';
    const nn = (S.patternCount[top.id] || 0);
    const headline = top.id === 'reflection' ? 'You are doing something most brains skip: stepping back to look at your own mind.'
      : positive ? pick([`That's a win, and your reward system wants you to notice it.`, `This is a good moment. Let's make sure your brain actually files it.`, `Your striatum is lighting up. Don't rush past this one.`], h)
      : nn >= 2 ? `The ${top.name.toLowerCase()} pattern again${ctxTxt}. That makes it predictable, and predictable means changeable.`
      : pick([`${top.name}${ctxTxt}, with your ${SH[topR]} doing the heavy lifting.`, `What you are describing has a name: ${top.name.toLowerCase()}. Your ${SH[topR]} is running it.`, `Your ${SH[topR]} is working overtime${ctxTxt}. This is the ${top.name.toLowerCase()} pattern, and it can be rewired.`], h);

    // praise
    const st = (() => { let n = 0; const d = new Date(); const k = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); const act = x => (S.days[k(x)] && S.days[k(x)].acts > 0) || S.frozen[k(x)]; if (!act(d)) d.setDate(d.getDate() - 1); while (act(d)) { n++; d.setDate(d.getDate() - 1); } return n; })();
    let praise = r.aware ? 'You are already asking why, which means your prefrontal cortex is back in the driver\'s seat. That is the skill that rewires patterns.'
      : r.t.length > 380 ? 'You did not just vent, you got specific. Specific is exactly what makes a pattern changeable.'
      : feel.length >= 2 && !positive ? 'You named more than one feeling, precisely. Putting feelings into words measurably calms the amygdala (Lieberman et al., 2007).'
      : top.praise;
    if (st >= 3) praise += ` Day ${st} of showing up for yourself.`;

    // mechanism
    let mechanism = top.what;
    if (r.body) mechanism += ' The physical sensations you described are your insula reading the stress response, and that signal loops back to the alarm, which is why calming the body first works so well.';
    else if (r.who.length && ['rejection', 'loneliness'].includes(top.id)) mechanism += ' Social pain runs partly on the same circuits as physical pain (Eisenberger et al., 2003), so this hurting is not an overreaction.';
    else if (r.night && !positive) mechanism += ' At night, a tired prefrontal cortex is worse at checking the alarm, so the same thought feels heavier than it would at noon.';

    // shifts, re-ranked by what works for this person and time of day
    const ts = toolStats(S), night = partOfDay(Date.now()) === 'night';
    let tools = [...top.tools];
    if (pats[1]) pats[1].tools.forEach(id => { if (!tools.includes(id)) tools.push(id); });
    tools = tools.filter(id => TL[id]).sort((a, b) => ((ts[b] && ts[b].avg) || 0) - ((ts[a] && ts[a].avg) || 0) || (night ? (['walk', 'cold'].includes(a) ? 1 : 0) - (['walk', 'cold'].includes(b) ? 1 : 0) : 0)).slice(0, 3);
    if (r.body && !tools.includes('sigh') && !positive) tools = ['sigh', ...tools].slice(0, 3);
    const shifts = tools.map(id => ({ tool: id, title: TL[id].name, why: ts[id] && ts[id].avg >= 1 ? `It has lowered your intensity by ${ts[id].avg.toFixed(1)} points on average. ${firstSent(TL[id].why)}` : firstSent(TL[id].why) }));

    // distortions
    const used = new Set();
    const dists = ND.DISTORTIONS.map(d => { const m = r.sents.filter(x => hits(d.kw, x.toLowerCase()).length); const s = m.find(x => !used.has(x)); if (!s) return null; used.add(s); return { name: d.name, quote: cut(s, 140), fix: d.fix }; }).filter(Boolean).slice(0, 3);

    const quoteFor = re => { const s = r.sents.find(x => hits(re, x.toLowerCase()).length); return s ? cut(s, 140) : ''; };
    return {
      headline, heard, praise, feelings: feel,
      patterns: pats.map((p, k) => ({ id: p.id, name: p.name, confidence: k ? 0.55 : 0.75, evidence: p.id === 'reflection' ? '' : quoteFor(p.kw) })),
      distortions: dists,
      regions: regList.map(([id, l]) => ({ id, level: Math.max(0.3, Math.min(1, l)), role: ROLE[id][positive ? 1 : 0] })),
      chemistry: top.chem.map(([name, d]) => ({ name, direction: d, note: '' })),
      mechanism, connection: insights(r, top, ctx), roots: positive || top.id === 'reflection' ? null : rootsFor(top.id, S),
      reframe: { old: quoteFor(top.kw) || (positive ? '' : r.key || r.sents[0] || ''), new: top.reframe },
      shifts, question: top.question, eyeOpener: factFor(top, h),
      mood, risk: ND.CRISIS.test(r.t) ? 'crisis' : 'none',
      alts: r.scored.slice(1, 4).map(([p]) => p.id), ctx: { who: r.who, doms: r.doms, night: r.night }
    };
  }

  /* ---------------- conversation ---------------- */
  function reply(e, text, ctx) {
    const a = e.a, low = clean(text).toLowerCase(), h = hash(low + e.chat.length);
    const top = PT[a.patterns[0].id] || PT.reflection;
    const turns = e.chat.filter(m => m.role === 'assistant').length;
    const step = e.step || 0;
    const chips = used => Object.entries(CHIPS).filter(([k]) => k !== used).map(([, v]) => v).slice(0, 3);
    if (ND.CRISIS.test(low)) return { text: 'Thank you for telling me. What you are feeling right now matters more than anything else here. Please reach a real person now: call or text 988 (US and Canada), 116 123 (UK and Ireland), 14416 (India), or find your local line at findahelpline.com. If you are in danger, call your emergency number. Is there someone you trust you could message right now?', crisis: true, chips: [] };
    if (/^\s*(thanks|thank you|thx|ty|cheers|appreciate (it|this))\b/.test(low) || /\b(bye|good ?night|that'?s all)\b/.test(low)) {
      const t = a.shifts[0];
      return { text: `Anytime. You showed up for yourself today, and that counts more than it feels like.${t ? ` If you want to lock it in, "${t.title}" takes ${TL[t.tool] ? TL[t.tool].time : 'a minute'}.` : ''}`, chips: [], tools: t ? [t.tool] : [] };
    }
    if (low.includes(CHIPS.why.toLowerCase()) || /\bwhy\b|how come|what causes|what'?s going on in my (brain|head)|explain/.test(low)) {
      const r1 = a.regions[0] && RG[a.regions[0].id], r2 = a.regions[1] && RG[a.regions[1].id];
      const belief = a.roots && a.roots.belief;
      return { text: `Here is the deeper why. ${r1 ? `Your ${SH[a.regions[0].id]} (${r1.nick.toLowerCase()}) ${firstSent(r1.does).replace(/^./, c => c.toLowerCase())}` : ''} ${r2 ? `It is working with your ${SH[a.regions[1].id]}, which ${firstSent(r2.does).replace(/^./, c => c.toLowerCase())}` : ''} ${belief ? `Underneath, this pattern often runs on a belief like "${trimP(belief)}". Brains learn beliefs like that early, then keep predicting with them.` : 'Brains repeat what they have practised, even when it no longer helps. That is the bad news and the good news: practice rewires it.'}\n\n${pick(LADDER, h, turns)}`.replace(/\s{2,}/g, ' ').replace(' \n', '\n'), chips: chips('why') };
    }
    if (low.includes(CHIPS.help.toLowerCase()) || /\b(what (should|can|do) i do|how (do|can) i (stop|fix|change|deal|handle|get|beat|calm)|help me|what now|any (advice|tips)|what helps)\b/.test(low)) {
      const ts = a.shifts.filter(s => TL[s.tool]);
      return { text: `Three moves, smallest first:\n${ts.map((s, i) => `${i + 1}. ${s.title} (${TL[s.tool].time}): ${s.why}`).join('\n')}\n\nPick the one that feels doable, not the one that feels impressive. Done beats perfect.`, chips: chips('help'), tools: ts.map(s => s.tool) };
    }
    const alt = ND.PATTERNS.find(p => low.trim() === p.name.toLowerCase());
    if (alt) {
      e.alt = alt.id;
      return { text: `Got it: ${alt.name.toLowerCase()}. ${alt.what}\n\n${alt.question}`, chips: chips(), tools: alt.tools.slice(0, 2) };
    }
    if (low.includes(CHIPS.wrong.toLowerCase()) || /\b(not really|nope|that'?s not it|not it|wrong|doesn'?t fit|not quite|nah|not exactly)\b/.test(low)) {
      const opts = [...(a.alts || []), 'rumination', 'anxiety', 'overwhelm', 'lowmood', 'selfcriticism'].filter((id, i, arr) => PT[id] && id !== top.id && arr.indexOf(id) === i).slice(0, 4);
      return { text: 'Thanks for correcting me. Only you know what it is really like inside your head. Which of these feels closer? Or tell me in your own words.', chips: opts.map(id => PT[id].name) };
    }
    if (low.includes(CHIPS.push.toLowerCase()) || /\b(challenge me|push back|be honest|call me out|tough love|be blunt|fooling myself|making excuses)\b/.test(low)) {
      const pid = e.alt || top.id;
      return { text: (CHALLENGE[pid] || CHALLENGE.reflection) + (ctx.S.style === 'direct' ? '' : '\n\nI say that because I think you can handle the truth, and because you deserve better than the loop.'), chips: chips('push') };
    }
    const words = low.split(/\s+/).filter(Boolean).length;
    if (words <= 4 && /^(yes|yeah|yep|yup|kind of|kinda|maybe|i think so|probably|true|exactly|right)\b/.test(low)) { e.step = step + 1; return { text: `${pick(ACKS, h)} Let's go one layer deeper. ${LADDER[(step + 1) % LADDER.length]}`, chips: chips() }; }
    if (words <= 4 && /^(no|not sure|idk|i don'?t know|dunno|no idea)\b/.test(low)) { e.step = step + 1; return { text: `That is okay. Not knowing is a normal place to start. Try this one instead: ${LADDER[(step + 2) % LADDER.length]}`, chips: chips() }; }
    // something new and substantive: read it and reflect
    const r = read(text), np = r.scored[0] && r.scored[0][0];
    const feel = r.emos.slice(0, 2).map(x => x.label);
    let out = r.key && r.key.length > 10 ? `${pick(ACKS, h)} "${cut(trimP(r.key), 110)}." ` : `${pick(ACKS, h)} `;
    if (feel.length) out += `I am hearing ${list(feel.map(f => NOUN[f] || f))} in that. `;
    if (np && np.id !== top.id && np.id !== 'win') out += `That sounds like ${np.name.toLowerCase()} joining in. ${firstSent(np.what)} `;
    else if (np && np.id === 'win') out += 'And there is something good in there too. Notice it. ';
    else if (r.who.length) out += `Your ${r.who[0]} seems to matter a lot here. `;
    if (/\b(because|since|so that|that'?s why)\b/.test(r.low)) out += 'You are connecting causes, which is exactly how patterns lose their grip. ';
    e.step = step + 1;
    out += '\n\n' + LADDER[(step + 1) % LADDER.length];
    return { text: out.replace(/\s+\n/g, '\n'), chips: chips(), tools: np && np.id !== top.id ? np.tools.slice(0, 1) : [] };
  }

  /* ---------------- thought record helper ---------------- */
  function balance({ th, ag, fo }) {
    const r = read(th || ''), p = r.scored[0] && r.scored[0][0];
    const t = trimP(th || '').replace(/^i /i, 'I ');
    const against = trimP(ag || '');
    return `Even though part of me thinks "${cut(t, 90)}", ${against ? against.charAt(0).toLowerCase() + against.slice(1) : 'that is a prediction, not a fact'}. ${p && p.id !== 'win' ? p.reframe : 'I can hold this thought lightly and still take the next step.'}`;
  }

  /* ---------------- goal intelligence ---------------- */
  const GOAL_KINDS = [
    ['fitness', /\b(run|running|jog|gym|workout|work out|exercise|lift|swim|walk|steps|fit|fitness|marathon|5k|10k|yoga|weight|kg|lbs|pounds)\b/i,
      ['Tired after work or study', 'Evenings, especially after long days', 'A tired prefrontal cortex overestimates effort and underestimates the reward of moving.', 'If I feel too tired, then I will do just the first 5 minutes, and decide after that.', 'Do the 5-minute version and count it as a win.'],
      'Lay out your clothes or shoes for your first session tonight, where you will trip over them.', ['A smoothie or favourite snack', 'A new playlist', 'A long hot shower or bath']],
    ['learning', /\b(read|book|books|learn|study|course|exam|language|practice|skill|chapter|pages)\b/i,
      ['Phone pulling attention mid-session', 'The first 10 minutes of every session', 'Every notification is a small dopamine promise, and the reward engine votes for it over slow learning.', 'If I sit down to study, then my phone goes in another room first.', 'Reset with a 25-minute timer and start again.'],
      'Pick the exact time and place for your first session and put it in your calendar now.', ['An episode of something you love', 'A coffee at a favourite place', 'Something small you have wanted']],
    ['making', /\b(finish|build|launch|write|ship|project|app|website|novel|draft|portfolio|business|create|record|design)\b/i,
      ['Polishing instead of finishing', 'When the work is almost ready to show', 'Your error detector treats rough work as a threat, so you keep tweaking instead of shipping.', 'If I have worked on one part for 30 minutes, then I move on, even if it is not perfect.', 'Ship a rough version to one person you trust.'],
      'Write down the smallest version of "done" you would be proud of, in one sentence.', ['A night off, guilt-free', 'Something for your workspace', 'A celebration meal']],
    ['money', /\b(save|saving|savings|money|budget|debt|invest|spend|spending|\$|₹|£|€)\b/i,
      ['Impulse spending on tired or bored days', 'Payday and late evenings online', 'Buying something gives a quick dopamine hit, and the future you who wants savings feels like a stranger.', 'If I want to buy something not on my list, then I wait 48 hours first.', 'Move the same amount into savings and keep going.'],
      'Set up one automatic transfer to savings, even a tiny one, today.', ['A free treat you enjoy', 'A small planned splurge', 'Telling someone about your progress']],
    ['quitting', /\b(no |stop|quit|less|cut down|reduce|avoid|without|limit)\b/i,
      ['The trigger moment', 'When you are bored, stressed or tired, in your usual spot', 'The habit loop fires automatically: cue, routine, reward. Willpower alone is slow compared to a cue.', 'If I feel the urge, then I will ride it for 3 minutes before deciding.', 'Note what triggered it and change one thing about that cue.'],
      'Make the habit harder: move it out of reach or out of sight right now.', ['Something with the time or money you saved', 'A small ritual to mark each week', 'A treat that is the opposite of the habit']],
    ['social', /\b(friend|friends|people|social|date|dating|call|family|network|relationship|meet)\b/i,
      ['Overthinking before reaching out', 'Right before sending a message or making plans', 'Social threat circuits overestimate how harshly people will react.', 'If I hesitate to reach out, then I send the message within 2 minutes anyway.', 'Send a low-stakes message instead.'],
      'Send one message to someone today. It can be one line.', ['Time doing something you love with someone', 'A small treat after a brave message', 'A quiet evening to recharge']]
  ];
  function goalKind(t) { const k = GOAL_KINDS.find(([, re]) => re.test(t)); return k || null; }
  function milestonesFor(t, hz) {
    const habit = /\b(every|daily|each day|per day|a day|weekday|weekdays|no .+ for \d+ days|streak)\b/i.test(t);
    const daysN = (t.match(/for (\d+) days/i) || [])[1];
    if (habit) {
      const total = +daysN || { week: 7, month: 30, year: 100 }[hz];
      const marks = [...new Set([3, 7, 14, 21, 30, 60, 100].filter(x => x < total).slice(-3).concat(total))];
      return marks.map((d, i) => i === marks.length - 1 ? `Finish: ${t}` : d === 3 ? 'First 3 days done' : d === 7 ? 'One full week' : `${d} days in`);
    }
    const m = t.match(/(\d+(?:\.\d+)?)\s*(k\b|km|kg|lbs?|books?|pages?|chapters?|hours?|words?|videos?|songs?|sessions?|lessons?|projects?|clients?|%|\$)?/i);
    const verb = (t.match(/^\s*(\w+)/) || [])[1] || '';
    if (m && +m[1] > 1 && m[2]) {
      const N = +m[1], unit = m[2], steps = hz === 'week' ? [0.5, 1] : hz === 'month' ? [0.25, 0.5, 0.75, 1] : [0.25, 0.5, 0.75, 1];
      const fmt = x => { const v = N * x; const r = N >= 20 ? Math.round(v) : Math.round(v * 2) / 2; return unit === '$' ? '$' + r : r + (/^k$/i.test(unit) ? 'K' : ' ' + unit.replace(/s$/, '') + (r === 1 ? '' : 's')); };
      return ['Set up: decide exactly when and where', ...steps.map((x, i) => i === steps.length - 1 ? `Finish: ${t}` : `${cap(verb.toLowerCase())} ${fmt(x)}`)];
    }
    return { week: ['Set up: decide exactly when and where', 'First session done', 'Finish: ' + t], month: ['Set up: decide exactly when and where', 'First week done', 'Halfway there', 'Finish: ' + t], year: ['Set up and first month done', 'A quarter of the way: the habit is forming', 'Halfway there', 'The home stretch', 'Finish: ' + t] }[hz];
  }

  function coach(g, ctx) {
    const { E } = ctx, now = Date.now();
    const ms = g.milestones, done = ms.filter(m => m.done).length, real = ms.filter(m => m.id !== 'm0'), p = real.length ? real.filter(m => m.done).length / real.length : 0;
    const qt = s => /"/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : `"${s.toLowerCase()}"`;
    const start = g.created, end = new Date(g.due + 'T23:59:59').getTime(), f = Math.max(0, Math.min(1, (now - start) / Math.max(1, end - start)));
    const chk = g.checkins.slice(-6), good = chk.filter(c => c.s === 'crushed' || c.s === 'steady').length;
    const parts = [];
    if (done > 1) parts.push(`You have ticked off ${done - 1} real milestone${done - 1 > 1 ? 's' : ''} so far.`);
    else if (good) parts.push(`You have checked in ${chk.length} time${chk.length > 1 ? 's' : ''}, and ${good} of those went well. That consistency is what wires a habit in.`);
    else parts.push('You set this up with a real plan, which already puts you ahead of most goal-setters.');
    if (f >= 0.1 && p > 0 && p >= f + 0.1) parts.push('You are ahead of schedule. Brains speed up as the finish line gets closer, so use that pull.');
    else if (f >= 0.1 && p < f - 0.15) parts.push(`You are a little behind the clock (${Math.round(f * 100)}% of the time gone, ${Math.round(p * 100)}% done). That is normal in the messy middle, and very fixable.`);
    // predicted slip
    const ob = g.plan.obstacles.slice().sort((a, b) => (b.hits || 0) - (a.hits || 0))[0];
    const slips = g.slips || [];
    let when = '';
    if (slips.length >= 2) {
      const d = {}; slips.forEach(s => { const k = dayName(s.ts); d[k] = (d[k] || 0) + 1; }); const top = Object.entries(d).sort((a, b) => b[1] - a[1])[0];
      const t = {}; slips.forEach(s => { const k = partOfDay(s.ts); t[k] = (t[k] || 0) + 1; }); const tt = Object.entries(t).sort((a, b) => b[1] - a[1])[0];
      when = top[1] >= 2 ? `${top[0]}s` : tt[1] >= 2 ? `the ${tt[0]}` : '';
    }
    const recent = E.filter(e => e.a && now - e.ts < 7 * 864e5).flatMap(e => e.a.patterns.map(x => x.name.toLowerCase()));
    const hot = g.plan.obstacles.find(o => o.pattern && recent.includes(o.pattern.toLowerCase()));
    if (hot) parts.push(`Prediction: ${qt(hot.name)} is your most likely slip this week, because ${hot.pattern.toLowerCase()} showed up in what you shared recently.`);
    else if (ob) parts.push(`Prediction: watch for ${qt(ob.name)}${when ? `, especially on ${when}` : ''}${ob.hits ? ` (it has shown up ${ob.hits} time${ob.hits > 1 ? 's' : ''})` : ''}.`);
    // one adjustment
    if (when) parts.push(`Adjustment: move your hardest session away from ${when}, or set your if-then plan to fire right before it.`);
    else if (p < f - 0.15) { const nx = ms.find(m => !m.done); parts.push(`Adjustment: shrink "${nx ? nx.t : 'the next step'}" until it takes under 10 minutes, then do it today.`); }
    else { const c = g.plan.chemistry[(new Date().getDate()) % g.plan.chemistry.length]; parts.push(`Adjustment for this week: ${c.chem.toLowerCase()} lever, ${c.lever.toLowerCase()}. ${c.how}`); }
    parts.push(pick(['Proud of you for still being in this.', 'You are doing the unglamorous part, and that is the part that counts.', 'Keep going. Future you is already grateful.'], hash(g.id + new Date().toDateString())));
    return parts.join(' ');
  }

  /* ---------------- deep read across everything ---------------- */
  function deep(ctx) {
    const { S, E } = ctx, dec = E.filter(e => e.a); if (dec.length < 3) return null;
    const pc = {}; dec.forEach(e => e.a.patterns.forEach(p => { if (PT[p.id] && p.id !== 'win' && p.id !== 'reflection') pc[p.id] = (pc[p.id] || 0) + 1; }));
    const tops = Object.entries(pc).sort((a, b) => b[1] - a[1]).slice(0, 3);
    if (!tops.length) return null;
    const ts = toolStats(S);
    const loops = tops.map(([id, n]) => {
      const es = dec.filter(e => e.a.patterns.some(p => p.id === id));
      const t = {}; es.forEach(e => { const k = partOfDay(e.ts); t[k] = (t[k] || 0) + 1; }); const tk = Object.entries(t).sort((a, b) => b[1] - a[1])[0];
      const dm = {}; es.forEach(e => DOM.forEach(([d, re]) => { if (re.test(e.text)) dm[d] = (dm[d] || 0) + 1; })); const dk = Object.entries(dm).sort((a, b) => b[1] - a[1])[0];
      const p = PT[id], best = p.tools.filter(x => ts[x] && ts[x].avg > 0).sort((a, b) => ts[b].avg - ts[a].avg)[0] || p.tools[0];
      return { name: `${p.name} (${n}x)`, trigger: [tk && tk[1] >= 2 ? `Mostly in the ${tk[0]}` : '', dk && dk[1] >= 2 ? `often about ${dk[0]}` : ''].filter(Boolean).join(', ') || 'No clear trigger yet; keep sharing and it will appear', brain: firstSent(p.what), breaker: `${TL[best].name}: ${firstSent(TL[best].why)}` };
    });
    const strengths = [];
    if (S.best >= 3) strengths.push(`Consistency (best streak: ${S.best} days)`);
    if ((S.toolLog || []).length >= 3) strengths.push('You act, not just think');
    if (Object.keys(S.labels || {}).length >= 3) strengths.push('Precise with feelings');
    if (dec.some(e => AWARE.test(e.text))) strengths.push('Self-aware: you look for the why');
    if ((S.patternCount.win || 0) >= 1) strengths.push('You notice your wins');
    if ((S.goalList || []).length) strengths.push('You set direction for yourself');
    if (strengths.length < 3) strengths.push('Honest with yourself', 'You keep showing up');
    const wins = S.patternCount.win || 0, moodAvg = dec.reduce((s, e) => s + e.a.mood, 0) / dec.length;
    const blindspot = wins === 0 ? 'You almost never bring wins here. Your brain has a built-in negativity bias, so good moments slip by unless you deliberately stop and savor them.'
      : moodAvg < -0.8 ? 'Most of what you share is heavy. That is okay, it is what this space is for, but notice that your mood check-ins may be better than your memory of the week suggests.'
      : 'Your patterns cluster around a few themes. Working on the top one usually loosens the others too.';
    const p0 = PT[tops[0][0]];
    return {
      title: `${p0.name} is your main loop, and it is more predictable than it feels.`,
      summary: `Across ${dec.length} talks, ${tops.map(([id, n]) => `${PT[id].name.toLowerCase()} (${n})`).join(', ')} came up most. ${loops[0].trigger !== 'No clear trigger yet; keep sharing and it will appear' ? loops[0].trigger + '. ' : ''}That is the loop to rewire first.`,
      loops, strengths: strengths.slice(0, 4), blindspot,
      experiment: { title: `Rewire ${p0.name.toLowerCase()} in 7 days`, days: [
        `Notice it: each time ${p0.name.toLowerCase()} shows up, just say "there it is" and note the time.`,
        `Try ${TL[p0.tools[0]].name} the moment you notice it.`,
        `Write one if-then plan for your hottest trigger time.`,
        `Ask yourself the question: ${p0.question}`,
        `Try ${TL[p0.tools[1] || p0.tools[0]].name}, and rate before and after.`,
        'Do one small thing your pattern usually stops you from doing.',
        'Look back: what changed, even 5%? Savor it for 20 seconds.'] }
    };
  }

  return { analyze, reply, balance, coach, deep, read, goalKind, milestonesFor, GOAL_KINDS, CHIPS, toolStats };
})();
