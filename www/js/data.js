/* Neura content library: regions, patterns, tools, lessons, facts. */
window.ND = (() => {

const REGIONS = [
  { id:'pfc', name:'Prefrontal cortex', nick:'The CEO', kind:'surface', pos:[0.45,0.36,0.74],
    does:'Plans, decides, holds things in mind and puts the brakes on impulses. It is the last region to mature (mid-20s) and the first to go offline under heavy stress.',
    daily:'Choosing the salad, finishing the essay, pausing before you reply angrily.',
    work:'Sleep, short focus sprints, and naming emotions all give it more grip. Stress hormones weaken it, so calm the body first, then think.' },
  { id:'ofc', name:'Orbitofrontal & ventromedial PFC', nick:'The value judge', kind:'surface', pos:[0.24,-0.18,0.86],
    does:'Weighs what things are worth to you, links feelings to decisions, and helps switch off fear when a threat has passed. Part of the default mode network.',
    daily:'Gut feelings about a choice, deciding something is no longer scary, thinking about who you are.',
    work:'Reappraisal (seeing a situation differently) runs through here and calms the amygdala.' },
  { id:'motor', name:'Motor cortex', nick:'The mover', kind:'surface', pos:[0.5,0.56,0.04],
    does:'Sends the signals that move your body. Movement itself feeds back into mood and focus.',
    daily:'Pacing when anxious, fidgeting, going for a walk to clear your head.',
    work:'Use it on purpose: a brisk 10-minute walk changes your state faster than arguing with a thought.' },
  { id:'parietal', name:'Parietal cortex', nick:'The navigator', kind:'surface', pos:[0.45,0.46,-0.5],
    does:'Builds your sense of space, body position and where attention is pointed.',
    daily:'Finding your keys, sensing where your body is, shifting attention.',
    work:'Grounding exercises that make you notice the room pull attention out of looping thought.' },
  { id:'temporal', name:'Temporal cortex', nick:'The interpreter', kind:'surface', pos:[0.76,-0.24,0.2],
    does:'Handles sound, language, faces and meaning. With the temporoparietal junction it helps you guess what others think.',
    daily:'Understanding a voice tone, recognising a face, replaying what someone said.',
    work:'When you catch yourself mind-reading, this social-guessing system is filling gaps with predictions, not facts.' },
  { id:'visual', name:'Visual cortex', nick:'The screen', kind:'surface', pos:[0.28,0.12,-0.96],
    does:'Turns light into images. It also lights up when you vividly imagine things, which is why worst-case images feel so real.',
    daily:'Seeing, daydreaming in pictures, picturing a disaster.',
    work:'Imagery cuts both ways: rehearse the good version as vividly as you rehearse the bad one.' },
  { id:'amygdala', name:'Amygdala', nick:'The smoke alarm', kind:'deep', pos:[0.3,-0.27,0.32], r:0.065,
    does:'Scans for threat and emotional importance in a fraction of a second, before you are consciously aware. Triggers the stress response.',
    daily:'The jolt when your phone buzzes with a message from your boss, the sting of criticism, sudden panic.',
    work:'Naming the feeling ("I feel anxious") measurably turns its activity down. So do slow exhales, sleep, and reappraisal.' },
  { id:'hippocampus', name:'Hippocampus', nick:'The librarian', kind:'deep', pos:[0.35,-0.2,0.04], r:0.055, stretch:[1,1,2.4],
    does:'Files new memories and puts them in context: where, when, and whether it is actually safe now. Chronic stress can shrink it; exercise helps it grow.',
    daily:'Remembering where you parked, recalling an embarrassing moment, knowing this place is safe.',
    work:'Exercise, sleep and learning new things support it. Recalling a memory makes it editable again, which is why reframing old stories works.' },
  { id:'acc', name:'Anterior cingulate cortex', nick:'The error detector', kind:'deep', pos:[0.06,0.24,0.42], r:0.055, stretch:[0.6,1,2.2],
    does:'Notices conflict, mistakes and social pain. Rejection and physical pain overlap partly here. It also weighs whether effort is worth it.',
    daily:'That "something is off" feeling, the sting of being left out, cringing at a mistake.',
    work:'Self-compassion and perspective-taking soften its alarm without making you careless.' },
  { id:'insula', name:'Insula', nick:'The body reader', kind:'deep', pos:[0.54,0.0,0.24], r:0.07, stretch:[0.45,1.4,1.6],
    does:'Reads signals from inside your body (heartbeat, gut, breath) and turns them into felt emotions. Big player in anxiety, disgust, cravings and empathy.',
    daily:'Butterflies, a tight chest, gut feelings, craving a cigarette or sugar.',
    work:'Body awareness practice helps you read signals early, before they snowball. Slow breathing changes the signals it is getting.' },
  { id:'striatum', name:'Striatum & nucleus accumbens', nick:'The reward engine', kind:'deep', pos:[0.17,-0.04,0.38], r:0.075,
    does:'Drives wanting and motivation via dopamine, and stores habits. The nucleus accumbens says "go get it"; the dorsal striatum runs autopilot routines.',
    daily:'Reaching for your phone, the pull of a snack, the satisfaction of ticking a box, a habit you do without thinking.',
    work:'Make good habits easy and rewarding, add friction to bad ones. Tiny wins feed it real dopamine.' },
  { id:'hypothalamus', name:'Hypothalamus', nick:'The thermostat', kind:'deep', pos:[0,-0.3,0.28], r:0.05,
    does:'Runs the body: hunger, sleep, temperature, hormones. Kicks off the HPA stress axis that ends in cortisol.',
    daily:'Hanger, the 3pm slump, stress that sits in your body for hours.',
    work:'Regular sleep, food and daylight keep it steady. A stressed body makes thoughts feel more dangerous.' },
  { id:'thalamus', name:'Thalamus', nick:'The switchboard', kind:'deep', pos:[0.08,0.02,0.0], r:0.08,
    does:'Relays almost all sensory input to the cortex and helps gate what gets your attention and what gets filtered out.',
    daily:'Tuning out background noise, snapping alert when someone says your name.',
    work:'Reducing input (one tab, phone away) gives it less to route and you more focus.' },
  { id:'pcc', name:'Posterior cingulate & precuneus', nick:'The storyteller', kind:'deep', pos:[0.06,0.3,-0.46], r:0.07, stretch:[0.6,1,1.5],
    does:'A hub of the default mode network: active when your mind wanders to yourself, the past and the future. Overactive in rumination.',
    daily:'Replaying a conversation in the shower, imagining future scenarios, getting lost in your head.',
    work:'Focused tasks, nature walks and writing worries down quiet this network. Mindfulness trains you to notice when it takes over.' },
  { id:'brainstem', name:'Brainstem & midbrain', nick:'The power plant', kind:'stem', pos:[0,-0.62,-0.12],
    does:'Keeps you alive (breathing, heart rate) and houses the VTA (dopamine source) and locus coeruleus (adrenaline-like alertness).',
    daily:'Heart pounding, sudden alertness, the energy of anticipation.',
    work:'Breathing is the one automatic function you can also control directly, a back door into this whole system.' },
  { id:'cerebellum', name:'Cerebellum', nick:'The fine-tuner', kind:'cerebellum', pos:[0,-0.43,-0.66],
    does:'Coordinates movement and timing, and helps with smooth thinking and emotional regulation too. Holds most of your neurons.',
    daily:'Riding a bike without thinking, typing fast, smooth speech.',
    work:'Learning physical skills and rhythm (dance, sport, instruments) keeps it busy and sharp.' }
];

const PATTERNS = [
  { id:'catastrophizing', name:'Catastrophizing', kw:/what if|worst|disaster|ruin|never recover|end of the world|terrible|everything will|going to fail|gonna fail|screwed|doomed/i,
    regions:{amygdala:.95,acc:.7,visual:.5,hypothalamus:.6,pfc:.3}, chem:[['Cortisol','up'],['Norepinephrine','up']],
    what:'Your brain is running a threat simulation. The amygdala treats an imagined worst case like a real one, the visual cortex makes it vivid, and stress hormones make it feel urgent. Meanwhile the prefrontal cortex, the part that checks probabilities, gets quieter under stress.',
    reframe:'This feels huge right now. The worst case is possible, but the most likely case is more boring, and I have handled hard things before.',
    question:'If a friend described this exact situation, what would you honestly predict happens?', tools:['sigh','reframe','ground'],
    praise:'You caught a threat simulation while it was running. Most people never notice they are watching a movie their brain made up.' },
  { id:'rumination', name:'Rumination loop', kw:/can'?t stop thinking|keep thinking|over and over|replay|overthink|over-think|stuck in my head|keeps coming back|obsess/i,
    regions:{pcc:.9,ofc:.8,acc:.6,hippocampus:.55,amygdala:.4}, chem:[['Cortisol','up'],['Serotonin','down']],
    what:'This is the default mode network on repeat. The storyteller (posterior cingulate) and self-referential frontal regions keep replaying the same scene, hoping to solve it. It feels like problem-solving but it is mostly re-living, and each replay strengthens the loop.',
    reframe:'Thinking about this more will not give me new information. I can park it and come back at a set time.',
    question:'Is there one concrete action this thought is asking for? If not, what would it take to let it rest for today?', tools:['ground','dump','walk'],
    praise:'Naming a loop is how you start stepping out of it. That is metacognition, a skill your prefrontal cortex gets better at every time you use it.' },
  { id:'anxiety', name:'Threat response', kw:/anxious|anxiety|nervous|panic|scared|afraid|fear|worried|worry|heart (is )?racing|on edge|tense|dread/i,
    regions:{amygdala:.95,insula:.8,hypothalamus:.75,brainstem:.7,pfc:.25}, chem:[['Adrenaline','up'],['Cortisol','up'],['GABA','down']],
    what:'Your smoke alarm (amygdala) fired and the body followed: the hypothalamus and brainstem push adrenaline and cortisol, heart rate rises, and the insula reads all of that as "something is wrong", which loops back to the amygdala. The feeling is real; the danger usually is not as big.',
    reframe:'My body is revving up. That is energy, not proof of danger. I can work with it.',
    question:'What is your body doing right now (chest, stomach, hands), and what is the very next small thing you need to do?', tools:['sigh','excited','ground'],
    praise:'You put words to anxiety instead of just drowning in it. Labeling a feeling like that measurably calms the amygdala.' },
  { id:'procrastination', name:'Procrastination', kw:/procrastinat|putting (it )?off|put off|can'?t (get )?start|keep delaying|avoid(ing)? (it|work|the)|lazy|later|deadline|haven'?t started/i,
    regions:{amygdala:.6,striatum:.8,pfc:.35,acc:.55}, chem:[['Dopamine','down'],['Cortisol','up']],
    what:'Procrastination is mood repair, not laziness. The task feels unpleasant (boring, scary, unclear), so the brain goes for something that gives instant relief and a little dopamine. The future reward is too far away for the reward engine to care about.',
    reframe:'I do not need to feel like it to start. I only need two minutes of the smallest possible step.',
    question:'What exactly feels unpleasant about this task: boring, confusing, or scary? And what is the tiniest first step?', tools:['start2','ifthen','reframe'],
    praise:'Being honest about avoiding something takes guts. You just turned a vague "ugh" into something you can work with.' },
  { id:'selfcriticism', name:'Inner critic', kw:/i'?m (so )?(stupid|useless|worthless|pathetic|a failure|an idiot|dumb|a loser|ugly)|hate myself|not good enough|i suck|what'?s wrong with me|disgusted with myself/i,
    regions:{acc:.85,pfc:.6,amygdala:.7,insula:.45}, chem:[['Cortisol','up'],['Oxytocin','down']],
    what:'Self-attack switches on the same threat system you use for outside dangers, except now you are both the attacker and the target. Brain scans show self-criticism engages error and conflict regions, while self-reassurance recruits areas linked to warmth and care.',
    reframe:'I made a mistake, I am not a mistake. I can be honest about what went wrong and still be on my own side.',
    question:'What would you say to your best friend if they said this about themselves?', tools:['compassion','distance','label'],
    praise:'It takes real courage to write down the cruel stuff your inner voice says. Getting it out of your head is step one of turning it down.' },
  { id:'imposter', name:'Imposter feeling', kw:/fraud|fake|imposter|impostor|don'?t deserve|they'?ll find out|just lucky|not qualified|don'?t belong/i,
    regions:{ofc:.7,amygdala:.7,acc:.75,temporal:.45}, chem:[['Cortisol','up'],['Dopamine','down']],
    what:'Your self-evaluation network is comparing your messy inside to everyone else\'s polished outside. The error detector flags every gap, and social-threat circuits imagine being exposed. Ironically, it is most common in people who are actually growing.',
    reframe:'Feeling out of my depth means I am in a place where I am growing. I was chosen for a reason.',
    question:'What evidence would a neutral observer use to say you belong where you are?', tools:['reframe','distance','savor'],
    praise:'Saying this out loud breaks the secret that keeps imposter feelings alive. Most people around you feel it too, they just do not say it.' },
  { id:'perfectionism', name:'Perfectionism', kw:/perfect|flawless|not good enough|mistake|has to be right|can'?t mess up|high standards|redo|rewrite/i,
    regions:{acc:.85,ofc:.6,amygdala:.55,pfc:.5}, chem:[['Cortisol','up'],['Dopamine','down']],
    what:'Your error detector (ACC) has its sensitivity turned all the way up, treating small flaws as threats. The reward system then gets little satisfaction even from good work, because "good" never clears the bar.',
    reframe:'Done and good beats perfect and never. I can aim for 85% and see what actually happens.',
    question:'What would "good enough" look like here, and what is the real cost if it is not perfect?', tools:['start2','compassion','reframe'],
    praise:'You care a lot about doing things well. That is a strength; you are now learning to aim it instead of letting it aim you.' },
  { id:'rejection', name:'Fear of rejection', kw:/what (they|people|he|she) (think|thinks)|disappoint|say no|approval|judg(e|ed|ing)|they hate me|ignored|left out|rejected|left on read/i,
    regions:{acc:.85,amygdala:.75,temporal:.6,insula:.5}, chem:[['Cortisol','up'],['Oxytocin','down']],
    what:'Social pain partly overlaps with physical pain circuitry. For our ancestors being excluded was dangerous, so the brain treats a cold reply like a real threat. Your mentalizing network then fills in what others think, usually more harshly than they actually do.',
    reframe:'People are thinking about me far less than it feels like. A tense moment is not a verdict on me.',
    question:'What do you actually know they think, versus what you are guessing?', tools:['label','connect','compassion'],
    praise:'Admitting you care about how people see you is honest and human. You are noticing the guessing game instead of believing it.' },
  { id:'lowmood', name:'Low mood', kw:/sad|down|empty|hopeless|cry|crying|depress|numb|no energy|pointless|flat|miserable|heavy/i,
    regions:{acc:.75,striatum:.3,hippocampus:.55,amygdala:.55,ofc:.5}, chem:[['Serotonin','down'],['Dopamine','down']],
    what:'In low mood, the subgenual part of the cingulate often runs hot while the reward system responds less, so things that used to feel good feel flat. That is why waiting to feel motivated does not work: in this state, action has to come first and feeling follows.',
    reframe:'My brain is in a low-energy state, not seeing the full picture. One small action can shift it a little.',
    question:'What is one tiny thing that used to give you even a 1% lift?', tools:['walk','connect','label'],
    praise:'Reaching out and describing this when you feel low takes energy you barely have. That matters.' },
  { id:'anger', name:'Anger surge', kw:/angry|furious|pissed|annoyed|rage|frustrat|unfair|hate (him|her|them|it)|irritat|mad at/i,
    regions:{amygdala:.9,hypothalamus:.75,insula:.6,ofc:.4,brainstem:.6}, chem:[['Adrenaline','up'],['Norepinephrine','up'],['Cortisol','up']],
    what:'Anger is the amygdala and hypothalamus preparing you to fight an injustice. Blood pressure and adrenaline rise, and the orbitofrontal brakes struggle to keep up. The chemical surge usually peaks fast; acting before it fades is what causes regret.',
    reframe:'I am allowed to be angry. I will decide what to do once my body has come down.',
    question:'What value of yours got stepped on here, and what would standing up for it look like once you are calm?', tools:['sigh','walk','label'],
    praise:'You are describing the anger instead of acting it out. That pause is exactly where your prefrontal cortex takes the wheel back.' },
  { id:'craving', name:'Craving loop', kw:/scroll|doomscroll|tiktok|instagram|reels|youtube|phone|porn|binge|craving|addict|can'?t stop (eating|watching|playing)|gaming|sugar|vape|smok/i,
    regions:{striatum:.95,brainstem:.6,ofc:.6,insula:.6,pfc:.25}, chem:[['Dopamine','up'],['Serotonin','down']],
    what:'Dopamine is about wanting, not liking. Fast, unpredictable rewards (feeds, snacks, notifications) hit the reward engine hard, and the striatum learns to reach before you decide. The craving itself is a wave that rises and falls if you do not feed it.',
    reframe:'This is a craving, not a command. It will peak and pass in a few minutes whether or not I act on it.',
    question:'What feeling usually comes right before the urge: boredom, stress, loneliness?', tools:['urge','ifthen','walk'],
    praise:'Noticing the pull instead of autopiloting into it is the exact skill that rewires a habit loop.' },
  { id:'overwhelm', name:'Overwhelm', kw:/overwhelm|too much|stressed|stress|burn(ed|t)? out|burnout|exhausted|pressure|drowning|so much to do|swamped/i,
    regions:{hypothalamus:.85,amygdala:.75,pfc:.2,thalamus:.6,acc:.6}, chem:[['Cortisol','up'],['Norepinephrine','up']],
    what:'Under heavy stress the brain shifts control from the thoughtful prefrontal cortex to faster, more reactive circuits. Too many open loops compete for working memory, and every unfinished task keeps pinging. Overwhelm is a capacity problem, not a character flaw.',
    reframe:'I cannot do everything, but I can do the next one thing. Getting it out of my head is step one.',
    question:'If you could only do one thing today, which one would make tomorrow easier?', tools:['dump','box','nsdr'],
    praise:'You stopped long enough to describe the pile instead of just sinking under it. That is your prefrontal cortex fighting back.' },
  { id:'loneliness', name:'Loneliness', kw:/lonely|alone|no friends|isolated|nobody (cares|gets)|no one (cares|to talk)|disconnected/i,
    regions:{acc:.75,amygdala:.7,insula:.55,temporal:.5}, chem:[['Oxytocin','down'],['Cortisol','up']],
    what:'Loneliness puts the brain on social guard: it scans more for rejection and reads neutral faces as less friendly. That makes reaching out feel riskier just when you need it most. It is a signal, like hunger, pointing toward connection.',
    reframe:'This feeling is a signal to connect, not proof I am unlikeable. One small reach-out counts.',
    question:'Who is one person you could send a low-stakes message to today?', tools:['connect','compassion','walk'],
    praise:'Admitting loneliness is one of the bravest things to say out loud. You are listening to the signal instead of hiding from it.' },
  { id:'motivation', name:'Low drive', kw:/unmotivated|no motivation|don'?t feel like|what'?s the point|can'?t be bothered|no drive|bored|boring/i,
    regions:{striatum:.6,brainstem:.45,acc:.55,pfc:.4}, chem:[['Dopamine','down']],
    what:'The ACC weighs effort against expected reward, and right now the reward side looks small. Dopamine rises when you start making progress, not before, so motivation usually shows up after you begin, not as a ticket to start.',
    reframe:'Motivation follows action. I will do five minutes and then decide.',
    question:'What is the smallest version of this that would still count?', tools:['start2','walk','ifthen'],
    praise:'You are being honest about having no drive instead of beating yourself up for it. That honesty is where change starts.' },
  { id:'sleep', name:'Sleep debt', kw:/can'?t sleep|insomnia|tired|awake at|no sleep|slept (badly|bad)|exhausted|3 ?am|up all night/i,
    regions:{hypothalamus:.8,amygdala:.75,pfc:.2,thalamus:.6}, chem:[['Adenosine','up'],['Cortisol','up']],
    what:'After poor sleep the amygdala reacts about 60% more strongly to negative images and its connection to the prefrontal cortex weakens. So a tired brain makes everything feel more dramatic. Some of what you feel today may be the sleep talking.',
    reframe:'Today\'s feelings are amplified by my sleep. I will go easy on big conclusions until I have rested.',
    question:'What is one thing on your mind tonight you could write down so your brain does not have to hold it?', tools:['nsdr','dump','box'],
    praise:'Spotting how sleep is shaping your mood is advanced self-awareness. Most people blame their whole life instead.' },
  { id:'comparison', name:'Comparison trap', kw:/jealous|envy|compar|everyone else|better than me|they have|ahead of me|behind in life/i,
    regions:{acc:.8,striatum:.5,ofc:.6,amygdala:.5}, chem:[['Cortisol','up'],['Dopamine','down']],
    what:'Envy activates the ACC, the same conflict and pain hub, and your brain judges status by comparison rather than absolutes. Social media feeds you other people\'s highlight reels, so the comparison is rigged from the start.',
    reframe:'I am comparing my behind-the-scenes to their highlight reel. The only fair comparison is me versus me last month.',
    question:'What does the thing you envy tell you about what you actually want?', tools:['savor','reframe','label'],
    praise:'Owning envy instead of hiding it shows real self-honesty. Envy is useful data about what you want.' },
  { id:'focus', name:'Scattered focus', kw:/can'?t focus|distracted|concentrat|adhd|attention span|keep switching|zone out/i,
    regions:{pfc:.4,pcc:.7,thalamus:.6,acc:.6}, chem:[['Dopamine','down'],['Norepinephrine','down']],
    what:'Focus needs the prefrontal cortex to hold one goal while the thalamus filters out the rest. Every switch leaves "attention residue" from the last task, and the mind-wandering network sneaks in whenever the task feels unrewarding.',
    reframe:'My attention is not broken, it is overloaded. One thing, one tab, one short sprint.',
    question:'What is the single task that matters most in the next 25 minutes?', tools:['start2','box','ifthen'],
    praise:'Noticing your attention drifting is itself an attention skill. That is exactly what focus training builds.' },
  { id:'grief', name:'Grief & loss', kw:/died|passed away|funeral|breakup|broke up|lost my|miss (him|her|them)|divorce|grief|grieving/i,
    regions:{acc:.75,pcc:.6,striatum:.5,insula:.6,hippocampus:.5}, chem:[['Oxytocin','down'],['Cortisol','up']],
    what:'Grief is the brain updating its map of the world. Someone or something that was wired into your reward and attachment systems is gone, so the brain keeps reaching for it, which is why yearning can feel like craving. It is painful because the bond was real.',
    reframe:'This hurts because it mattered. There is no right speed for this.',
    question:'What do you want to remember or honour about what you lost?', tools:['compassion','connect','label'],
    praise:'Putting loss into words is one of the most healing things a brain can do. Thank you for trusting this with it.' },
  { id:'win', name:'Win worth savoring', kw:/proud|happy|did it|grateful|thankful|excited|finally|achieved|great day|went well|nailed|good news|love/i,
    regions:{striatum:.85,ofc:.8,hippocampus:.5,brainstem:.4}, chem:[['Dopamine','up'],['Serotonin','up'],['Oxytocin','up']],
    what:'Your reward engine and value-judging frontal regions are lit. The brain has a negativity bias, so good moments slide off unless you hold them for a few seconds. Savoring a win literally gives it more time to wire in.',
    reframe:'I did this. Let me stay with it for 30 seconds before rushing to the next thing.',
    question:'What did you do that made this happen, and how can you do more of it?', tools:['savor','connect'],
    praise:'Love that you came here with a win. Most people only reflect when things go wrong, so you are training your brain to notice the good.' },
  { id:'reflection', name:'Self-reflection', kw:/^$/,
    regions:{pfc:.6,ofc:.55,insula:.4,pcc:.35}, chem:[['Dopamine','up']],
    what:'Putting experience into words recruits the prefrontal cortex and dials down raw emotional reactivity. Expressive writing studies find that turning messy feelings into a story helps the brain file them.',
    reframe:'Getting this out of my head and onto the page already changes how my brain holds it.',
    question:'What is the feeling underneath all of this, in one word?', tools:['label','dump','ground'],
    praise:'Thinking about your own thinking is a uniquely human skill. You just gave your prefrontal cortex a workout.' }
];

const DISTORTIONS = [
  { name:'All-or-nothing', kw:/\b(always|never|everyone|no one|nobody|everything|nothing|completely|totally|ruined)\b/i, fix:'Swap absolutes for "sometimes", "this time", or "so far".' },
  { name:'Mind reading', kw:/\b(they|he|she|everyone|people) (probably |must |obviously )?(think|thinks|hate|hates|judge|judges|see me)/i, fix:'Ask: what do I actually know, versus what am I guessing?' },
  { name:'Fortune telling', kw:/\b(will never|going to fail|gonna fail|won'?t work|it'?ll be|i'?ll end up)\b/i, fix:'Treat predictions as hypotheses. What else could happen?' },
  { name:'Should statements', kw:/\b(should|shouldn'?t|must|have to|supposed to)\b/i, fix:'Try "I would like to" or "it would help if". Shoulds turn goals into threats.' },
  { name:'Labeling', kw:/\bi'?m (so )?(a |an )?(failure|loser|idiot|stupid|useless|lazy|worthless|mess)\b/i, fix:'Describe the behaviour, not your whole identity: "I missed the deadline", not "I am a failure".' },
  { name:'Emotional reasoning', kw:/\bi feel (like )?(a |an )?(failure|stupid|useless|worthless|like an idiot)|feel like (it'?s|everything)/i, fix:'Feelings are data, not facts. What would the evidence say?' },
  { name:'Personalization', kw:/\b(my fault|because of me|i ruin|i always mess)\b/i, fix:'List every factor that contributed. You are one of many.' }
];

const TOOLS = [
  { id:'sigh', name:'Physiological sigh', time:'1 min', group:'calm', type:'breath',
    pattern:[['Inhale through your nose',2],['Top up: one more short sniff',1],['Long, slow exhale through your mouth',6]], rounds:6,
    why:'Long exhales slow your heart through the vagus nerve, and the double inhale reopens tiny air sacs so you offload more CO2. It is the fastest known way to calm down in real time.',
    src:'Balban et al., 2023, Cell Reports Medicine: 5 minutes a day of cyclic sighing improved mood more than mindfulness meditation.' },
  { id:'box', name:'Box breathing', time:'2 min', group:'calm', type:'breath',
    pattern:[['Inhale',4],['Hold',4],['Exhale',4],['Hold',4]], rounds:6,
    why:'A steady, slow rhythm gives your brainstem a predictable signal of safety and lowers arousal while keeping you alert, which is why it is taught to people under pressure.',
    src:'Slow-paced breathing reliably reduces physiological stress markers (Zaccaro et al., 2018 review).' },
  { id:'ground', name:'5-4-3-2-1 grounding', time:'2 min', group:'calm', type:'steps',
    steps:[['Name 5 things you can see','see'],['Name 4 things you can feel touching you','feel'],['Name 3 things you can hear','hear'],['Name 2 things you can smell','smell'],['Name 1 thing you can taste, or one thing you like about this moment','taste']],
    why:'Pulling attention into the senses shifts activity away from the self-focused default mode network and the threat loop, toward the sensory and attention networks.',
    src:'A standard grounding technique in anxiety and trauma care; works by redirecting attention.' },
  { id:'label', name:'Name it to tame it', time:'1 min', group:'calm', type:'label',
    why:'Putting feelings into precise words turns down amygdala activity and turns up the right ventrolateral prefrontal cortex. People with richer emotion vocabulary cope better under stress.',
    src:'Lieberman et al., 2007; Kashdan et al., 2015 on emotional granularity.' },
  { id:'excited', name:'"I am excited" flip', time:'30 sec', group:'calm', type:'steps',
    steps:[['Notice the racing heart, fast breath, buzzing energy. That is arousal.',''],['Out loud or in your head, say: "I am excited."',''],['Ask: what is the opportunity here? Write one line.','opportunity']],
    why:'Anxiety and excitement are physically almost identical. Trying to calm down from high arousal is hard; relabeling it as excitement is easier and improves performance.',
    src:'Brooks, 2014: saying "I am excited" improved singing, public speaking and maths performance versus "I am calm".' },
  { id:'reframe', name:'Thought detective', time:'4 min', group:'think', type:'reframe',
    why:'Cognitive reappraisal recruits the prefrontal cortex to reinterpret a situation, which reduces amygdala response. It is the core skill of CBT, one of the best-studied therapies there is.',
    src:'Ochsner & Gross, 2005; Beck\'s cognitive model.' },
  { id:'dump', name:'Brain dump', time:'3 min', group:'think', type:'dump',
    why:'Unfinished tasks keep pinging your working memory (the Zeigarnik effect). Writing them down with a plan lets the brain stop holding them.',
    src:'Masicampo & Baumeister, 2011; Scullin et al., 2018: writing a to-do list before bed helped people fall asleep faster.' },
  { id:'distance', name:'Talk to yourself like a friend', time:'2 min', group:'self', type:'steps',
    steps:[['Write what is bothering you, but using your own name or "you" instead of "I". Example: "Sam, you are nervous because..."','distanced'],['Now answer as a wise friend would. Start with "You..."','advice']],
    why:'Talking to yourself in the third person creates psychological distance. It lowers emotional brain activity almost instantly and makes you wiser about your own problems.',
    src:'Kross et al., 2014; Moser et al., 2017.' },
  { id:'compassion', name:'Self-compassion break', time:'3 min', group:'self', type:'steps',
    steps:[['Acknowledge it: "This is a moment of suffering." Say what hurts in one line.','hurt'],['Remember you are not alone: "Struggle is part of being human." Who else might feel this way?','common'],['Put a hand on your chest. What would you say to a friend in this exact spot? Write it to yourself.','kind']],
    why:'Harsh self-talk triggers the threat system. Self-compassion activates caregiving and soothing circuits, and people who use it are more motivated to improve after failure, not less.',
    src:'Neff, 2003; Breines & Chen, 2012.' },
  { id:'savor', name:'Savor the win', time:'2 min', group:'self', type:'steps',
    steps:[['What went well? Describe it in detail.','win'],['What did YOU do that helped make it happen?','agency'],['Close your eyes and replay it for 20 seconds. Notice where you feel it in your body.','']],
    why:'The brain has a negativity bias: bad moments stick and good ones slide off. Holding a positive moment for longer helps it wire into memory.',
    src:'Savoring research (Bryant & Veroff, 2007); Baumeister et al., 2001, "Bad is stronger than good".' },
  { id:'start2', name:'Two-minute start', time:'2 min', group:'move', type:'start',
    why:'Procrastination is about escaping a bad feeling, not about time. Starting tiny lowers the threat, and progress releases the dopamine that motivation needs.',
    src:'Sirois & Pychyl, 2013: procrastination as short-term mood repair.' },
  { id:'ifthen', name:'If-then plan', time:'1 min', group:'move', type:'ifthen',
    why:'Linking a specific cue to an action hands the decision to automatic brain systems in advance, so you do not rely on willpower in the moment.',
    src:'Gollwitzer & Sheeran, 2006: meta-analysis of 94 studies found a medium-to-large boost in goal attainment.' },
  { id:'urge', name:'Urge surfing', time:'3 min', group:'move', type:'urge',
    why:'Cravings rise, peak and fall like a wave. Watching the urge with curiosity, without feeding or fighting it, weakens the habit loop each time.',
    src:'Bowen & Marlatt, 2009; mindfulness-based relapse prevention.' },
  { id:'walk', name:'Move it out', time:'10 min', group:'move', type:'timer', secs:600,
    why:'Movement burns off stress hormones, raises BDNF (a protein that helps neurons grow), and a walk in nature quiets the brain region linked to rumination.',
    src:'Bratman et al., 2015: a 90-minute nature walk reduced rumination and subgenual prefrontal activity.' },
  { id:'connect', name:'Micro-connection', time:'2 min', group:'self', type:'steps',
    steps:[['Pick one person. Anyone: a friend, family member, or old classmate.','who'],['Write a short, low-stakes message. "Saw this and thought of you" counts.','msg'],['Send it. That is the whole exercise.','']],
    why:'Social connection releases oxytocin and calms the threat system. People consistently underestimate how much others enjoy hearing from them.',
    src:'Holt-Lunstad et al., 2010; Boothby & Bohns, 2021 on underestimating the impact of reaching out.' },
  { id:'nsdr', name:'Deep rest body scan', time:'6 min', group:'rest', type:'script',
    script:['Lie down or sit back. Let your eyes close or soften.','Take one long breath in through your nose, and a slow, long exhale.','Bring attention to your feet. Notice them without changing anything.','Move up to your calves and knees. Let them feel heavy.','Notice your thighs and hips sinking into whatever is holding you.','Your belly rises and falls on its own. Let it.','Your chest, shoulders and arms. Let your shoulders drop a little more.','Your jaw, the space between your eyebrows, your forehead. Soften them.','Feel your whole body at once, resting.','Stay here. If thoughts come, let them pass like clouds.','Gently take a deeper breath. Wiggle your fingers. Come back when you are ready.'],
    why:'Deep, non-sleep rest calms the stress response and can restore focus. A small PET study found yoga nidra raised dopamine release in the striatum.',
    src:'Kjaer et al., 2002 (small study, 8 people); body scan practice reduces physiological arousal.' },
  { id:'cold', name:'Cold water reset', time:'1 min', group:'calm', type:'timer', secs:30,
    why:'Cold water on the face triggers the diving reflex, which slows heart rate fast. It is part of the TIPP skill in DBT for intense emotions. Skip it if you have a heart condition.',
    src:'Dialectical behaviour therapy (Linehan); mammalian dive reflex.' }
];

const GROUPS = [
  ['calm','Calm down fast'], ['think','Untangle your thoughts'], ['self','Be on your own side'], ['move','Get moving'], ['rest','Rest & recover']
];

const EMOTIONS = [
  ['Anxious', ['nervous','uneasy','dread','overwhelmed','insecure','restless']],
  ['Sad', ['lonely','disappointed','grieving','hopeless','empty','hurt']],
  ['Angry', ['frustrated','irritated','resentful','betrayed','jealous','bitter']],
  ['Ashamed', ['embarrassed','guilty','inadequate','exposed','foolish']],
  ['Drained', ['tired','numb','flat','burnt out','bored']],
  ['Good', ['calm','proud','grateful','curious','hopeful','excited','content','connected','relieved']]
];

const COURSES = [
  { id:'basics', title:'Your brain in five minutes', mins:5, regions:{pfc:.8,amygdala:.8,striatum:.6,brainstem:.6},
    cards:[
      ['Three layers, one team','Very roughly: the brainstem keeps you alive, deeper emotional circuits (amygdala, striatum, hippocampus) decide what matters, and the cortex plans and reflects. They are wired together constantly, not stacked in a rigid order.',{brainstem:1,amygdala:.8,pfc:.8}],
      ['86 billion neurons','Your brain has about 86 billion neurons, each with up to thousands of connections. It is about 2% of your body weight but burns around 20% of your energy.',{pfc:.5,parietal:.5,temporal:.5,visual:.5,motor:.5}],
      ['A prediction machine','Your brain is not just reacting to the world. It constantly predicts what will happen and then checks. Anxiety is often a prediction of danger; a habit is a prediction of reward.',{pfc:.9,thalamus:.7}],
      ['Neurons that fire together, wire together','Every time you repeat a thought or action, the connections behind it strengthen. This is neuroplasticity, and it works at any age. That includes the patterns you want to change.',{hippocampus:.9,striatum:.8}],
      ['Why this app exists','If patterns are wired by repetition, they can be rewired by repetition. Noticing a pattern, understanding the circuit, and practising a new response is literally how you change your brain.',{pfc:1}]
    ],
    quiz:[
      ['Roughly what share of your energy does your brain use?',['2%','20%','50%'],1,'About 20%, despite being about 2% of body weight.'],
      ['What does "neurons that fire together wire together" mean?',['Repeated patterns get stronger','Neurons only work in pairs','Brain cells cannot change'],0,'Repetition strengthens connections. That is how habits form, and how they change.']
    ]},
  { id:'threat', title:'The threat system', mins:6, regions:{amygdala:1,hypothalamus:.8,brainstem:.7,insula:.6},
    cards:[
      ['The smoke alarm','The amygdala detects possible threats within a fraction of a second, faster than conscious thought. Like a smoke alarm, it would rather go off for burnt toast than miss a fire.',{amygdala:1}],
      ['The stress cascade','Alarm triggered: the hypothalamus signals the pituitary, which signals the adrenal glands to release cortisol. The brainstem fires up adrenaline-like alertness. Heart races, breath quickens.',{hypothalamus:1,brainstem:.8}],
      ['Why you cannot think straight','High levels of stress chemicals weaken the prefrontal cortex, the part that plans and reasons. That is why you blank in an exam or say things you regret in a fight.',{pfc:.3,amygdala:1}],
      ['The body loop','The insula reads your racing heart and tight chest and interprets them as danger, which feeds back to the amygdala. Breaking the body loop with slow breathing is often faster than arguing with thoughts.',{insula:1,amygdala:.8}],
      ['Turning it down','Three tools with strong evidence: long slow exhales, naming the emotion precisely, and reappraisal (deciding the situation means something different). Each strengthens the prefrontal brake.',{pfc:1,amygdala:.4}]
    ],
    quiz:[
      ['Why do people blank under extreme stress?',['Stress chemicals weaken the prefrontal cortex','The amygdala stores memories','The brain runs out of oxygen'],0,'High cortisol and noradrenaline take the prefrontal cortex partly offline.'],
      ['Which is a fast way to calm the threat loop?',['Holding your breath','Long, slow exhales','Thinking harder about the problem'],1,'Long exhales slow the heart via the vagus nerve and send safety signals.']
    ]},
  { id:'dopamine', title:'Dopamine & motivation', mins:6, regions:{striatum:1,brainstem:.8,ofc:.6},
    cards:[
      ['Wanting, not liking','Dopamine is mostly about wanting, anticipation and motivation, not pleasure itself. It is the "go get it" signal, not the "this feels good" signal.',{striatum:1}],
      ['Prediction error','Dopamine neurons fire most for rewards that are better than expected. Get exactly what you expected and the signal is flat; get less and it dips. Surprise is the fuel.',{brainstem:1,striatum:.8}],
      ['Why feeds are so sticky','Unpredictable rewards (will this scroll bring something good?) keep the dopamine system hooked, the same principle as a slot machine. It is not a willpower failure; the design is aimed at your striatum.',{striatum:1,ofc:.5}],
      ['Effort can become the reward','When you praise yourself for effort and progress, the brain starts linking dopamine to the work itself. Small, visible wins matter more than big distant ones.',{striatum:.9,pfc:.6}],
      ['Using it on purpose','Break goals into small steps you can tick off, celebrate starts not just finishes, and do not stack every pleasure at once. Big hits make normal life feel flat afterwards.',{striatum:.8,pfc:.8}]
    ],
    quiz:[
      ['Dopamine is best described as the molecule of...',['Pleasure','Wanting and motivation','Sleep'],1,'It drives seeking and anticipation more than the pleasure itself.'],
      ['When do dopamine neurons fire most?',['When a reward is better than expected','When a reward is exactly as expected','When you are asleep'],0,'This is reward prediction error, a cornerstone of how the brain learns.']
    ]},
  { id:'habits', title:'How habits wire in', mins:5, regions:{striatum:1,pfc:.5},
    cards:[
      ['Autopilot mode','As something becomes a habit, control shifts from the prefrontal cortex (deliberate) to the dorsal striatum (automatic). That frees up your mind, for good habits and bad ones alike.',{striatum:1,pfc:.4}],
      ['Cue, routine, reward','Habits run on a loop: a cue (time, place, feeling), a routine, and a reward. You rarely remove the cue, but you can swap the routine.',{striatum:.9}],
      ['66 days, not 21','In one well-known study, habits took 66 days on average to become automatic, ranging from 18 to 254. Missing a single day did not reset progress.',{striatum:.8,hippocampus:.5}],
      ['Environment beats willpower','People who seem disciplined often just arrange their world so the good choice is easy. Put the book on your pillow and the phone in another room.',{pfc:.7}],
      ['Identity fuels it','Each repetition is a vote for who you are becoming. "I am someone who moves daily" lasts longer than "I am trying to exercise".',{ofc:.8,pfc:.6}]
    ],
    quiz:[
      ['On average, how long did habits take to become automatic in Lally\'s study?',['21 days','66 days','1 year'],1,'66 days on average, with a wide range.'],
      ['Which brain area takes over as behaviours become automatic?',['Dorsal striatum','Visual cortex','Hippocampus'],0,'The striatum runs well-learned routines on autopilot.']
    ]},
  { id:'dmn', title:'Overthinking & the default mode network', mins:5, regions:{pcc:1,ofc:.8,hippocampus:.5},
    cards:[
      ['Your brain\'s screensaver','When you are not focused on a task, a set of regions called the default mode network switches on: the medial prefrontal cortex, posterior cingulate and parts of the hippocampus.',{pcc:1,ofc:.8}],
      ['Half your waking life','In one large study people\'s minds wandered about 47% of the time, and they were less happy while it happened, even when the daydreams were pleasant.',{pcc:.9}],
      ['When it gets stuck','The DMN is great for planning and imagination. But in rumination it locks onto the same painful theme, replaying instead of solving.',{pcc:1,acc:.6}],
      ['Ways out','Absorbing tasks, exercise, nature, and writing a worry down with a next step all quiet the network. Mindfulness trains you to notice the moment you drift.',{pcc:.3,parietal:.8,motor:.8}]
    ],
    quiz:[
      ['When is the default mode network most active?',['During focused tasks','When the mind wanders','Only during sleep'],1,'It turns on when attention turns inward.'],
      ['Roughly how often do minds wander during waking hours?',['About 10%','About 47%','About 90%'],1,'Killingsworth & Gilbert, 2010.']
    ]},
  { id:'traps', title:'Thinking traps', mins:6, regions:{pfc:.8,acc:.7,amygdala:.5},
    cards:[
      ['Thoughts are not facts','Your brain produces thoughts automatically, many of them biased toward threat. Cognitive therapy teaches you to catch, check and change them.',{pfc:.9}],
      ['Catastrophizing','Jumping to the worst-case outcome and treating it as likely. Check: what is the most probable outcome, and how would I cope with the worst?',{amygdala:.9,visual:.5}],
      ['All-or-nothing','"Always", "never", "ruined". Life almost never sorts into perfect or failure. Look for the grey.',{acc:.7}],
      ['Mind reading','Assuming you know what others think, usually something negative. In a classic study people thought twice as many others noticed their embarrassing T-shirt as actually did.',{temporal:.9}],
      ['Should statements','"I should be further along." Shoulds turn goals into threats and fuel shame. Try "I would like to".',{acc:.8,pfc:.5}]
    ],
    quiz:[
      ['"Everyone will think I\'m an idiot" is mainly which trap?',['Mind reading','Savoring','Labeling emotions'],0,'Guessing others\' thoughts without evidence.'],
      ['The spotlight effect means...',['People notice us less than we think','We notice details others miss','Bright light improves mood'],0,'Gilovich et al., 2000.']
    ]},
  { id:'emotions', title:'Where emotions come from', mins:5, regions:{insula:1,amygdala:.7,pfc:.6},
    cards:[
      ['Body first','Emotions start partly as body signals: heart rate, gut, breath. The insula reads them and your brain makes a best guess at what they mean.',{insula:1}],
      ['Same body, different story','Racing heart before a date or before an exam: physically similar, interpreted very differently. That gap is where you have room to steer.',{insula:.8,pfc:.7}],
      ['Granularity','People who can tell "disappointed" from "embarrassed" from "lonely" (high emotional granularity) cope better under stress. Vocabulary is a regulation tool.',{pfc:.9,temporal:.6}],
      ['Name it to tame it','In brain scans, labeling an emotion reduced amygdala activity and increased right prefrontal activity. Words act like a brake.',{amygdala:.4,pfc:1}]
    ],
    quiz:[
      ['Which region reads body signals and turns them into feelings?',['Insula','Cerebellum','Visual cortex'],0,'The insula is central to interoception.'],
      ['Labeling an emotion tends to...',['Increase amygdala activity','Reduce amygdala activity','Have no effect'],1,'Lieberman et al., 2007.']
    ]},
  { id:'sleep', title:'Sleep: the night shift', mins:5, regions:{hypothalamus:1,hippocampus:.8,amygdala:.6},
    cards:[
      ['Memory filing','During deep sleep the hippocampus replays the day and moves important memories into long-term storage in the cortex.',{hippocampus:1}],
      ['Emotional reset','REM sleep seems to take the sting out of emotional memories. Skip it and yesterday\'s feelings stay raw.',{amygdala:.8}],
      ['60% more reactive','One night without sleep made the amygdala about 60% more reactive to negative images and weakened its link to the prefrontal cortex.',{amygdala:1,pfc:.2}],
      ['The brain\'s rinse cycle','In mice, sleep opens up space between brain cells so fluid can wash out metabolic waste, a system discovered in 2012-2013.',{thalamus:.6,hypothalamus:.6}]
    ],
    quiz:[
      ['After sleep deprivation the amygdala becomes...',['Less reactive','About 60% more reactive','Inactive'],1,'Yoo et al., 2007.'],
      ['Which region replays the day during deep sleep?',['Hippocampus','Motor cortex','Insula'],0,'Memory consolidation leans on the hippocampus.']
    ]},
  { id:'social', title:'The social brain', mins:5, regions:{acc:.9,temporal:.8,ofc:.6},
    cards:[
      ['Rejection hurts, literally','Being excluded activated pain-related regions like the dorsal ACC in early studies. The overlap is debated in detail, but social pain is real pain to the brain.',{acc:1}],
      ['Mind-reading network','The temporoparietal junction and medial prefrontal cortex let you model what others think. Useful, but it guesses, often negatively when you feel insecure.',{temporal:1,ofc:.7}],
      ['Connection is health','Across a meta-analysis of about 300,000 people, strong social ties predicted survival about as strongly as quitting smoking.',{ofc:.8}],
      ['We underestimate others','People consistently underestimate how much others appreciate a compliment, a thank-you or a check-in message. Send it anyway.',{striatum:.7}]
    ],
    quiz:[
      ['Strong social connection predicted survival about as much as...',['Quitting smoking','Drinking coffee','Owning a car'],0,'Holt-Lunstad et al., 2010.'],
      ['People tend to ___ how much others value hearing from them.',['Overestimate','Underestimate','Accurately judge'],1,'So reaching out usually lands better than you expect.']
    ]},
  { id:'goals', title:'Goals and your brain', mins:6, regions:{pfc:1,striatum:.9,brainstem:.6},
    cards:[
      ['Dreaming can drain you','Purely positive fantasies about reaching a goal can lower energy and effort, as if the brain already got the reward (Oettingen & Mayer, 2002; Kappes & Oettingen, 2011).',{ofc:.9,striatum:.6}],
      ['Wish, outcome, obstacle, plan','Mental contrasting means picturing the outcome, then the main obstacle inside you, then an if-then plan to beat it. This WOOP method from Gabriele Oettingen\'s research beats positive thinking alone.',{pfc:1,ofc:.6}],
      ['Predict your slips','Imagining that a plan has already failed and asking why (a pre-mortem) helps people spot more ways things could go wrong (Mitchell, Russo & Pennington, 1989). Neura does this with your own patterns.',{pfc:.9,acc:.8}],
      ['The messy middle','Motivation tends to be high at the start and near the finish, and lowest in the middle (Bonezzi, Brendl & De Angelis, 2011). Plan for the dip instead of being surprised by it.',{striatum:.5,acc:.7}],
      ['The finish line pulls','People speed up as they get closer to a goal: the goal-gradient effect (Kivetz, Urminsky & Zheng, 2006). Milestones give you many finish lines instead of one far away.',{striatum:1,brainstem:.8}],
      ['Rehearse the process, not the prize','Students who pictured how they would study did better than students who pictured getting a top grade (Taylor et al., 1998).',{visual:.8,motor:.7,pfc:.8}]
    ],
    quiz:[
      ['What does mental contrasting add to positive thinking?',['Picturing the obstacle and a plan to beat it','Imagining success more vividly','Telling everyone your goal'],0,'Outcome, then obstacle, then an if-then plan.'],
      ['Where does motivation usually dip?',['At the very start','In the middle','At the finish line'],1,'The "stuck in the middle" effect. Plan for it.']
    ]},
  { id:'roots', title:'Where your patterns come from', mins:6, regions:{amygdala:.9,hippocampus:.9,hypothalamus:.6,ofc:.6},
    cards:[
      ['Your brain learned from experience','In childhood the brain is especially plastic. It learns what to expect from the world and from people, and builds fast predictions that can still run today.',{hippocampus:.8,amygdala:.8,pfc:.4}],
      ['The stress system gets tuned early','In a landmark study of over 17,000 adults, difficult childhood experiences were linked to many later health problems. Early stress can tune the amygdala and stress hormones to be more reactive, a sensible adaptation to a less predictable world.',{amygdala:1,hypothalamus:.9}],
      ['Feelings without a story','A lot of early learning is stored as implicit memory: body reactions, feelings and expectations, not clear scenes. So a reaction can feel old without you knowing why. That does not mean something terrible happened. Ordinary things like a stressed parent or constant comparison count.',{amygdala:.9,hippocampus:.4}],
      ['Core beliefs','Therapists call the deep rules we learn early core beliefs or schemas: "I am not enough", "people leave", "I must be perfect". They work like tinted glasses that colour everything you see.',{ofc:.9,acc:.6}],
      ['It made sense back then','Most patterns started as protection. People-pleasing kept the peace, perfectionism avoided criticism, numbness made pain bearable. Seeing that can turn shame into understanding.',{pfc:.8,ofc:.7}],
      ['It can change','Attachment patterns can shift in adulthood; researchers call it earned security. Recalling an old memory while feeling safe can even update how it is stored. Your past shaped your brain, but it does not get the final word.',{pfc:1,hippocampus:.8}]
    ],
    quiz:[
      ['What is implicit memory?',['Feelings and reactions learned without a clear story','Memories you have lost forever','Only memories from dreams'],0,'Much early learning shows up as reactions and expectations rather than scenes.'],
      ['A pattern that started in childhood usually began as...',['A form of protection','A random mistake','Proof something is wrong with you'],0,'Patterns usually made sense in the world where they formed.']
    ]},
  { id:'selftalk', title:'Self-talk that works', mins:5, regions:{acc:.8,pfc:.8,insula:.5},
    cards:[
      ['Your inner critic is a threat','Harsh self-talk activates the same threat system as an outside attacker. Your body does not know the difference between being shouted at and shouting at yourself.',{amygdala:.9,acc:.8}],
      ['Self-compassion is not soft','People who responded to failure with self-compassion studied longer and were more motivated to improve than those who boosted their self-esteem.',{pfc:.8}],
      ['Use your name','Talking to yourself in the third person ("Why is Alex nervous?") creates distance and reduces emotional brain activity within a second or two, without extra effort.',{pfc:.9,amygdala:.4}],
      ['Effort praise','Praising effort and strategy, rather than talent, builds persistence. Try it on yourself: "I worked hard on that" beats "I am so smart".',{striatum:.8}]
    ],
    quiz:[
      ['Talking to yourself in the third person tends to...',['Increase anxiety','Create distance and calm','Have no effect'],1,'Kross et al., 2014; Moser et al., 2017.'],
      ['After failure, self-compassion leads to...',['Less motivation','More motivation to improve','Laziness'],1,'Breines & Chen, 2012.']
    ]}
];

const FACTS = [
  ['Naming a feeling out loud ("I feel anxious") measurably dials down your amygdala.','Lieberman et al., 2007'],
  ['Your brain is about 2% of your body weight but uses about 20% of its energy.','Raichle & Gusnard, 2002'],
  ['One night of lost sleep makes the amygdala about 60% more reactive to negative images.','Yoo et al., 2007'],
  ['Dopamine is more about wanting than liking. It spikes for the chase, not just the prize.','Berridge & Robinson'],
  ['Dopamine neurons fire hardest for rewards that are better than expected. Surprise is the fuel.','Schultz et al., 1997'],
  ['Habits took 66 days on average to become automatic, not 21. Missing a day did not reset progress.','Lally et al., 2010'],
  ['Two inhales and one long exhale (cyclic sighing) beat mindfulness meditation for boosting mood in a month-long trial.','Balban et al., 2023'],
  ['A 90-minute walk in nature reduced rumination and activity in a brain area linked to depression risk.','Bratman et al., 2015'],
  ['"If X happens, I will do Y" plans gave a medium-to-large boost to reaching goals across 94 studies.','Gollwitzer & Sheeran, 2006'],
  ['London taxi drivers have a larger rear hippocampus, and it grows with years of navigating.','Maguire et al., 2000'],
  ['Social rejection activates some of the same brain regions as physical pain.','Eisenberger et al., 2003'],
  ['Minds wander about 47% of waking hours, and people are less happy while it happens.','Killingsworth & Gilbert, 2010'],
  ['After failure, self-compassion made people more motivated to improve than a self-esteem boost.','Breines & Chen, 2012'],
  ['Telling people their stress response was "fuel for performance" improved their test scores.','Jamieson et al., 2010'],
  ['Writing about difficult feelings for 15 minutes a day over a few days has been linked to fewer doctor visits.','Pennebaker & Beall, 1986'],
  ['Saying "I am excited" before a speech improved performance more than "I am calm".','Brooks, 2014'],
  ['People with richer emotion vocabulary drink less and cope better under stress.','Kashdan et al., 2015'],
  ['Writing a plan for unfinished tasks stops them from intruding on your thoughts.','Masicampo & Baumeister, 2011'],
  ['Strong social connection predicted survival about as much as quitting smoking.','Holt-Lunstad et al., 2010'],
  ['People think twice as many others notice their embarrassing outfit as actually do.','Gilovich et al., 2000'],
  ['Bad events weigh more on the mind than equally good ones. It takes deliberate effort to hold the good.','Baumeister et al., 2001'],
  ['Placebos helped some patients even when they knew they were taking a placebo.','Kaptchuk et al., 2010'],
  ['Your gut has about 500 million neurons, sometimes called your second brain.','Furness, 2012'],
  ['Every time you recall a memory, it becomes editable again before it is stored back.','Nader et al., 2000'],
  ['People are more likely to start new goals on "fresh start" dates like Mondays and birthdays.','Dai, Milkman & Riis, 2014'],
  ['Spending money on others boosted people\'s happiness more than spending on themselves.','Dunn et al., 2008'],
  ['Music that gives you chills triggers dopamine release in your reward system.','Salimpoor et al., 2011'],
  ['The prefrontal cortex keeps maturing into your mid-20s.','Giedd, 2004'],
  ['Talking to yourself using your own name reduces emotional brain activity within about a second.','Moser et al., 2017'],
  ['Cold water immersion at 14°C raised dopamine about 2.5x and noradrenaline about 5x.','Šrámek et al., 2000'],
  ['Novel experiences activate the brain\'s dopamine centres and can boost memory for what happens next.','Bunzeck & Düzel, 2006'],
  ['Writing a to-do list before bed helped people fall asleep faster than writing about finished tasks.','Scullin et al., 2018'],
  ['People enjoyed talking to strangers on trains far more than they predicted they would.','Epley & Schroeder, 2014'],
  ['Your brain has about 86 billion neurons.','Azevedo et al., 2009'],
  ['Anxiety and excitement share almost the same body signals. Your interpretation decides which one you feel.','Brooks, 2014; Barrett'],
  ['In a study of over 17,000 adults, difficult childhood experiences were linked to many adult health problems.','Felitti et al., 1998'],
  ['Attachment patterns can change in adulthood. Researchers call it earned security.','Roisman et al., 2002'],
  ['Students who pictured how they would study did better than students who pictured getting a top grade.','Taylor et al., 1998'],
  ['A car-wash loyalty card with 2 of 10 stamps already filled got finished far more often than an empty 8-stamp card. A head start pulls you forward.','Nunes & Drèze, 2006']
];

const LEVELS = [
  ['Spark',0],['Neuron',60],['Synapse',160],['Circuit',320],['Network',550],['Cortex',850],['Clear mind',1250],['Neuroarchitect',1800],['Polymath',2500],['Sage',3500]
];

const GOALS = ['Overthinking','Anxiety','Procrastination','Confidence','Low mood','Focus','Habits','Relationships','Anger','Sleep','Motivation','Self-understanding'];

const PROMPTS = [
  'I keep putting off something and I hate it',
  'I can\'t stop replaying a conversation',
  'Something went really well today',
  'I feel anxious and I don\'t know why',
  'I keep scrolling when I should be doing other things',
  'I feel like everyone is ahead of me'
];


/* Common origins of each pattern: hypotheses to offer and ask about, never claims. Based on schema therapy (Young), attachment theory (Bowlby) and CBT core beliefs (Beck). */
const ROOTS = {
  catastrophizing: { belief:'Something bad is always about to happen, and I will not cope.', protect:'Expecting the worst meant you were never caught off guard.',
    themes:[['A home or childhood that felt unpredictable','When life is hard to predict, the brain learns to scan for danger and rehearse the worst, just in case.','Was there a time growing up when things felt unstable or you never quite knew what was coming next?'],
            ['A worried or overprotective adult','Kids learn how dangerous the world is by watching the adults around them. A worried parent can pass on a worried alarm system.','Did someone close to you tend to worry a lot or warn you about everything that could go wrong?']] },
  anxiety: { belief:'I am not safe unless I stay on guard.', protect:'Staying alert helped you sense trouble early.',
    themes:[['Having to read the room','If adults\' moods were hard to read, a child\'s threat system learns to stay switched on.','Growing up, did you often have to work out what mood someone was in before you could relax?'],
            ['Big changes or losses early on','Moves, separations, illness or loss can teach the stress system that the floor can drop out at any time.','Were there big changes or losses when you were younger that nobody really helped you make sense of?']] },
  rumination: { belief:'If I think about it enough, I can prevent it from happening again.', protect:'Going over things gave you a sense of control when you had little.',
    themes:[['Mistakes were picked apart','When errors led to long lectures or punishment, the mind learns to replay events looking for what went wrong.','When you got something wrong as a kid, what usually happened next?'],
            ['Things that were never talked about','Experiences nobody explained or discussed can stay "open" in the mind, so it keeps circling them.','Were there things in your family that happened but were never really talked about?']] },
  procrastination: { belief:'If I try and fail, it proves I am not good enough.', protect:'Not trying meant never having your best effort judged.',
    themes:[['Performance was closely judged','If grades or results were tightly linked to approval, starting a task can trigger the same fear of judgment.','How did the adults around you react to your grades or results?'],
            ['Little support with hard tasks','If you were left alone with overwhelming tasks, the brain learns that hard things feel bad and are best avoided.','When something felt too hard as a kid, was there someone who helped you break it down?']] },
  selfcriticism: { belief:'I am not good enough as I am.', protect:'Criticising yourself first could feel safer than being criticised by others.',
    themes:[['A critical voice that became your own','We often internalise the tone of the people who corrected us. A harsh parent, teacher or coach can become an inner critic.','Whose voice does your inner critic remind you of, if anyone?'],
            ['Being teased, bullied or shamed','Repeated shaming teaches the brain to attack itself before anyone else can.','Were you teased, bullied or made to feel small at some point growing up?']] },
  imposter: { belief:'I am only valuable when I am impressive.', protect:'Working twice as hard kept you from ever being "found out".',
    themes:[['Praised for being smart, not for effort','Kids praised for talent can learn that struggling means they are not really smart, so every challenge feels like a test of worth.','Were you the "smart one" or the one who was expected to do well?'],
            ['Feeling different from those around you','Being the first in your family to do something, or different from your peers, can leave a lasting sense of not belonging.','Did you ever feel like an outsider growing up, at school, in your family, or in your community?']] },
  perfectionism: { belief:'Mistakes make me unacceptable.', protect:'Getting everything right kept criticism away and earned approval.',
    themes:[['Approval that depended on results','When love or praise felt tied to getting things right, the brain learns that mistakes threaten belonging.','Did approval at home feel like it depended on how well you did?'],
            ['Very high expectations','Families, schools or cultures with very high standards can set your error alarm extra sensitive.','What were the expectations on you growing up, spoken or unspoken?']] },
  rejection: { belief:'If people are unhappy with me, they will leave.', protect:'Keeping others happy kept the peace and kept people close.',
    themes:[['Keeping the peace','Kids who had to manage an adult\'s moods or calm conflicts often grow into adults who put everyone else first.','Were you the one who kept the peace or tried to keep everyone happy at home?'],
            ['Warmth that came and went','When affection was withdrawn after you upset someone, the brain learns that disapproval means losing connection.','When you upset someone as a kid, did they go cold or distant for a while?']] },
  lowmood: { belief:'My feelings do not matter, and nothing I do changes things.', protect:'Shutting feelings down protected you when nobody could help with them.',
    themes:[['Feelings were brushed off','If sadness was met with "stop crying" or no response, the brain learns to switch feelings off, which can later feel like emptiness.','When you were upset as a kid, how did people usually respond?'],
            ['Losses or long stretches of stress','Early loss or long-running family stress can tune the brain toward hopelessness, a learned sense that effort does not help.','Were there losses or tough periods early in life that were hard to get through?']] },
  anger: { belief:'If I do not fight back, I will be walked over.', protect:'Anger made you feel strong when you felt powerless.',
    themes:[['Anger was the language at home','We learn emotional habits by watching. If conflict was loud, anger can become the brain\'s default response to stress.','How was anger expressed in your home growing up?'],
            ['Boundaries that were not respected','When your "no" was ignored as a kid, the brain learns it has to push hard to be taken seriously.','Did you feel listened to when you said no or stood up for yourself as a kid?']] },
  craving: { belief:'I need something outside me to feel okay.', protect:'Food, screens or other comforts soothed you when nothing else did.',
    themes:[['Self-soothing alone','Children calm down with an adult\'s help. Without that, they find other ways, like food or screens, and the reward system learns them deeply.','When you were stressed or lonely as a kid, what did you do to feel better?'],
            ['Comfort used as a reward or fix','If treats or screens were the go-to fix for bad feelings, the brain links discomfort with reaching for something.','Were treats, food or screens used to cheer you up or reward you growing up?']] },
  overwhelm: { belief:'It is all on me.', protect:'Taking responsibility early kept things from falling apart.',
    themes:[['Growing up fast','Kids who looked after siblings, a parent, or the household often carry an "everything depends on me" alarm into adulthood.','Did you take on adult responsibilities early, like caring for someone or holding things together?'],
            ['Nobody to lean on','If asking for help was not an option, the brain learns to carry everything alone.','Growing up, did you feel you could ask for help when things got too much?']] },
  loneliness: { belief:'I do not really belong.', protect:'Keeping your distance protected you from being left out again.',
    themes:[['Moving or being left out','Frequent moves, exclusion or bullying can teach the brain that connection is fragile.','Were there times growing up when you felt left out or had to start over somewhere new?'],
            ['An emotionally distant home','When closeness was rare, the brain may not learn that others can be safe sources of comfort.','Did you feel emotionally close to the people you grew up with?']] },
  motivation: { belief:'Effort does not pay off.', protect:'Not caring protected you from disappointment.',
    themes:[['Effort that went unnoticed','If trying hard rarely led to recognition or change, the reward system learns that effort is not worth it.','Did your efforts tend to get noticed when you were younger?'],
            ['Being pushed rather than inspired','Motivation that always came from pressure can leave little drive of your own once the pressure is gone.','Were you mostly motivated by pressure from others, or by things you chose yourself?']] },
  comparison: { belief:'I am only okay if I am ahead.', protect:'Measuring yourself against others told you where you stood.',
    themes:[['Being compared to others','Comparison with siblings, cousins or classmates trains the brain to measure worth by ranking.','Were you compared to siblings, cousins or other kids growing up?'],
            ['Love linked to status','In some families or cultures, achievement and status signal worth, which keeps the comparison engine running.','How much did status or achievement matter in your family?']] },
  focus: { belief:'Something is wrong with how my mind works.', protect:'Drifting off was a way to escape things that felt boring or stressful.',
    themes:[['Attention differences that went unrecognised','Differences like ADHD are mostly genetic, not caused by upbringing. But being criticised for them as a kid can add a heavy layer of shame.','Were you told you were lazy, careless or not trying when you were younger?'],
            ['A noisy or chaotic environment','Growing up amid chaos can train attention to keep scanning rather than settle.','Was home a calm place to focus, or was there a lot going on?']] },
  grief: { belief:'Love leads to loss.', protect:'Holding back from closeness can feel like protection against more pain.',
    themes:[['Earlier losses that were not grieved','When a past loss was not given space, a new one can bring the old pain back with it.','Have there been earlier losses in your life that you never really got to grieve?']] }
};

const ABUSE = /abus(e|ed|ive)|hit me|beat me|molest|raped?\b|sexual(ly)? assault|touched me|neglect(ed)?\b|domestic violence|violent (dad|mom|mum|father|mother|parent)/i;

/* Goal obstacles by pattern: [name, when, brain, if-then, backup] */
const GOAL_OBS = {
  procrastination: ['The "I\'ll start tomorrow" loop','Starting a session when the task feels big or unclear','Your amygdala flags the task as unpleasant and the reward engine grabs a quicker hit instead.','If I notice myself delaying a session, then I will do just 2 minutes of it right away.','Shrink the next step until it feels almost silly, then do that.'],
  perfectionism: ['Polishing instead of progressing','Whenever work is "almost ready" to share','Your error detector (ACC) treats small flaws as threats, so finishing feels risky.','If I catch myself redoing something, then I will ship it at 85% and note one thing to improve next time.','Set a timer. When it rings, the version you have is the version you send.'],
  catastrophizing: ['Worst-case spirals after a setback','Right after a bad day or a slow week','One setback triggers a threat simulation that predicts total failure.','If I start predicting failure, then I will write down the most likely outcome and one next step.','Do a physiological sigh, then look at your progress ring, not your fears.'],
  anxiety: ['Avoiding the scary parts','Steps that involve other people, judgment or the unknown','Avoidance brings relief, and relief teaches the threat system to avoid again.','If I feel the urge to avoid a scary step, then I will say "I am excited" and do the first 5 minutes.','Break the scary step into a smaller version and do that first.'],
  rumination: ['Thinking about it instead of doing it','Evenings and quiet moments','The default mode network loves planning and replaying. It feels like progress without any action.','If I have been thinking about the goal for more than 10 minutes, then I will do one physical action toward it.','Write the thought down, pick one action, close the notebook.'],
  selfcriticism: ['Quitting after a slip','The day after you miss a session','Self-attack after a slip activates the threat system and makes quitting feel safer than trying again.','If I miss a day, then I will say "never miss twice" and do the smallest version tomorrow.','Do the self-compassion break, then restart small.'],
  imposter: ['Not feeling "ready" enough','Before visible steps: applying, sharing, asking','Your self-evaluation network says you have not earned it yet, so you wait.','If I feel like a fraud before a step, then I will list three pieces of evidence I can do it and take the step anyway.','Ask one trusted person what they see in you.'],
  craving: ['Easy dopamine stealing the time','When you are tired or bored, especially with your phone nearby','Fast rewards win the reward engine\'s vote over slow ones.','If I reach for my phone during goal time, then I will put it in another room for 25 minutes.','Surf the urge for 3 minutes. It peaks and passes.'],
  overwhelm: ['Taking on too much at once','Busy weeks when other demands pile up','Too many open loops overload working memory and the stress system takes over.','If my week gets packed, then I will drop to the minimum version of my goal instead of skipping it.','Brain-dump everything, then pick the one move for this goal.'],
  motivation: ['The motivation dip','Around the middle, when the starting buzz has faded','Dopamine rises with novelty and visible progress. The middle of a goal has neither.','If my motivation drops, then I will look at my progress ring and do a 5-minute version.','Add a fresh challenge or a surprise reward to restart the reward signal.'],
  lowmood: ['Low days wiping out the plan','Days when your mood is heavy','Low mood dampens the reward system, so goals feel pointless even when they are not.','If I wake up low, then I will do the 5-minute version and count it as a full win.','Walk outside for 10 minutes first. Action comes before motivation.'],
  focus: ['Distraction during work sessions','Any session longer than 20 minutes','Each switch leaves attention residue, and the mind-wandering network sneaks in.','If I start a session, then I will close every tab except one and set a 25-minute timer.','Go shorter: 15 minutes on, 3 off.'],
  comparison: ['Comparing your chapter 1 to their chapter 20','After scrolling or seeing other people\'s wins','Envy hits the ACC and makes your own progress feel small.','If I start comparing, then I will compare me now to me when I started this goal.','Mute the accounts that trigger it for the length of this goal.'],
  rejection: ['Avoiding steps that need other people','Asking for help, feedback or a yes','Social threat circuits overestimate how harshly people will react.','If I put off asking someone, then I will send the message within 10 minutes, imperfect.','People underestimate how much others like being asked for help.'],
  sleep: ['Running on empty','After short nights','Sleep loss weakens prefrontal control and makes the amygdala more reactive.','If I slept badly, then I will do the minimum version and protect tonight\'s sleep.','Move goal sessions earlier in the day, when you are fresh.']
};

/* Brain chemistry levers with evidence: [chemical, lever, how, why] */
const CHEM_PLAY = [
  ['Dopamine','Make progress visible','Tick off milestones here and mark every session, even tiny ones.','Dopamine responds to progress and better-than-expected results, and tracking progress improves goal attainment (Harkin et al., 2016).'],
  ['Dopamine','Surprise rewards','When you hit a milestone, Neura rolls for one of your rewards. You never know if you will get one.','Uncertain rewards drive stronger dopamine responses than guaranteed ones (Fiorillo, Tobler & Schultz, 2003).'],
  ['Noradrenaline','Real deadlines, short sprints','Give each milestone a date and work in 25-minute sprints with a clear finish line.','Moderate urgency raises alertness and focus. Too much tips into stress, the inverted U of arousal.'],
  ['Endorphins','Move before the hard part','Do 5 to 10 minutes of brisk movement right before a tough session.','Exercise releases endorphins and endocannabinoids that lift mood and make effort feel easier.'],
  ['Oxytocin','A progress buddy','Pick one person and send them a short progress update every week.','Reporting progress to others boosts goal attainment (Harkin et al., 2016), and social support helps buffer stress hormones (Heinrichs et al., 2003).'],
  ['Serotonin','Light, sleep, routine','Get daylight in the morning and keep a steady sleep time while you chase this.','Bright light and exercise are among the best-supported natural ways to support serotonin (Young, 2007).'],
  ['Cortisol','Stress as fuel, not fire','Before a hard step, tell yourself "this is my body getting ready". Schedule real rest days.','Reappraising stress as energy improves performance (Jamieson et al., 2012). Chronic stress without recovery wears down the prefrontal cortex.']
];
const GOAL_EX = ['Run a 5K without stopping','Read 12 books this year','Finish my side project this month','No phone in bed for 30 days','Study 1 hour every weekday','Save money every month'];

const CRISIS = /suicid|kill myself|end my life|want to die|wanna die|self[- ]?harm|hurt myself|cut myself|no reason to live|better off dead|don'?t want to (be alive|live|exist)|end it all/i;

return { REGIONS, PATTERNS, DISTORTIONS, TOOLS, GROUPS, EMOTIONS, COURSES, FACTS, LEVELS, GOALS, PROMPTS, CRISIS, ROOTS, ABUSE, GOAL_OBS, CHEM_PLAY, GOAL_EX };
})();
