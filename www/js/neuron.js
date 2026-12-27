/* Neura living neuron: a 3D dendritic tree that grows one branch per action.
   Each branch is coloured by what grew it; signals pulse outward from the cell body;
   the whole cell dims a little when you have been away (synaptic pruning) and revives when you return. */
window.Neuron = (() => {
  const T = window.THREE;
  if (!T) return null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* kind letter -> colour. t talk, o tool, l lesson, g goal, m mood check-in, f fact, r origin story, b full bloom, s starting cell */
  const KIND = { t: '#a493ff', o: '#5ff2cf', l: '#ffbf73', g: '#ff7eb0', m: '#7cc4ff', f: '#ffe08a', r: '#e0a8ff', b: '#a8ffe0', s: '#b9b0f0' };
  const KEYS = Object.keys(KIND);
  const KI = Object.fromEntries(KEYS.map((k, i) => [k, i]));
  const MAXB = 300;

  const VS = `
    attribute vec3 aAnchor; attribute float aBirth; attribute float aT0; attribute float aT1; attribute float aDist; attribute float aKind;
    uniform float uShown;
    varying vec3 vN; varying vec3 vV; varying float vDist; varying float vNew; varying float vKind;
    void main(){
      float g = 1.0;
      if (aBirth >= 0.0) { float f = uShown - aBirth; g = clamp((f - aT0) / max(aT1 - aT0, 0.001), 0.0, 1.0); }
      vec3 pos = aAnchor + (position - aAnchor) * g;
      vNew = aBirth >= 0.0 ? 1.0 - clamp((uShown - aBirth - 1.0) / 2.5, 0.0, 1.0) : 0.0;
      vKind = aKind; vDist = aDist;
      vec4 mv = modelViewMatrix * vec4(pos, 1.0);
      vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`;
  const FS = `
    uniform vec3 uCols[${KEYS.length}]; uniform float uTime; uniform float uVital;
    varying vec3 vN; varying vec3 vV; varying float vDist; varying float vNew; varying float vKind;
    void main(){
      vec3 c = uCols[0];
      for (int i = 0; i < ${KEYS.length}; i++) { if (abs(float(i) - vKind) < 0.5) c = uCols[i]; }
      c = mix(vec3(0.6, 0.55, 0.97), c, 0.6);
      float fr = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.5);
      float wave = abs(fract(vDist * 0.75 - uTime * 0.42) - 0.5);
      float pulse = smoothstep(0.09, 0.0, wave);
      float life = 0.42 + 0.58 * uVital;
      vec3 col = (c * (0.5 + 0.8 * fr) + vec3(0.12, 0.1, 0.2) * fr) * life + vec3(1.0, 0.98, 0.95) * pulse * 0.5 * uVital + c * vNew * (0.8 + 0.4 * sin(uTime * 4.0));
      gl_FragColor = vec4(col, 1.0);
    }`;
  const PVS = `
    attribute float aBirth; attribute float aKind; attribute float aPhase; attribute float aSize;
    uniform float uShown; uniform float uTime; uniform float uScale; uniform float uVital;
    varying float vKind; varying float vA;
    void main(){
      float f = aBirth < 0.0 ? 1.0 : clamp((uShown - aBirth - 0.75) * 4.0, 0.0, 1.0);
      float fresh = aBirth < 0.0 ? 0.0 : 1.0 - clamp((uShown - aBirth - 1.0) / 2.5, 0.0, 1.0);
      float tw = 0.6 + 0.4 * sin(uTime * (1.3 + aPhase) + aPhase * 40.0);
      vKind = aKind; vA = f * tw * (0.45 + 0.55 * uVital) + fresh * 0.6;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = uScale * aSize * f * (1.0 + fresh * 1.6) * (0.75 + 0.25 * tw) / -mv.z;
      gl_Position = projectionMatrix * mv;
    }`;
  const PFS = `
    uniform vec3 uCols[${KEYS.length}];
    varying float vKind; varying float vA;
    void main(){
      vec3 c = uCols[0];
      for (int i = 0; i < ${KEYS.length}; i++) { if (abs(float(i) - vKind) < 0.5) c = uCols[i]; }
      float d = length(gl_PointCoord - 0.5);
      float m = smoothstep(0.5, 0.0, d); m *= m;
      gl_FragColor = vec4((c + vec3(0.25)) * m * vA, m * vA);
    }`;

  let renderer, scene, camera, root, tubeMesh, tubeMat, ptsObj, ptsMat, somaMat, glowSpr, dust, mounted = null;
  let running = false, visible = true, kinds = '', seed = 7, shown = 0, target = 0, vital = 1, vitalT = 1, tapCb = null;
  let rotY = 0.4, rotX = 0.1, velY = 0, dragging = false, lastX = 0, lastY = 0, moved = 0, spin = 0, lastT = performance.now();
  const t0 = performance.now();

  function rng(s) { let x = (s >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  const V = (x, y, z) => new T.Vector3(x, y, z);

  /* ---------- tree growth (deterministic from seed + kinds string) ---------- */
  function buildTree(n) {
    const R = rng(seed * 2654435761 + 97);
    const nodes = [{ p: V(0, 0, 0), d: V(0, 1, 0), depth: -1, dist: 0, kids: 0, tip: false, soma: true }];
    const segs = [], tips = [], spines = [];
    function branch(pi, dir, len, depth, birth, kind) {
      const par = nodes[pi]; par.kids++; par.tip = false;
      let p = par.p.clone(), d = dir.clone().normalize(), dist = par.dist;
      const nseg = 4, step = len / nseg, bend = V(R() - .5, R() - .5, R() - .5).multiplyScalar(0.9 / nseg);
      const r0 = depth === 0 ? 0.04 : Math.max(0.0042, 0.024 * Math.pow(0.74, depth - 1)), r1 = Math.max(0.003, r0 * 0.55);
      let last = pi;
      for (let k = 0; k < nseg; k++) {
        d.add(bend).normalize();
        let q = p.clone().addScaledVector(d, step);
        if (q.length() > 1.32) { d.addScaledVector(q.clone().normalize(), -0.75).normalize(); q = p.clone().addScaledVector(d, step); }
        if (q.y < -0.75) { d.y = Math.abs(d.y) * 0.6 + 0.2; d.normalize(); q = p.clone().addScaledVector(d, step); }
        const ra = r0 + (r1 - r0) * (k / nseg), rb = r0 + (r1 - r0) * ((k + 1) / nseg);
        segs.push({ a: p.clone(), b: q.clone(), ra, rb, birth, t0: k / nseg, t1: (k + 1) / nseg, d0: dist, d1: dist + step, kind });
        dist += step;
        nodes.push({ p: q.clone(), d: d.clone(), depth, dist, kids: k < nseg - 1 ? 1 : 0, tip: k === nseg - 1, birth, kind });
        last = nodes.length - 1; p = q;
        if (k < nseg - 1 && R() < 0.5) tips.push({ p: q.clone(), birth, kind, size: 4 + R() * 3 });
      }
      tips.push({ p: p.clone(), birth, kind, size: Math.max(9, 26 * Math.pow(0.8, depth)) });
      return last;
    }
    function turn(d, minA, maxA) {
      const ax = V(R() - .5, R() - .5, R() - .5).cross(d).normalize();
      return d.clone().applyAxisAngle(ax, minA + R() * (maxA - minA));
    }
    // the starting cell: one apical dendrite up, basal dendrites around
    const base = [[0, 1, 0.05, 1.0], [0.95, 0.35, 0.4, 0.62], [-0.9, 0.4, -0.35, 0.62], [0.35, 0.15, -1, 0.55], [-0.45, 0.2, 0.95, 0.55], [0.8, -0.35, -0.5, 0.45], [-0.75, -0.3, 0.45, 0.45]];
    base.forEach(([x, y, z, l]) => branch(0, V(x, y, z), l, 0, -1, KI.s));
    // apical tuft
    { const top = nodes.filter(nd => nd.tip && nd.p.y > 0.8)[0]; if (top) { const i = nodes.indexOf(top); branch(i, turn(top.d, .5, .8), .4, 1, -1, KI.s); branch(i, turn(top.d, .5, .8), .36, 1, -1, KI.s); } }
    // one branch (or spine) per action
    for (let e = 0; e < n; e++) {
      const kind = KI[kinds[e]] ?? KI.t;
      if (e < MAXB) {
        let tot = 0; const w = nodes.map(nd => { if (nd.soma) return 0; const x = (nd.tip ? 2.4 : 0.7) * (nd.kids < 2 ? 1 : 0.12) * (nd.depth < 4 ? 1 : nd.depth < 6 ? 0.35 : 0.05) * (nd.p.length() > 1.2 ? 0.25 : 1); tot += x; return x; });
        let r = R() * tot, pi = 1; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) { pi = i; break; } }
        const par = nodes[pi], out = par.p.clone().normalize();
        const dir = turn(par.d.clone().addScaledVector(out, 0.45).normalize(), 0.35, 0.95);
        const depth = Math.max(1, par.depth + 1);
        branch(pi, dir, (0.42 * Math.pow(0.84, depth) + 0.12 * R()) * 1.1, depth, e, kind);
      } else {
        const s = segs[7 * 4 + Math.floor(R() * (segs.length - 28))] || segs[Math.floor(R() * segs.length)];
        const u = R(), p = s.a.clone().lerp(s.b, u).add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(0.05));
        spines.push({ p, birth: e, kind, size: 7 });
      }
    }
    return { segs, tips: tips.concat(spines) };
  }

  /* ---------- geometry ---------- */
  function tubeGeometry(segs) {
    const S = 6, nv = segs.length * S * 2;
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), anc = new Float32Array(nv * 3);
    const bir = new Float32Array(nv), ta = new Float32Array(nv), tb = new Float32Array(nv), dis = new Float32Array(nv), kin = new Float32Array(nv);
    const idx = new Uint32Array(segs.length * S * 6);
    const ax = V(0, 0, 0), u = V(0, 0, 0), w = V(0, 0, 0), tmp = V(0, 0, 0), n = V(0, 0, 0);
    let v = 0, ii = 0;
    segs.forEach(s => {
      ax.subVectors(s.b, s.a).normalize();
      tmp.set(Math.abs(ax.y) < 0.9 ? 0 : 1, Math.abs(ax.y) < 0.9 ? 1 : 0, 0);
      u.crossVectors(ax, tmp).normalize(); w.crossVectors(ax, u).normalize();
      const v0 = v;
      for (let ring = 0; ring < 2; ring++) {
        const c = ring ? s.b : s.a, r = ring ? s.rb : s.ra;
        for (let k = 0; k < S; k++) {
          const ang = (k / S) * Math.PI * 2;
          n.copy(u).multiplyScalar(Math.cos(ang)).addScaledVector(w, Math.sin(ang));
          pos[v * 3] = c.x + n.x * r; pos[v * 3 + 1] = c.y + n.y * r; pos[v * 3 + 2] = c.z + n.z * r;
          nor[v * 3] = n.x; nor[v * 3 + 1] = n.y; nor[v * 3 + 2] = n.z;
          anc[v * 3] = s.a.x; anc[v * 3 + 1] = s.a.y; anc[v * 3 + 2] = s.a.z;
          bir[v] = s.birth; ta[v] = s.t0; tb[v] = s.t1; dis[v] = ring ? s.d1 : s.d0; kin[v] = s.kind;
          v++;
        }
      }
      for (let k = 0; k < S; k++) {
        const a = v0 + k, b = v0 + (k + 1) % S, c = v0 + S + k, d = v0 + S + (k + 1) % S;
        idx[ii++] = a; idx[ii++] = c; idx[ii++] = b; idx[ii++] = b; idx[ii++] = c; idx[ii++] = d;
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    g.setAttribute('aAnchor', new T.BufferAttribute(anc, 3));
    g.setAttribute('aBirth', new T.BufferAttribute(bir, 1));
    g.setAttribute('aT0', new T.BufferAttribute(ta, 1));
    g.setAttribute('aT1', new T.BufferAttribute(tb, 1));
    g.setAttribute('aDist', new T.BufferAttribute(dis, 1));
    g.setAttribute('aKind', new T.BufferAttribute(kin, 1));
    g.setIndex(new T.BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    return g;
  }
  function pointGeometry(pts) {
    const n = pts.length, pos = new Float32Array(n * 3), bir = new Float32Array(n), kin = new Float32Array(n), ph = new Float32Array(n), sz = new Float32Array(n);
    pts.forEach((p, i) => { pos[i * 3] = p.p.x; pos[i * 3 + 1] = p.p.y; pos[i * 3 + 2] = p.p.z; bir[i] = p.birth; kin[i] = p.kind; ph[i] = (i * 0.618) % 1; sz[i] = p.size; });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('aBirth', new T.BufferAttribute(bir, 1));
    g.setAttribute('aKind', new T.BufferAttribute(kin, 1));
    g.setAttribute('aPhase', new T.BufferAttribute(ph, 1));
    g.setAttribute('aSize', new T.BufferAttribute(sz, 1));
    return g;
  }
  function glowTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.2, 'rgba(255,255,255,.55)'); gr.addColorStop(.5, 'rgba(255,255,255,.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }

  function rebuild() {
    if (!root) return;
    if (tubeMesh) { root.remove(tubeMesh); tubeMesh.geometry.dispose(); }
    if (ptsObj) { root.remove(ptsObj); ptsObj.geometry.dispose(); }
    const tr = buildTree(kinds.length);
    tubeMesh = new T.Mesh(tubeGeometry(tr.segs), tubeMat); tubeMesh.frustumCulled = false; root.add(tubeMesh);
    ptsObj = new T.Points(pointGeometry(tr.tips), ptsMat); ptsObj.frustumCulled = false; root.add(ptsObj);
  }

  function build(el) {
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
    catch (e) { renderer = null; throw e; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'neuron-canvas';
    renderer.domElement.setAttribute('aria-label', 'Your neuron. Drag to turn it, tap to see what grew it.');
    renderer.domElement.setAttribute('role', 'img');
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(38, 1, 0.1, 50);
    root = new T.Group(); root.position.y = -0.05; scene.add(root);
    const cols = KEYS.map(k => new T.Color(KIND[k]));
    tubeMat = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { uCols: { value: cols }, uTime: { value: 0 }, uVital: { value: 1 }, uShown: { value: 0 } } });
    ptsMat = new T.ShaderMaterial({ vertexShader: PVS, fragmentShader: PFS, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { uCols: { value: cols }, uTime: { value: 0 }, uShown: { value: 0 }, uScale: { value: 5 }, uVital: { value: 1 } } });
    // cell body
    somaMat = new T.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uVital: { value: 1 } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'uniform float uTime; uniform float uVital; varying vec3 vN; varying vec3 vV; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float beat = 0.85 + 0.15 * sin(uTime * 2.2); vec3 core = vec3(1.0, 0.97, 1.0); vec3 rim = vec3(0.56, 0.48, 1.0); vec3 c = mix(rim, core, pow(f, 2.2)) * beat * (0.55 + 0.45 * uVital); gl_FragColor = vec4(c, 1.0); }'
    });
    const soma = new T.Mesh(new T.SphereGeometry(0.17, 40, 28), somaMat); soma.scale.set(1, 1.18, 1); root.add(soma);
    const tex = glowTexture();
    glowSpr = new T.Sprite(new T.SpriteMaterial({ map: tex, color: new T.Color('#8f7cff'), transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }));
    glowSpr.scale.set(1.5, 1.5, 1); root.add(glowSpr);
    // axon with myelin
    const ax = [];
    const curve = new T.CatmullRomCurve3([V(0, -0.15, 0), V(0.04, -0.6, 0.05), V(0.18, -1.15, 0.02), V(0.12, -1.7, -0.08)]);
    const ap = curve.getPoints(16);
    for (let i = 0; i < ap.length - 1; i++) ax.push({ a: ap[i], b: ap[i + 1], ra: 0.032 - i * 0.0012, rb: 0.032 - (i + 1) * 0.0012, birth: -1, t0: 0, t1: 1, d0: -i * 0.1, d1: -(i + 1) * 0.1, kind: KI.s });
    const axon = new T.Mesh(tubeGeometry(ax), tubeMat); axon.frustumCulled = false; root.add(axon);
    const myel = new T.MeshBasicMaterial({ color: new T.Color('#7b6ff0'), transparent: true, opacity: 0.38, blending: T.AdditiveBlending, depthWrite: false });
    for (let i = 3; i < 15; i += 3) { const m = new T.Mesh(T.CapsuleGeometry ? new T.CapsuleGeometry(0.042, 0.12, 4, 10) : new T.CylinderGeometry(0.042, 0.042, 0.17, 10), myel); m.position.copy(ap[i]); m.lookAt(ap[i + 1]); m.rotateX(Math.PI / 2); root.add(m); }
    // drifting dust: neurotransmitter-like particles
    const dn = reduce ? 80 : 220, dpos = new Float32Array(dn * 3), R = rng(42);
    for (let i = 0; i < dn; i++) { const r = 1.2 + R() * 1.8, th = R() * Math.PI * 2, ph = Math.acos(2 * R() - 1); dpos[i * 3] = r * Math.sin(ph) * Math.cos(th); dpos[i * 3 + 1] = r * Math.cos(ph) * 0.8; dpos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th); }
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dpos, 3));
    dust = new T.Points(dg, new T.PointsMaterial({ map: tex, size: 0.06, color: new T.Color('#b9b0ff'), transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false }));
    scene.add(dust);
    rebuild();
    const cv = renderer.domElement;
    cv.addEventListener('pointerdown', e => { dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY; velY = 0; });
    addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      velY = dx * 0.008; rotY += velY; rotX = Math.max(-0.5, Math.min(0.6, rotX + dy * 0.004));
    });
    addEventListener('pointerup', () => { if (dragging && moved < 8 && tapCb) tapCb(); dragging = false; });
    addEventListener('pointercancel', () => { dragging = false; });
    new ResizeObserver(resize).observe(cv);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) loop(); }).observe(cv);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
  }

  function resize() {
    if (!renderer || !mounted) return;
    const w = mounted.clientWidth || 300, h = mounted.clientHeight || 300;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const dist = Math.max(4.9, 3.9 / Math.min(1.15, camera.aspect));
    camera.position.set(0, 0.25, dist); camera.lookAt(0, 0.05, 0);
    camera.updateProjectionMatrix();
    ptsMat.uniforms.uScale.value = h * 0.0105 * Math.min(devicePixelRatio || 1, 2);
  }

  function loop() {
    if (running || !renderer) return;
    running = true; lastT = performance.now();
    const step = () => {
      if (!visible || document.hidden || !mounted || !mounted.isConnected) { running = false; return; }
      frame(); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function frame() {
    const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000), t = (now - t0) / 1000; lastT = now;
    if (shown < target) shown = Math.min(target, shown + dt / (reduce ? 0.2 : 1.5));
    vital += (vitalT - vital) * Math.min(1, dt * 1.5);
    tubeMat.uniforms.uTime.value = t; tubeMat.uniforms.uShown.value = shown; tubeMat.uniforms.uVital.value = vital;
    ptsMat.uniforms.uTime.value = t; ptsMat.uniforms.uShown.value = shown; ptsMat.uniforms.uVital.value = vital;
    somaMat.uniforms.uTime.value = t; somaMat.uniforms.uVital.value = vital;
    glowSpr.material.opacity = (0.55 + 0.25 * Math.sin(t * 2.2)) * (0.5 + 0.5 * vital);
    if (!dragging) {
      if (spin > 0.0005) { rotY += spin; spin *= 0.97; }
      else if (!reduce) { velY *= 0.94; rotY += velY + dt * 0.16; }
      rotX += (0.1 - rotX) * 0.01;
    }
    root.rotation.set(rotX, rotY, 0);
    dust.rotation.y = t * 0.02; dust.rotation.x = Math.sin(t * 0.1) * 0.05;
    renderer.render(scene, camera);
  }

  function mount(el) {
    if (!el) return;
    mounted = el;
    if (!renderer) build(el);
    if (renderer.domElement.parentNode !== el) el.prepend(renderer.domElement);
    resize(); loop();
  }

  /* kindsStr: one letter per action, oldest first. opts.animate grows the newest branch; opts.vital 0..1 */
  function set(kindsStr, sd, opts = {}) {
    const changed = kindsStr !== kinds || sd !== seed;
    kinds = kindsStr || ''; seed = sd || 7;
    if (changed) rebuild();
    if (opts.animate && kinds.length) { shown = Math.max(0, kinds.length - 1); target = kinds.length; if (!reduce) spin = 0.05; }
    else { shown = target = kinds.length; }
    if (opts.vital != null) { vitalT = Math.max(0.3, Math.min(1, opts.vital)); if (opts.revive) vital = vitalT * 0.5; }
    loop();
  }

  return { mount, set, onTap(fn) { tapCb = fn; }, colors: KIND };
})();
