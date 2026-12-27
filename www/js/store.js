/* Neura storage and accounts.
   Everything is saved on the device straight away, then synced to the person's own account in your free Supabase project
   (see js/config.js). People sign in with Apple, Google or an emailed 6-digit code; Supabase Auth handles all three.
   A device only ever holds one account's data: signing in as someone else clears what was there first.
   Inside Claude (the preview), the viewer's Claude account is the login and data syncs to their private Claude storage. */
window.Store = (() => {
  const CFG = window.NEURA_CONFIG || {};
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };
  // Internal storage keys. Never shown to users; changing them would lose saved data.
  const K = { state: 'dendra.state', entries: 'dendra.entries', session: 'dendra.session', draft: 'dendra.draft', pkce: 'dendra.pkce', pass: 'dendra.pass' };
  const inClaude = !!(window.claude && window.claude.use);
  const b64u = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  // one-time move of data from the app's earlier name
  try {
    if (!localStorage.getItem(K.state) && localStorage.getItem('neura.state')) {
      localStorage.setItem(K.state, localStorage.getItem('neura.state'));
      localStorage.setItem(K.entries, localStorage.getItem('neura.entries') || '[]');
      if (localStorage.getItem('neura.draft')) localStorage.setItem(K.draft, localStorage.getItem('neura.draft'));
    }
  } catch {}

  let host = null; // { get(): {S,E}, apply(S,E), defState() }
  const clone = o => JSON.parse(JSON.stringify(o));

  /* First sign-in on a device that already has its own progress: combine both instead of letting one overwrite the other. */
  function mergeStates(L, R, def) {
    const [base, other] = (R.xp || 0) >= (L.xp || 0) ? [R, L] : [L, R];
    const out = Object.assign(def, clone(base));
    const union = (a, b, key) => { const m = new Map(); [...(b || []), ...(a || [])].forEach(x => { if (x) m.set(key(x), x); }); return [...m.values()]; };
    out.goalList = union(base.goalList, other.goalList, x => x.id);
    out.roots = union(base.roots, other.roots, x => x.id);
    out.toolLog = union(base.toolLog, other.toolLog, x => x.id + x.ts).sort((a, b) => a.ts - b.ts);
    out.plans = union(base.plans, other.plans, x => x.s);
    for (const k of ['factsSeen', 'atlas', 'ach', 'rootFits', 'frozen']) out[k] = Object.assign({}, other[k], base[k]);
    for (const k of ['patternCount', 'regionHeat', 'labels']) { out[k] = Object.assign({}, base[k]); for (const [x, v] of Object.entries(other[k] || {})) out[k][x] = Math.max(out[k][x] || 0, v); }
    out.lessons = Object.assign({}, other.lessons, base.lessons); for (const [x, v] of Object.entries(other.lessons || {})) if (v === 'done') out.lessons[x] = 'done';
    out.days = Object.assign({}, other.days); for (const [k, d] of Object.entries(base.days || {})) out.days[k] = Object.assign({}, out.days[k], d, { acts: Math.max(d.acts || 0, (out.days[k] || {}).acts || 0) });
    for (const k of ['xp', 'best', 'quizOK', 'freezes']) out[k] = Math.max(base[k] || 0, other[k] || 0);
    const gb = (base.grow && base.grow.k) || '', go = (other.grow && other.grow.k) || '';
    if (go.length > gb.length) out.grow = clone(other.grow);
    out.name = base.name || other.name; out.onboarded = true; out.updated = Date.now();
    return out;
  }

  /* ---------------- Supabase (your own free project) ---------------- */
  const Cloud = {
    enabled: !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY) && CFG.ACCOUNTS !== false && !inClaude,
    url: String(CFG.SUPABASE_URL || '').replace(/\/+$/, ''),
    session: LS.get(K.session, null),
    status: 'off', lastSync: 0, error: '',
    q: new Map(), qProfile: null, timer: null, busy: false, listeners: [],
    on(fn) { this.listeners.push(fn); },
    emit() { this.listeners.forEach(f => { try { f(this); } catch {} }); },
    get signedIn() { return !!(this.session && this.session.access_token && this.session.user); },
    get email() { return this.session && this.session.user ? this.session.user.email : ''; },
    get uid() { return this.session && this.session.user ? this.session.user.id : ''; },
    get name() { return (this.session && this.session.user && this.session.user.name) || ''; },
    get provider() { return (this.session && this.session.user && this.session.user.provider) || ''; },
    get pending() { return this.q.size > 0 || !!this.qProfile; },
    setStatus(s, err = '') { this.status = s; this.error = err; this.emit(); },
    async raw(path, { method = 'GET', body, headers = {}, auth = true } = {}) {
      const h = Object.assign({ apikey: CFG.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, headers);
      if (auth && this.session) h.Authorization = 'Bearer ' + this.session.access_token;
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 15000);
      try {
        const r = await fetch(this.url + path, { method, headers: h, body: body == null ? undefined : JSON.stringify(body), signal: ctl.signal });
        const txt = await r.text(); let data = null; try { data = txt ? JSON.parse(txt) : null; } catch { data = txt; }
        if (!r.ok) { const e = new Error((data && (data.msg || data.message || data.error_description || data.error)) || ('HTTP ' + r.status)); e.status = r.status; throw e; }
        return data;
      } finally { clearTimeout(to); }
    },
    async api(path, opts = {}) {
      if (this.session && this.session.expires_at && Date.now() / 1000 > this.session.expires_at - 60) await this.refresh();
      try { return await this.raw(path, opts); }
      catch (e) { if (e.status === 401 && this.session) { await this.refresh(); return this.raw(path, opts); } throw e; }
    },
    saveSession(s) {
      if (!s || !s.access_token) return;
      const u = s.user || (this.session && this.session.user) || {}, m = u.user_metadata || {}, am = u.app_metadata || {};
      this.session = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600),
        user: { id: u.id, email: u.email || '', name: String(u.name || m.full_name || m.name || '').slice(0, 80), provider: u.provider || am.provider || '' } };
      LS.set(K.session, this.session);
    },
    async refresh() {
      if (!this.session || !this.session.refresh_token) throw new Error('signed out');
      try { const s = await this.raw('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: this.session.refresh_token }, auth: false }); this.saveSession(s); }
      catch (e) { if (e.status === 400 || e.status === 401) { this.session = null; LS.del(K.session); this.setStatus('signedout'); } throw e; }
    },
    async sendCode(email) { await this.raw('/auth/v1/otp', { method: 'POST', body: { email, create_user: true }, auth: false }); },
    async verify(email, token) {
      const s = await this.raw('/auth/v1/verify', { method: 'POST', body: { type: 'email', email, token }, auth: false });
      this.saveSession(s); return true;
    },
    /* Apple and Google: Supabase's OAuth with PKCE, so no secret ever sits in the app. */
    async oauthUrl(provider, redirect) {
      const v = b64u(crypto.getRandomValues(new Uint8Array(48)));
      const c = b64u(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))));
      LS.set(K.pkce, { v, provider, t: Date.now() });
      return `${this.url}/auth/v1/authorize?provider=${encodeURIComponent(provider)}&redirect_to=${encodeURIComponent(redirect)}&code_challenge=${c}&code_challenge_method=s256`;
    },
    // The provider sent the person back with ?code=... (or ?error=...). Returns null if the URL is not a sign-in return.
    parseReturn(url) {
      let u; try { u = new URL(url); } catch { return null; }
      const q = new URLSearchParams(u.search + '&' + u.hash.replace(/^#/, ''));
      if (q.get('code')) return { code: q.get('code') };
      if (q.get('error') || q.get('error_description')) return { error: q.get('error_description') || q.get('error') };
      return null;
    },
    async exchange(code) {
      const p = LS.get(K.pkce, null); LS.del(K.pkce);
      if (!p || !p.v || Date.now() - (p.t || 0) > 15 * 60e3) throw new Error('That sign-in took too long. Please try again.');
      const s = await this.raw('/auth/v1/token?grant_type=pkce', { method: 'POST', body: { auth_code: code, code_verifier: p.v }, auth: false });
      this.saveSession(s); return true;
    },
    /* After any sign-in: make sure this device holds only this account's data, then load the account. */
    async claim() {
      const uid = this.uid; if (!uid || !host) throw new Error('signed out');
      while (this.busy) await new Promise(r => setTimeout(r, 150));
      const { S } = host.get();
      if (S.owner && S.owner !== uid) host.reset();
      this.merge = true;
      if (!(await this.sync())) throw new Error(this.error || 'Could not reach your account.');
      host.own(uid);
      return true;
    },
    async signOut() {
      await this.flush(true);
      try { await this.raw('/auth/v1/logout', { method: 'POST' }); } catch {}
      this.session = null; LS.del(K.session); LS.del(K.pkce); this.q.clear(); this.qProfile = null; this.setStatus('signedout');
    },
    async deleteAccount() { await this.api('/rest/v1/rpc/delete_my_account', { method: 'POST', body: {} }); this.session = null; LS.del(K.session); this.q.clear(); this.qProfile = null; this.setStatus('off'); },
    async wipeRemote() {
      if (!this.signedIn) return; const uid = this.session.user.id;
      await this.api(`/rest/v1/entries?user_id=eq.${uid}`, { method: 'DELETE' });
      await this.api(`/rest/v1/profiles?user_id=eq.${uid}`, { method: 'DELETE' });
    },
    async pullAll(uid) {
      const rows = []; let from = 0;
      for (;;) {
        const page = await this.api(`/rest/v1/entries?select=id,data,u,deleted&user_id=eq.${uid}&order=id.asc&offset=${from}&limit=500`);
        rows.push(...(page || [])); if (!page || page.length < 500) break; from += 500;
      }
      return rows;
    },
    async sync() {
      if (!this.enabled || !this.signedIn || !host || this.busy) return false;
      this.busy = true; this.setStatus('syncing');
      try {
        const uid = this.session.user.id;
        const [prof] = (await this.api(`/rest/v1/profiles?select=state,u&user_id=eq.${uid}`)) || [];
        const rows = await this.pullAll(uid);
        let { S, E } = host.get(); let changed = false;
        if (prof && prof.state && this.merge && S.onboarded) { S = mergeStates(S, prof.state, host.defState()); changed = true; }
        else if (prof && prof.state && (prof.u || 0) > (S.updated || 0)) { S = Object.assign(host.defState(), clone(prof.state)); changed = true; }
        const map = Object.fromEntries(E.map(e => [e.id, e])), remote = {};
        for (const r of rows) {
          remote[r.id] = r;
          if (r.deleted) { if (map[r.id] && (map[r.id].u || 0) <= (r.u || 0)) { delete map[r.id]; changed = true; } continue; }
          if (!map[r.id] || (r.u || 0) > (map[r.id].u || 0)) { map[r.id] = clone(r.data); changed = true; }
        }
        for (const e of Object.values(map)) { const r = remote[e.id]; if (!r || (e.u || 0) > (r.u || 0)) this.q.set(e.id, { id: e.id, data: e, u: e.u || Date.now(), deleted: false }); }
        if (!prof || (S.updated || 0) > (prof.u || 0)) this.qProfile = { state: S, u: S.updated || Date.now() };
        if (changed) host.apply(S, Object.values(map).sort((a, b) => a.ts - b.ts));
        this.busy = false;
        await this.flush(true);
        this.merge = false; this.lastSync = Date.now(); this.setStatus('ok');
        return true;
      } catch (e) { this.busy = false; this.setStatus(navigator.onLine === false ? 'offline' : 'error', e.message); return false; }
    },
    putProfile(S) { if (!this.signedIn) return; this.qProfile = { state: clone(S), u: S.updated }; this.later(); },
    putEntry(e) { if (!this.signedIn) return; this.q.set(e.id, { id: e.id, data: clone(e), u: e.u, deleted: false }); this.later(); },
    delEntry(id) { if (!this.signedIn) return; this.q.set(id, { id, data: {}, u: Date.now(), deleted: true }); this.later(); },
    later() { clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 1500); },
    async flush(force) {
      if (!this.signedIn || (this.busy && !force)) return;
      const uid = this.session.user.id;
      try {
        if (this.qProfile) { const p = this.qProfile; this.qProfile = null; await this.api('/rest/v1/profiles', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: { user_id: uid, state: p.state, u: p.u } }); }
        if (this.q.size) {
          const batch = [...this.q.values()].slice(0, 200); batch.forEach(b => this.q.delete(b.id));
          await this.api('/rest/v1/entries', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: batch.map(b => ({ user_id: uid, id: b.id, data: b.data, u: b.u, deleted: b.deleted })) });
          if (this.q.size) return this.flush(force);
        }
        if (this.status !== 'ok') this.setStatus('ok');
        this.lastSync = Date.now();
      } catch (e) { this.setStatus(navigator.onLine === false ? 'offline' : 'error', e.message); }
    }
  };
  addEventListener('online', () => { if (Cloud.signedIn && host && host.get().S.owner === Cloud.uid) Cloud.sync(); });

  /* ---------------- Claude preview storage (only when running inside Claude) ---------------- */
  const Claude = {
    db: null, base: '', ready: false, q: new Map(), busy: false,
    async init() {
      try {
        const c = window.claude; if (!c || !c.use) return;
        const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
        if (!db || !user || !user.id) return;
        const uid = await user.id(); if (!uid) return;
        this.db = db; this.base = 'data/users/' + uid;
        const snap = await Promise.race([db.collection(this.base).get(), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 10000))]);
        const fresh = !(snap.metadata && snap.metadata.fromCache);
        const remote = {}; let prof = null;
        for (const d of (snap.docs || [])) { const v = d.data ? d.data() : null; if (!v) continue; const id = d.id || v.id; if (id === 'profile') prof = v; else if (id) remote[id] = v; }
        let { S, E } = host.get(); let changed = false;
        if (prof && prof.state && (prof.u || 0) > (S.updated || 0)) { S = Object.assign(host.defState(), clone(prof.state)); changed = true; }
        const map = Object.fromEntries(E.map(e => [e.id, e]));
        for (const id in remote) { const r = remote[id]; if (r.deleted) { if (map[id] && (map[id].u || 0) <= (r.u || 0)) { delete map[id]; changed = true; } continue; } if (!map[id] || (r.u || 0) > (map[id].u || 0)) { map[id] = clone(r); changed = true; } }
        if (fresh) { for (const e of Object.values(map)) if (!remote[e.id]) this.q.set(e.id, e); if (!prof && S.onboarded) this.q.set('profile', { state: S, u: S.updated }); }
        this.ready = true;
        if (changed) host.apply(S, Object.values(map).sort((a, b) => a.ts - b.ts));
        this.flush();
      } catch { /* stay local */ }
    },
    put(id, data) { if (!this.db) return; this.q.set(id, clone(data)); this.flush(); },
    async flush() {
      if (this.busy || !this.ready || !this.db) return; this.busy = true;
      while (this.q.size) { const [id, data] = this.q.entries().next().value; this.q.delete(id); try { await this.db.doc(this.base + '/' + id).set(Object.assign({ id }, data)); } catch {} }
      this.busy = false;
    },
    async wipe(ids) { if (!this.db) return; for (const id of ids) { try { await this.db.doc(this.base + '/' + id).delete(); } catch {} } }
  };

  /* ---------------- accounts: who is signed in on this device ---------------- */
  const Account = {
    // ACCOUNTS: false in config.js turns sign-in off and Neura runs on the device only.
    get required() { return CFG.ACCOUNTS !== false; },
    // 'claude': the claude.ai preview. 'cloud': Supabase accounts. 'none': sign-in not set up yet (development).
    get mode() { return inClaude ? 'claude' : Cloud.enabled ? 'cloud' : 'none'; },
    get providers() {
      const all = ['apple', 'google', 'email'];
      const p = Array.isArray(CFG.SIGN_IN_WITH) ? CFG.SIGN_IN_WITH.filter(x => all.includes(x)) : all;
      return p.length ? p : ['email'];
    },
    // true when this device shows the data of whoever is signed in
    ready(S) {
      if (!this.required) return true;
      if (this.mode === 'cloud') return Cloud.signedIn && S.owner === Cloud.uid;
      return !!LS.get(K.pass, null);
    },
    pass(kind) { LS.set(K.pass, kind); if (kind === 'claude') Claude.init(); },
    clearPass() { LS.del(K.pass); }
  };

  function wipeLocal() {
    [K.state, K.entries, K.draft].forEach(k => LS.del(k));
    try { localStorage.removeItem('neura.state'); localStorage.removeItem('neura.entries'); localStorage.removeItem('neura.draft'); } catch {}
  }

  return {
    LS, K, Cloud, Claude, Account, wipeLocal,
    bind(h) { host = h; },
    loadState(def) { return Object.assign(def, LS.get(K.state, {})); },
    loadEntries() { const v = LS.get(K.entries, []); return Array.isArray(v) ? v : []; },
    saveState(S) { LS.set(K.state, S); Cloud.putProfile(S); Claude.put('profile', { state: S, u: S.updated }); },
    saveEntries(E, changed) { const ok = LS.set(K.entries, E); if (changed) { Cloud.putEntry(changed); Claude.put(changed.id, changed); } return ok; },
    deleteEntry(E, id) { LS.set(K.entries, E); Cloud.delEntry(id); Claude.put(id, { id, deleted: true, u: Date.now() }); },
    async wipeAll(E) { await Promise.allSettled([Cloud.wipeRemote(), Claude.wipe(['profile', ...E.map(e => e.id)])]); wipeLocal(); },
    start() {
      Claude.init();
      if (Cloud.enabled && Cloud.signedIn) { if (host.get().S.owner === Cloud.uid) Cloud.sync(); }
      else Cloud.setStatus(Cloud.enabled ? 'signedout' : 'off');
    }
  };
})();
