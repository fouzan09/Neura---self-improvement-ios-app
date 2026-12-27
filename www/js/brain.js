/* Neura 3D brain: procedural cortex, deep structures, neuron sparkle, signal pulses. */
window.Brain = (() => {
  const T = window.THREE;
  if (!T) return null;
  const R = ND.REGIONS;
  const IDX = Object.fromEntries(R.map((r, i) => [r.id, i]));
  const N = R.length;

  /* ---- noise (improved Perlin) ---- */
  const P = new Uint8Array(512);
  { const p = []; for (let i = 0; i < 256; i++) p[i] = i;
    let s = 1337; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + t * (b - a);
  const grad = (h, x, y, z) => { const u = (h & 15) < 8 ? x : y, v = (h & 15) < 4 ? y : ((h & 15) === 12 || (h & 15) === 14) ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
  function noise(x, y, z) {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
    const u = fade(x), v = fade(y), w = fade(z);
    const A = P[X] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, B = P[X + 1] + Y, BA = P[B] + Z, BB = P[B + 1] + Z;
    return lerp(lerp(lerp(grad(P[AA], x, y, z), grad(P[BA], x - 1, y, z), u), lerp(grad(P[AB], x, y - 1, z), grad(P[BB], x - 1, y - 1, z), u), v),
      lerp(lerp(grad(P[AA + 1], x, y, z - 1), grad(P[BA + 1], x - 1, y, z - 1), u), lerp(grad(P[AB + 1], x, y - 1, z - 1), grad(P[BB + 1], x - 1, y - 1, z - 1), u), v), w);
  }

  /* ---- shaders ---- */
  const VS = `
    attribute float aRegion; attribute float aDisp;
    uniform float uAct[${N}];
    varying vec3 vN; varying vec3 vV; varying float vA; varying float vD; varying float vY;
    void main(){
      float a = 0.0;
      for (int i = 0; i < ${N}; i++) { if (abs(float(i) - aRegion) < 0.5) a = uAct[i]; }
      vA = a; vD = aDisp;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
      vY = position.y * 1.3 + position.z * 0.4;
      gl_Position = projectionMatrix * mv;
    }`;
  const FS = `
    uniform vec3 uBase; uniform vec3 uRim; uniform vec3 uHot; uniform vec3 uPeak;
    uniform float uTime; uniform float uScan; uniform float uFold; uniform float uDim;
    varying vec3 vN; varying vec3 vV; varying float vA; varying float vD; varying float vY;
    void main(){
      vec3 n = normalize(vN);
      float f = 1.0 - abs(dot(n, normalize(vV)));
      float fr = pow(f, 2.2);
      float g = smoothstep(0.0, uFold, vD);
      float dif = max(dot(n, normalize(vec3(0.45, 0.75, 0.55))), 0.0);
      vec3 col = uBase * (0.2 + 0.8 * g) * (0.35 + 0.85 * dif) + uRim * fr * 0.75;
      float pulse = 0.78 + 0.22 * sin(uTime * 3.2 + vY * 5.0);
      float a = clamp(vA * pulse, 0.0, 1.0);
      vec3 hot = mix(uHot, uPeak, smoothstep(0.75, 1.0, vA));
      col = mix(col, hot * (0.62 + 0.3 * g + 0.25 * fr), a);
      float band = smoothstep(0.06, 0.0, abs(fract(vY * 0.45 - uTime * 0.35) - 0.5)) * uScan;
      col += uRim * band * 0.9;
      float alpha = clamp((0.3 + 0.12 * dif + fr * 0.6) * (1.0 - uDim) + a * 0.6 + band * 0.5, 0.0, 1.0);
      gl_FragColor = vec4(col, alpha);
    }`;
  const PVS = `
    attribute float aRegion; attribute float aPhase;
    uniform float uAct[${N}]; uniform float uTime; uniform float uSize;
    varying float vA; varying float vTw;
    void main(){
      float a = 0.0;
      for (int i = 0; i < ${N}; i++) { if (abs(float(i) - aRegion) < 0.5) a = uAct[i]; }
      vA = a; vTw = 0.55 + 0.45 * sin(uTime * (1.5 + aPhase) + aPhase * 30.0);
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = uSize * (1.0 + a * 1.1) * (0.6 + 0.4 * vTw) / -mv.z;
      gl_Position = projectionMatrix * mv;
    }`;
  const PFS = `
    uniform vec3 uRim; uniform vec3 uHot; uniform float uDim;
    varying float vA; varying float vTw;
    void main(){
      vec2 c = gl_PointCoord - 0.5; float d = length(c);
      float m = smoothstep(0.5, 0.0, d);
      vec3 col = mix(uRim, uHot, clamp(vA * 1.2, 0.0, 1.0));
      gl_FragColor = vec4(col * m, m * (0.35 + 0.65 * vTw) * (0.55 + vA) * (1.0 - uDim * 0.8));
    }`;

  const C = {
    base: new T.Color('#5546c9'), rim: new T.Color('#c3b9ff'), hot: new T.Color('#ff7eb0'), peak: new T.Color('#ffc27a'),
    deepIdle: new T.Color('#4c41a6')
  };

  let renderer, scene, camera, root, cortexMat, ptsMat, deep = [], glowTex, sparks, sparkGeo, mounted = null;
  let target = new Float32Array(N), act = new Float32Array(N), scanOn = 0, scanTarget = 0, t0 = performance.now();
  let rotY = -1.25, rotX = 0.14, velY = 0, velX = 0, zoom = 1, dragging = false, lastX = 0, lastY = 0, moved = 0, auto = true;
  let spinBoost = 0, pickCb = null, visible = true, running = false, pinch = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shells = [];

  function makeGlow() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  }

  function surfaceRegion(x, y, z) {
    let best = 0, bd = 1e9; const ax = Math.abs(x);
    for (let i = 0; i < N; i++) { const r = R[i]; if (r.kind !== 'surface') continue;
      const d = (ax - r.pos[0]) ** 2 + (y - r.pos[1]) ** 2 + (z - r.pos[2]) ** 2; if (d < bd) { bd = d; best = i; } }
    return best;
  }

  function hemisphere(side) {
    const g = new T.SphereGeometry(1, 150, 104);
    const pos = g.attributes.position, n = pos.count;
    const reg = new Float32Array(n), disp = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const nz = noise(x * 3.1 + side * 7, y * 3.1, z * 3.1), n2 = noise(x * 6.3, y * 6.3 + 11, z * 6.3);
      const f = Math.pow(Math.abs(nz), 0.55) * 0.75 + Math.pow(Math.abs(n2), 0.6) * 0.35;
      const d = f * 0.07; disp[i] = f;
      let lx = x * 0.6; if (x * side < 0) lx = -side * 0.215 * Math.tanh(Math.abs(x) * 0.6 / 0.215);
      let ly = y * 0.62; if (y < 0) ly *= 0.86;
      let lz = z * 1.05;
      lx *= 1 - 0.13 * Math.max(0, z);
      if (y < -0.1 && z > -0.5 && z < 0.55 && x * side > 0) ly -= 0.12 * Math.sin(Math.PI * (z + 0.5) / 1.05) * Math.min(1, (-y - 0.1) * 3);
      const s = 1 + d;
      lx *= s; ly *= s; lz *= s;
      const wx = lx + side * 0.245, wy = ly + 0.13, wz = lz;
      pos.setXYZ(i, wx, wy, wz);
      reg[i] = surfaceRegion(wx, wy, wz);
    }
    g.setAttribute('aRegion', new T.BufferAttribute(reg, 1));
    g.setAttribute('aDisp', new T.BufferAttribute(disp, 1));
    g.computeVertexNormals();
    return g;
  }

  function cerebellumGeo() {
    const g = new T.SphereGeometry(1, 110, 70);
    const pos = g.attributes.position, n = pos.count, r = R[IDX.cerebellum];
    const reg = new Float32Array(n).fill(IDX.cerebellum), disp = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const fol = Math.abs(Math.sin(y * 26 + noise(x * 3, y * 3, z * 3) * 2.5));
      const f = Math.pow(fol, 0.5); disp[i] = f;
      const s = 1 + f * 0.04;
      const notch = 1 - 0.22 * Math.exp(-(x * x) * 40);
      let lx = x * 0.5 * s, ly = y * 0.24 * s * notch, lz = z * 0.3 * s * notch;
      pos.setXYZ(i, lx + r.pos[0], ly + r.pos[1], lz + r.pos[2]);
    }
    g.setAttribute('aRegion', new T.BufferAttribute(reg, 1));
    g.setAttribute('aDisp', new T.BufferAttribute(disp, 1));
    g.computeVertexNormals();
    return g;
  }

  function stemGeo() {
    const g = new T.CylinderGeometry(0.1, 0.075, 0.62, 28, 16);
    const pos = g.attributes.position, n = pos.count;
    const reg = new Float32Array(n).fill(IDX.brainstem), disp = new Float32Array(n).fill(0.6);
    for (let i = 0; i < n; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const bulge = 1 + 0.35 * Math.exp(-((y - 0.05) ** 2) * 60);
      x *= bulge; z *= bulge * 0.9;
      pos.setXYZ(i, x, y - 0.6, z - 0.12 - y * 0.25);
    }
    g.setAttribute('aRegion', new T.BufferAttribute(reg, 1));
    g.setAttribute('aDisp', new T.BufferAttribute(disp, 1));
    g.computeVertexNormals();
    return g;
  }

  function build(container) {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(36, 1, 0.1, 50);
    root = new T.Group(); scene.add(root);
    glowTex = makeGlow();

    const uni = () => ({ uAct: { value: act }, uBase: { value: C.base }, uRim: { value: C.rim }, uHot: { value: C.hot }, uPeak: { value: C.peak },
      uTime: { value: 0 }, uScan: { value: 0 }, uFold: { value: 0.35 }, uDim: { value: 0 } });
    cortexMat = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: uni(), transparent: true, depthWrite: false, side: T.FrontSide });
    const hemis = [hemisphere(-1), hemisphere(1)];
    hemis.forEach(g => { const m = new T.Mesh(g, cortexMat); m.renderOrder = 2; root.add(m); shells.push(m); });
    const cb = new T.Mesh(cerebellumGeo(), cortexMat); cb.renderOrder = 2; root.add(cb); shells.push(cb);
    const st = new T.Mesh(stemGeo(), cortexMat); st.renderOrder = 1; root.add(st); shells.push(st);

    /* deep structures */
    R.forEach((r, i) => {
      if (r.kind !== 'deep') return;
      const sides = r.pos[0] > 0.02 ? [-1, 1] : [0];
      sides.forEach(sd => {
        const geo = new T.IcosahedronGeometry(r.r, 3);
        const p = geo.attributes.position;
        for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k); const w = 1 + 0.18 * noise(x * 25 + i, y * 25, z * 25); p.setXYZ(k, x * w, y * w, z * w); }
        geo.computeVertexNormals();
        const mat = new T.MeshBasicMaterial({ color: C.deepIdle.clone(), transparent: true, opacity: 0.55 });
        const m = new T.Mesh(geo, mat);
        const st = r.stretch || [1, 1, 1];
        m.scale.set(st[0], st[1], st[2]);
        m.position.set(sd === 0 ? 0 : sd * r.pos[0], r.pos[1], r.pos[2]);
        if (r.id === 'hippocampus') m.rotation.x = -0.35;
        if (r.id === 'acc') m.rotation.x = 0.25;
        m.userData.region = i;
        const spr = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: C.hot.clone(), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
        spr.scale.setScalar(r.r * 9); spr.position.copy(m.position); spr.renderOrder = 3;
        root.add(m); root.add(spr);
        deep.push({ m, spr, i });
      });
    });

    /* neuron sparkle */
    const pp = [], pr = [], ph = [];
    shells.slice(0, 3).forEach(sh => {
      const pa = sh.geometry.attributes.position, ra = sh.geometry.attributes.aRegion;
      for (let k = 0; k < pa.count; k++) {
        if (Math.random() > 0.1) continue;
        const j = 1.0 + (Math.random() - 0.5) * 0.02;
        pp.push(pa.getX(k) * j, pa.getY(k) * j, pa.getZ(k) * j); pr.push(ra.getX(k)); ph.push(Math.random());
      }
    });
    const pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.Float32BufferAttribute(pp, 3));
    pg.setAttribute('aRegion', new T.Float32BufferAttribute(pr, 1));
    pg.setAttribute('aPhase', new T.Float32BufferAttribute(ph, 1));
    ptsMat = new T.ShaderMaterial({ vertexShader: PVS, fragmentShader: PFS, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { uDim: { value: 0 }, uAct: { value: act }, uTime: { value: 0 }, uSize: { value: 20 * Math.min(devicePixelRatio || 1, 2) }, uRim: { value: C.rim }, uHot: { value: C.hot } } });
    const pts = new T.Points(pg, ptsMat); pts.renderOrder = 4; root.add(pts);

    /* signal pulses */
    const SP = 48;
    sparkGeo = new T.BufferGeometry();
    sparkGeo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(SP * 3), 3));
    const sm = new T.PointsMaterial({ map: glowTex, size: 0.09, color: 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
    const sp = new T.Points(sparkGeo, sm); sp.renderOrder = 5; root.add(sp);
    sparks = Array.from({ length: SP }, () => ({ a: null, b: null, c: null, t: 2, s: 0.01 }));

    root.position.y = 0.12;
    attachInput(renderer.domElement);
    renderer.domElement.className = 'brain-canvas';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D brain. Drag to rotate, tap a region to learn about it.');
    renderer.domElement.setAttribute('role', 'img');

    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) loop(); }).observe(renderer.domElement);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
    const ro = new ResizeObserver(resize); ro.observe(renderer.domElement);
    mount(container);
    loop();
  }

  function regionPoint(i) {
    const r = R[i]; const s = r.pos[0] > 0.02 ? (Math.random() < 0.5 ? -1 : 1) : 1;
    return new T.Vector3(r.pos[0] * s, r.pos[1], r.pos[2]);
  }

  function spawnSpark(sp) {
    const lit = []; for (let i = 0; i < N; i++) if (target[i] > 0.15) lit.push(i);
    let ai, bi;
    if (lit.length >= 2) { ai = lit[Math.floor(Math.random() * lit.length)]; do { bi = lit[Math.floor(Math.random() * lit.length)]; } while (bi === ai); }
    else if (lit.length === 1) { ai = lit[0]; bi = Math.floor(Math.random() * N); }
    else { if (Math.random() > 0.35) return; ai = Math.floor(Math.random() * N); bi = Math.floor(Math.random() * N); }
    if (ai === bi) return;
    sp.a = regionPoint(ai); sp.b = regionPoint(bi);
    sp.c = sp.a.clone().add(sp.b).multiplyScalar(0.5); sp.c.y += 0.25 + Math.random() * 0.2; sp.c.multiplyScalar(1.1);
    sp.t = 0; sp.s = (lit.length ? 0.012 : 0.006) * (0.7 + Math.random() * 0.6);
  }

  function resize() {
    if (!renderer || !mounted) return;
    const w = mounted.clientWidth || 300, h = mounted.clientHeight || 300;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // fill the width the same way at every shape (no jump near square), never tighter than 34deg
    camera.fov = Math.max(34, 2 * Math.atan(Math.tan(18 * Math.PI / 180) * h / w) * 180 / Math.PI);
    camera.updateProjectionMatrix();
  }

  function attachInput(el) {
    const pts = new Map();
    el.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY; auto = false; el.setPointerCapture?.(e.pointerId); });
    el.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom = Math.min(1.7, Math.max(0.7, zoom * d / pinch)); pinch = d; moved = 99; return; }
      const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      velY = dx * 0.006; velX = dy * 0.004; rotY += velY; rotX = Math.max(-0.9, Math.min(0.9, rotX + velX));
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId); if (pts.size < 2) pinch = 0;
      if (pts.size) return;
      dragging = false;
      if (moved < 8) pick(e);
      setTimeout(() => { if (!dragging) auto = true; }, 4000);
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.min(1.7, Math.max(0.7, zoom * (e.deltaY > 0 ? 0.94 : 1.06))); }, { passive: false });
  }

  const ray = new T.Raycaster(), v2 = new T.Vector2();
  function pick(e) {
    if (!pickCb) return;
    const rc = renderer.domElement.getBoundingClientRect();
    v2.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
    ray.setFromCamera(v2, camera);
    const hitsD = ray.intersectObjects(deep.map(d => d.m));
    const hitsS = ray.intersectObjects(shells);
    let id = null;
    if (hitsS.length) {
      const h = hitsS[0]; const ra = h.object.geometry.attributes.aRegion; const fi = h.face ? h.face.a : 0;
      id = R[Math.round(ra.getX(fi))].id;
      // a deep hit just behind the surface wins if the surface region is a big lobe
      if (hitsD.length && hitsD[0].distance - h.distance < 0.35) id = R[hitsD[0].object.userData.region].id;
    } else if (hitsD.length) id = R[hitsD[0].object.userData.region].id;
    if (id) pickCb(id);
  }

  function loop() {
    if (running || !renderer) return;
    running = true;
    const step = () => {
      if (!visible || document.hidden || !mounted || !mounted.isConnected) { running = false; return; }
      frame(); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const tmp = new T.Color();
  function frame() {
    const t = (performance.now() - t0) / 1000;
    for (let i = 0; i < N; i++) act[i] += (target[i] - act[i]) * 0.06;
    scanOn += (scanTarget - scanOn) * 0.08;
    if (scanTarget > 0.5) for (let i = 0; i < N; i++) target[i] = Math.max(0, Math.sin(t * 2.3 + i * 1.7)) * 0.55 * (0.5 + 0.5 * Math.sin(t * 0.9 + i));
    cortexMat.uniforms.uTime.value = t; cortexMat.uniforms.uScan.value = scanOn;
    let dm = 0, sm = 0; for (let i = 0; i < N; i++) { if (R[i].kind === 'deep') dm = Math.max(dm, act[i]); else sm = Math.max(sm, act[i]); }
    const dim = Math.max(0, Math.min(1, dm - sm * 0.8)) * 0.72 * (1 - scanOn);
    cortexMat.uniforms.uDim.value = dim; ptsMat.uniforms.uDim.value = dim;
    ptsMat.uniforms.uTime.value = t;
    deep.forEach(d => {
      const a = act[d.i], pulse = 0.8 + 0.2 * Math.sin(t * 3.4 + d.i);
      tmp.copy(C.deepIdle).lerp(a > 0.8 ? C.peak : C.hot, Math.min(1, a * 1.15 * pulse));
      d.m.material.color.copy(tmp); d.m.material.opacity = 0.4 + a * 0.6;
      d.spr.material.opacity = Math.min(1, a * 1.1 * pulse); d.spr.material.color.copy(tmp);
    });
    const pa = sparkGeo.attributes.position;
    sparks.forEach((sp, k) => {
      if (sp.t >= 1) { if (Math.random() < (reduce ? 0.005 : 0.04)) spawnSpark(sp); pa.setXYZ(k, 0, -9, 0); return; }
      sp.t += sp.s; const u = sp.t, w = 1 - u;
      pa.setXYZ(k, w * w * sp.a.x + 2 * w * u * sp.c.x + u * u * sp.b.x, w * w * sp.a.y + 2 * w * u * sp.c.y + u * u * sp.b.y, w * w * sp.a.z + 2 * w * u * sp.c.z + u * u * sp.b.z);
    });
    pa.needsUpdate = true;
    if (!dragging) {
      if (spinBoost > 0.0005) { rotY += spinBoost; spinBoost *= 0.965; }
      else if (auto && !reduce) { const k = Math.round((rotY + 1.25) / (2 * Math.PI)); const tgt = k * 2 * Math.PI - 1.25 + 0.75 * Math.sin(t * 0.32); rotY += (tgt - rotY) * 0.015; rotX += (0.14 - rotX) * 0.015; }
      else { velY *= 0.93; rotY += velY; }
      velX *= 0.9;
    }
    root.rotation.set(rotX, rotY, 0);
    const dist = 4.1 / zoom;
    camera.position.set(0, 0.35, dist); camera.lookAt(0, -0.02, 0);
    renderer.render(scene, camera);
  }

  function mount(el) {
    if (!el) return;
    if (!renderer) { build(el); return; }
    mounted = el;
    if (renderer.domElement.parentNode !== el) el.appendChild(renderer.domElement);
    resize(); loop();
  }

  function set(map, opts = {}) {
    for (let i = 0; i < N; i++) target[i] = 0;
    if (map) for (const k in map) if (k in IDX) target[IDX[k]] = Math.max(0, Math.min(1, +map[k] || 0));
    scanTarget = 0;
    if (opts.spin && !reduce) { spinBoost = 0.09; auto = true; }
  }

  return {
    mount, set,
    scan(on) { scanTarget = on ? 1 : 0; if (!on) for (let i = 0; i < N; i++) target[i] = 0; },
    onPick(fn) { pickCb = fn; },
    get ok() { return !!renderer; }
  };
})();
