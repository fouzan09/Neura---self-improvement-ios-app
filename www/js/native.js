/* Neura native bridge: uses Capacitor plugins inside the iOS/Android app, web APIs in a browser, and does nothing where neither exists. */
window.Native = (() => {
  const C = window.Capacitor;
  const isNative = !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform());
  const P = name => (isNative && C.Plugins && C.Plugins[name]) || null;
  const noop = () => {};

  function haptic(kind = 'light') {
    const H = P('Haptics');
    if (H) { H.impact({ style: kind === 'heavy' ? 'HEAVY' : kind === 'medium' ? 'MEDIUM' : 'LIGHT' }).catch(noop); return; }
    try { navigator.vibrate && navigator.vibrate(kind === 'heavy' ? 28 : 10); } catch {}
  }

  /* ---- daily reminders (local notifications, scheduled on the device) ---- */
  const RIDS = Array.from({ length: 14 }, (_, i) => 1001 + i);
  const canRemind = () => !!P('LocalNotifications');
  async function remindPermission() {
    const L = P('LocalNotifications'); if (!L) return false;
    try { let s = await L.checkPermissions(); if (s.display !== 'granted') s = await L.requestPermissions(); return s.display === 'granted'; } catch { return false; }
  }
  async function cancelReminders() {
    const L = P('LocalNotifications'); if (!L) return;
    try { await L.cancel({ notifications: RIDS.map(id => ({ id })) }); } catch {}
  }
  /* items: [{ at: Date, title, body }] up to 14 */
  async function scheduleReminders(items) {
    const L = P('LocalNotifications'); if (!L) return false;
    await cancelReminders();
    const n = items.slice(0, RIDS.length).map((x, i) => ({ id: RIDS[i], title: x.title, body: x.body, schedule: { at: x.at, allowWhileIdle: true }, smallIcon: 'ic_stat_icon', iconColor: '#8f7cff' }));
    if (!n.length) return true;
    try { await L.schedule({ notifications: n }); return true; } catch { return false; }
  }

  /* ---- share / export ---- */
  async function share(text, title) {
    const S = P('Share');
    if (S) { await S.share({ title, text, dialogTitle: title }); return true; }
    if (navigator.share) { await navigator.share({ title, text }); return true; }
    return false;
  }

  /* ---- voice input: Capacitor plugin, Claude preview, or the browser's own speech recognition ---- */
  function voice() {
    const SR = P('SpeechRecognition');
    if (SR) {
      let last = '', subs = [];
      return {
        kind: 'native',
        async available() { try { return !!(await SR.available()).available; } catch { return false; } },
        async start(onPartial, onFinal, onState) {
          const perm = await SR.requestPermissions().catch(() => null);
          if (perm && perm.speechRecognition && perm.speechRecognition !== 'granted') { const e = new Error('not granted'); e.code = 'not_granted'; throw e; }
          last = ''; subs.forEach(s => s && s.remove && s.remove()); subs = [];
          subs.push(await SR.addListener('partialResults', d => { const m = d && d.matches && d.matches[0]; if (m) { last = m; onPartial(m); } }));
          subs.push(await SR.addListener('listeningState', d => { if (d && d.status === 'stopped') { if (last) onFinal(last); last = ''; onState('idle'); } }));
          onState('listening');
          SR.start({ language: navigator.language || 'en-US', partialResults: true, popup: false, maxResults: 1 }).catch(() => onState('idle'));
        },
        async stop() { try { await SR.stop(); } catch {} }
      };
    }
    const W = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (W && !(window.claude && window.claude.use)) {
      let rec = null;
      return {
        kind: 'web',
        async available() { return true; },
        async start(onPartial, onFinal, onState) {
          rec = new W(); rec.lang = navigator.language || 'en-US'; rec.interimResults = true; rec.continuous = true;
          rec.onresult = ev => { let fin = '', tmp = ''; for (let i = ev.resultIndex; i < ev.results.length; i++) { const r = ev.results[i]; if (r.isFinal) fin += r[0].transcript; else tmp += r[0].transcript; } if (fin) onFinal(fin.trim()); else if (tmp) onPartial(tmp.trim()); };
          rec.onend = () => onState('idle'); rec.onerror = ev => onState(ev.error === 'not-allowed' ? 'denied' : 'idle');
          rec.start(); onState('listening');
        },
        async stop() { try { rec && rec.stop(); } catch {} }
      };
    }
    return null;
  }

  /* ---- read aloud ---- */
  function speech() {
    if (!('speechSynthesis' in window)) return null;
    let lineCb = null;
    return {
      speak(input, opts = {}) {
        const lines = Array.isArray(input) ? input : [{ text: String(input), rate: opts.rate }];
        speechSynthesis.cancel();
        return new Promise(res => {
          lines.forEach((l, i) => {
            const u = new SpeechSynthesisUtterance(typeof l === 'string' ? l : l.text);
            u.rate = (l.rate || opts.rate || 1) * 0.95; u.lang = navigator.language || 'en-US';
            u.onstart = () => lineCb && lineCb({ line: i });
            if (i === lines.length - 1) u.onend = u.onerror = () => res();
            speechSynthesis.speak(u);
          });
        });
      },
      stop() { try { speechSynthesis.cancel(); } catch {} },
      onLine(fn) { lineCb = fn; }
    };
  }

  function boot() {
    const SB = P('StatusBar'); if (SB) { SB.setStyle({ style: 'DARK' }).catch(noop); if (C.getPlatform() === 'android') { SB.setBackgroundColor({ color: '#0a0a1c' }).catch(noop); SB.setOverlaysWebView({ overlay: false }).catch(noop); } }
    const SP = P('SplashScreen'); if (SP) setTimeout(() => SP.hide().catch(noop), 250);
    const K = P('Keyboard'); if (K && K.setAccessoryBarVisible) K.setAccessoryBarVisible({ isVisible: false }).catch(noop);
  }

  /* ---- sign in with Apple or Google: a secure browser sheet in the iPhone/Android app, a normal redirect on the web ---- */
  async function openAuth(url) {
    const B = P('Browser');
    if (B) { await B.open({ url }); return 'sheet'; }
    location.assign(url); return 'redirect';
  }
  // fn(url) when the provider sends the person back to the app; fn(null) when they close the sheet without finishing
  function onAuthReturn(fn) {
    const A = P('App'), B = P('Browser');
    if (A) A.addListener('appUrlOpen', ({ url }) => { if (/^[a-z0-9.+-]+:\/\/auth\b/i.test(url || '')) { B && B.close().catch(noop); fn(url); } });
    if (B) B.addListener('browserFinished', () => fn(null));
  }

  return { isNative, platform: isNative ? C.getPlatform() : 'web', haptic, canRemind, remindPermission, scheduleReminders, cancelReminders, share, voice, speech, boot, openAuth, onAuthReturn };
})();
