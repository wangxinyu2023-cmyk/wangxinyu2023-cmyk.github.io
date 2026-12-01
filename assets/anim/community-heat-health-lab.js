// Community Heat & Health Lab: "a year in one wall" (three.js r160 UMD + window.DS5_MODEL).
// 1 two lots under the L and the 3   2 Quiet Core: the street goes see-through, the clinic's concrete box and its
// rooms-in-room light up 12 ft down   3 Sunken Court: daylight reaches B1   4 Seasonal Flaps: a month dial drives every
// bi-fold glass flap 0 -> 45 -> 90 -> 45 -> 0 degrees while the sun climbs and falls   5 Public Link over the footbridge
// 6 Wednesday market: fifteen carts roll in under the L. Drag to orbit. Without WebGL the section is removed.
(() => {
  const sec = document.querySelector('[data-model3d][data-anim="season"]');
  if (!sec) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  if (!gl) { sec.remove(); return; }
  sec.classList.add('ready');

  const css = document.createElement('style');
  css.textContent = '[data-anim="season"] .ds5-hud{position:absolute;left:0;top:4px;pointer-events:none;opacity:0;transition:opacity .4s;font-variant-numeric:tabular-nums}' +
    '[data-anim="season"] .ds5-hud b{display:block;font-family:var(--serif);font-weight:400;font-size:clamp(26px,2.6vw,38px);letter-spacing:0;text-transform:none;color:var(--ink);line-height:1.05;margin-top:6px}' +
    '[data-anim="season"] .ds5-hud svg{display:block;margin-top:8px}' +
    '@media (max-width:900px){[data-anim="season"] .ds5-hud{background:rgba(244,242,236,.86);padding:6px 10px 8px 0}[data-anim="season"] .ds5-hud b{font-size:22px;margin-top:3px}}';
  document.head.appendChild(css);

  const up = sec.dataset.up || '';
  const load = src => new Promise((ok, no) => {
    const u = up + src, o = [...document.scripts].find(x => x.getAttribute('src') === u);
    if (o) { if (o.dataset.ok) ok(); else { o.addEventListener('load', ok); o.addEventListener('error', no); } return; }
    const s = document.createElement('script'); s.src = u; s.onload = () => { s.dataset.ok = 1; ok(); }; s.onerror = no; document.head.appendChild(s); });
  let started = false;
  const fail = e => { if (e) console.error(e); sec.classList.add('failed'); const w = sec.querySelector('.m3-wait'); if (w) w.textContent = 'The 3D model didn’t load. Reload the page to try again.'; };
  const go = () => { if (started) return; started = true; load('assets/vendor/three.min.js').then(() => load(sec.dataset.model)).then(init).catch(fail); };
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); go(); } }, { rootMargin: '600px 0px' }).observe(sec);
  if (matchMedia('(pointer: fine)').matches && innerWidth > 900) addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || (f => setTimeout(f, 1)))(go, { timeout: 4000 }), 1500), { once: true });

  const STEPS = [[0, 'Two empty lots under two train lines, the L and the 3'], [.12, 'Quiet Core: the clinic sits 12 ft down, timber rooms inside a concrete box'],
    [.3, 'Sunken Court: daylight and cool earth reach the clinic floor'], [.42, 'Seasonal Flaps: closed in January, half open in March, a canopy in July'],
    [.74, 'Public Link: 2,917 ft on foot today, 249 ft over the footbridge'], [.88, 'Wednesday, 4–7 pm: fifteen carts open under the L']];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function init() {
    const T = window.THREE, M = window.DS5_MODEL, stage = sec.querySelector('.m3-stage');
    const labels = [...sec.querySelectorAll('.ex-labels li')], bar = sec.querySelector('.ex-bar span');
    const stepsEl = sec.querySelector('.m3-steps');
    if (stepsEl) stepsEl.innerHTML = STEPS.map((s, i) => '<li><i>' + String(i + 1).padStart(2, '0') + '</i><span>' + s[1] + '</span></li>').join('');
    const steps = stepsEl ? [...stepsEl.children] : [];
    const hud = document.createElement('div'); hud.className = 'ds5-hud label'; stage.appendChild(hud);
    hud.innerHTML = '<span></span><b></b><svg width="168" height="18" viewBox="0 0 168 18" aria-hidden="true"></svg>';
    const hudK = hud.querySelector('span'), hudV = hud.querySelector('b'), dial = hud.querySelector('svg');
    dial.innerHTML = MONTHS.map((m, i) => '<g><line x1="' + (6 + i * 14) + '" y1="2" x2="' + (6 + i * 14) + '" y2="8" stroke="#bdb8ad"/><text x="' + (6 + i * 14) + '" y="17" font-size="8" text-anchor="middle" fill="#6a675f" font-family="Inter Tight,sans-serif">' + m[0] + '</text></g>').join('') +
      '<circle r="3.5" cy="5" fill="#b0763a"/>';
    const dot = dial.querySelector('circle');

    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
    const cut = new T.Plane(new T.Vector3(0, -1, 0), 1000);      // horizontal section plane (keeps what lies below it)
    stage.prepend(renderer.domElement);
    const scene = new T.Scene();
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, -3000, 3000);
    const hemi = new T.HemisphereLight(0xffffff, 0xd8d1c4, 1.3); scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff4e4, 2.0);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05;
    scene.add(sun, sun.target);
    const root = new T.Group(); root.rotation.x = -Math.PI / 2; scene.add(root);    // Rhino Z-up metres -> three Y-up

    const C = M.ctr, k = M.ext / 64000;
    const b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
    const geom = e => {
      const q = new Int16Array(b64(e.p)), pos = new Float32Array(q.length);
      for (let i = 0; i < q.length; i++) pos[i] = q[i] * k;
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setIndex(new T.BufferAttribute(e.x ? new Uint32Array(b64(e.i)) : new Uint16Array(b64(e.i)), 1));
      g.computeVertexNormals(); return g;
    };
    const L = (x, y, z) => new T.Vector3(x - C[0], y - C[1], z - C[2]);          // Rhino world -> root local
    const W3 = v => new T.Vector3(v.x, v.z, -v.y);                               // root local -> three world

    const COL = { via: 0x617068, bridge: 0x6c7a71, conc: 0xc9c3b8, rir: 0xd9b98a, steel: 0x8f9695, timber: 0xd9bb8c, brick: 0xb2654a, wallw: 0xe8e3d9,
      earth: 0xc39a72, inwall: 0xeeeae2, slab: 0xe2ddd2, glass: 0xa8c2cb, frame: 0x6c716d, stair: 0xd6d0c4, pave: 0xdcd6ca, court: 0xd2cbbb, land: 0x97ab7c, ground: 0xebe7de };
    const COBALT = new T.Color(0x2f57d0), RIR = new T.Color(COL.rir), COURT = new T.Color(COL.court), COURTG = new T.Color(0x9db27e);
    const mat = (c, o = {}) => new T.MeshLambertMaterial(Object.assign({ color: c, side: T.DoubleSide, flatShading: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, clippingPlanes: [cut] }, o));
    const EDGE = { conc: 1, rir: 1, slab: 1, wallw: 1, timber: 1, stair: 1, court: 1 };
    const above = [], below = [], edgesA = [], edgesB = [];
    let rirMat = null, courtMat = null, groundMat = null, groundSh = null; const viaMats = [];
    M.parts.forEach(pt => {
      const g = geom(pt), c = pt.c;
      const o = c === 'glass' ? { transparent: true, opacity: .38, depthWrite: false } : (c === 'via' || c === 'bridge') ? { transparent: true, opacity: .5, depthWrite: false, clippingPlanes: [] } : {};
      let m;
      if (c === 'ground') {          // the ground is the page colour (no visible edge); shadows land on a second layer
        m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xf3f1eb, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 }));
        const sh = new T.Mesh(g, new T.ShadowMaterial({ opacity: .16, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
        sh.receiveShadow = true; root.add(sh); groundSh = sh.material;
      } else m = new T.Mesh(g, mat(COL[c], o));
      m.receiveShadow = true; m.castShadow = c !== 'glass' && c !== 'ground' && c !== 'pave';
      m.userData.op = o.opacity || 1;
      root.add(m);
      if (c === 'rir') rirMat = m.material;
      if (c === 'via' || c === 'bridge') viaMats.push(m.material);
      if (c === 'court') courtMat = m.material;
      if (c === 'ground') groundMat = m.material;
      (pt.l === 'b' ? below : above).push(m);
      if (EDGE[c]) {
        const e = new T.LineSegments(new T.EdgesGeometry(g, 35), new T.LineBasicMaterial({ color: 0x2a2724, transparent: true, opacity: .22, clippingPlanes: [cut] }));
        root.add(e); (pt.l === 'b' ? edgesB : edgesA).push(e);
      }
    });
    const shadowGround = new T.Mesh(new T.PlaneGeometry(4000, 4000), new T.ShadowMaterial({ opacity: .12 }));
    shadowGround.position.z = -4.6; shadowGround.receiveShadow = true; root.add(shadowGround);

    // ---------------- bi-fold flaps: one record per bay [ax, ay, bx, by, zl0, zl1, zu0, zu1]; built here, posed every frame
    const N = new T.Vector3(M.flaps.n[0], M.flaps.n[1], 0), Z = new T.Vector3(0, 0, 1);
    const bays = M.flaps.bays.map(b => ({ a: L(b[0], b[1], b[7]), b: L(b[2], b[3], b[7]), len: (b[7] - b[4]) / 2 }));
    const nb = bays.length;
    const gPos = new Float32Array(nb * 2 * 4 * 3), gIdx = [];
    for (let i = 0; i < nb * 2; i++) { const o = i * 4; gIdx.push(o, o + 1, o + 2, o, o + 2, o + 3); }
    const glassG = new T.BufferGeometry(); glassG.setAttribute('position', new T.BufferAttribute(gPos, 3)); glassG.setIndex(gIdx);
    const flapGlass = new T.Mesh(glassG, new T.MeshLambertMaterial({ color: 0x7fb3c8, transparent: true, opacity: .62, side: T.DoubleSide, depthWrite: false, clippingPlanes: [cut] }));
    flapGlass.frustumCulled = false; flapGlass.castShadow = true; root.add(flapGlass);
    const lPos = new Float32Array(nb * 2 * 8 * 3);
    const lineG = new T.BufferGeometry(); lineG.setAttribute('position', new T.BufferAttribute(lPos, 3));
    const flapLines = new T.LineSegments(lineG, new T.LineBasicMaterial({ color: 0x2c3431, clippingPlanes: [cut] })); flapLines.frustumCulled = false; root.add(flapLines);
    const dA = new T.Vector3(), dB = new T.Vector3(), P0 = new T.Vector3(), P1 = new T.Vector3(), Q0 = new T.Vector3(), Q1 = new T.Vector3();
    const put = (arr, o, v) => { arr[o] = v.x; arr[o + 1] = v.y; arr[o + 2] = v.z; };
    const poseFlaps = th => {      // th(i) -> radians for bay i
      for (let i = 0; i < nb; i++) {
        const b = bays[i], t = th(i), s = Math.sin(t), c = Math.cos(t);
        dA.copy(Z).multiplyScalar(-c).addScaledVector(N, s);          // upper leaf hangs from the top hinge, swings out
        dB.copy(Z).multiplyScalar(-c).addScaledVector(N, -s);         // lower leaf folds back to the jamb
        P0.copy(b.a).addScaledVector(dA, b.len); P1.copy(b.b).addScaledVector(dA, b.len);
        Q0.copy(P0).addScaledVector(dB, b.len); Q1.copy(P1).addScaledVector(dB, b.len);
        const quads = [[b.a, b.b, P1, P0], [P0, P1, Q1, Q0]];
        quads.forEach((q, j) => {
          const o = (i * 2 + j) * 12; q.forEach((v, n) => put(gPos, o + n * 3, v));
          const lo = (i * 2 + j) * 24; for (let n = 0; n < 4; n++) { put(lPos, lo + n * 6, q[n]); put(lPos, lo + n * 6 + 3, q[(n + 1) % 4]); }
        });
      }
      glassG.attributes.position.needsUpdate = true; glassG.computeVertexNormals(); glassG.computeBoundingSphere();
      lineG.attributes.position.needsUpdate = true;
    };

    // ---------------- light shaft over the sunken court
    let shaft = null, courtC = null;
    if (M.court) {
      const [x0, y0, x1, y1, z0] = M.court, h = 14;
      shaft = new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, h), new T.MeshBasicMaterial({ color: 0xfff1cf, transparent: true, opacity: 0, depthWrite: false }));
      courtC = L((x0 + x1) / 2, (y0 + y1) / 2, z0 + h / 2); shaft.position.copy(courtC); shaft.visible = false; root.add(shaft);
    }

    // ---------------- Public Link: a tube drawn along the footbridge
    const lk = M.link.map(p => L(p[0], p[1], p[2] + .6));
    const lkPath = new T.CurvePath(); for (let i = 0; i < lk.length - 1; i++) lkPath.add(new T.LineCurve3(lk[i], lk[i + 1]));
    const lkGeo = new T.TubeGeometry(lkPath, 160, 1.1, 6, false);
    // drawn over the bridge and viaduct steel, so the route reads as one continuous line
    const lkMesh = new T.Mesh(lkGeo, new T.MeshBasicMaterial({ color: 0xc9682f, depthTest: false, depthWrite: false, transparent: true, opacity: .95 }));
    lkMesh.renderOrder = 20; lkMesh.visible = false; root.add(lkMesh);
    const lkTotal = lkGeo.index.count;
    const lkMid = lk[1].clone().lerp(lk[2], .5);

    // ---------------- market carts: table, two planters, two masts, one canopy (opens like the midterm unit)
    const NC = M.carts.length;
    const boxG = (w, d, h, x, y, z) => { const g = new T.BoxGeometry(w, d, h); g.translate(x, y, z); return g; };
    const merge = gs => { const pos = [], idx = []; let n = 0; gs.forEach(g => { const ng = g.toNonIndexed(); const P = ng.attributes.position.array; for (let i = 0; i < P.length; i++) pos.push(P[i]); for (let i = 0; i < P.length / 3; i++) idx.push(n + i); n += P.length / 3; });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    const bodyG = merge([boxG(2.4, .9, .07, 0, 0, .86), boxG(2.2, .7, .5, 0, 0, .3), boxG(.62, .9, .62, -1.55, 0, .31), boxG(.62, .9, .62, 1.55, 0, .31),
      boxG(.06, .06, 2.0, -1.1, 0, 1.9), boxG(.06, .06, 2.0, 1.1, 0, 1.9)]);
    const canG = merge([boxG(3.0, 1.0, .05, 0, 0, 0)]);
    const cartBody = new T.InstancedMesh(bodyG, mat(0xc9a46a), NC), cartCan = new T.InstancedMesh(canG, mat(0xbfa476), NC * 2);
    const greens = new T.InstancedMesh(boxG(.5, .8, .18, 0, 0, 0), mat(0x7f9c5c), NC * 2);
    [cartBody, cartCan, greens].forEach(m => { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); root.add(m); });
    const carts = M.carts.map((c, i) => ({ p: L(c[0], c[1], c[2]), a: c[3], d: i / Math.max(1, NC - 1) }));
    const HIDE = new T.Matrix4().makeScale(0, 0, 0), mm = new T.Matrix4(), mr = new T.Matrix4(), mt = new T.Matrix4();
    const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const ramp = (p, a, len) => easeIO(clamp((p - a) / len));
    const poseCarts = p => {
      carts.forEach((c, i) => {
        const s = clamp((p - (.885 + c.d * .07)) / .04);
        if (s <= 0) { cartBody.setMatrixAt(i, HIDE); cartCan.setMatrixAt(2 * i, HIDE); cartCan.setMatrixAt(2 * i + 1, HIDE); greens.setMatrixAt(2 * i, HIDE); greens.setMatrixAt(2 * i + 1, HIDE); return; }
        const e = 1 - s, z = 26 * e * e * e;
        const base = new T.Matrix4().makeRotationZ(c.a).setPosition(c.p.x, c.p.y, c.p.z + z);
        cartBody.setMatrixAt(i, base);
        const open = ramp(p, .9 + c.d * .07, .04);
        [-1, 1].forEach((sd, j) => {      // two canopy wings: hang down beside the masts, then fold up level
          const ang = (1 - open) * Math.PI / 2 * sd;
          mm.copy(base).multiply(mt.makeTranslation(0, 0, 2.9)).multiply(mr.makeRotationX(ang)).multiply(mt.makeTranslation(0, .5 * sd, 0));
          cartCan.setMatrixAt(2 * i + j, mm);
          mm.copy(base).multiply(mt.makeTranslation(sd * .55, 0, .99)).multiply(mr.makeScale(1, 1, Math.max(.01, open)));
          greens.setMatrixAt(2 * i + j, mm);
        });
      });
      cartBody.instanceMatrix.needsUpdate = cartCan.instanceMatrix.needsUpdate = greens.instanceMatrix.needsUpdate = true;
    };

    // ---------------- label anchors (Rhino world), same order as the list in the page
    const fb = M.flaps.bays, fm = fb[Math.floor(fb.length / 2)];
    const rir = M.rir || [[-50, -45, -4], [-20, -26, -1]];
    const anchors = [
      L(fm[0], fm[1], 3.2),
      L(-42, -24, 9.6),
      M.court ? L((M.court[0] + M.court[2]) / 2, (M.court[1] + M.court[3]) / 2, -1) : L(-40, -33, -1),
      L((rir[0][0] + rir[1][0]) / 2, (rir[0][1] + rir[1][1]) / 2, rir[0][2] + 1.5),
      lkMid,
      L(30, -150, 15)];

    // ---------------- sun for a month (New York, 2 pm): elevation from the declination, colour cool -> warm
    const sunFor = mo => {
      const doy = 15 + mo * 30.4, dec = 23.44 * Math.sin(2 * Math.PI * (284 + doy) / 365) * Math.PI / 180, lat = 40.67 * Math.PI / 180, ha = 30 * Math.PI / 180;
      const el = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha));
      const az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat));     // from south, + west
      return { el, v: new T.Vector3(Math.sin(az) * Math.cos(el) * -1, -Math.cos(az) * Math.cos(el), Math.sin(el)).normalize() };
    };
    const KEY = new T.Vector3(-.45, -.6, .8).normalize();
    const warm = new T.Color(0xfff0d2), cool = new T.Color(0xdfe7ff), base = new T.Color(0xfff4e4), sc = new T.Color();
    // flap angle through the year: Jan 0, Mar 45, Jul 90, Oct 45, Jan 0 (degrees)
    const KEYS = [[0, 0], [2, 45], [6, 90], [9, 45], [12, 0]];
    const angleAt = mo => { mo = ((mo % 12) + 12) % 12; for (let i = 0; i < KEYS.length - 1; i++) { const [a, x] = KEYS[i], [b, y] = KEYS[i + 1]; if (mo <= b) { const t = (mo - a) / (b - a), e = t * t * (3 - 2 * t); return x + (y - x) * e; } } return 0; };

    // ---------------- camera keyframes: [hold from, hold to, target (root local), half height (m), yaw, pitch]
    const BLD = M.bld, mid = (BLD[0][0] + BLD[1][0]) / 2, midY = (BLD[0][1] + BLD[1][1]) / 2;
    const strip = L((fb[0][0] + fb[fb.length - 1][0]) / 2, (fb[0][1] + fb[fb.length - 1][1]) / 2, 1.5);
    const courtT = M.court ? L((M.court[0] + M.court[2]) / 2, (M.court[1] + M.court[3]) / 2, -3) : L(-40, -33, -3);
    const CAMS = [
      [0, .1, L(2, -112, 0), 86, -.5, .82],
      [.15, .28, L(-38, -36, -2.5), 26, -.72, .72],
      [.32, .4, courtT, 17, -.45, 1.0],
      [.46, .72, strip.clone().add(new T.Vector3(-1, 6, 3)), 10.5, 1.38, .22],
      [.77, .86, lkMid.clone().setZ(0), 42, .2, .95],
      [.9, 1, strip.clone().add(new T.Vector3(0, 0, .5)), 24, 1.1, .5]];
    const camAt = p => {      // hold through each beat, move between beats
      let i = 0; while (i < CAMS.length - 1 && p > CAMS[i][1]) i++;
      const B = CAMS[i], A = CAMS[Math.max(0, i - 1)];
      const f = i === 0 ? 1 : easeIO(clamp((p - A[1]) / Math.max(1e-3, B[0] - A[1])));
      return { t: A[2].clone().lerp(B[2], f), half: A[3] + (B[3] - A[3]) * f, yaw: A[4] + (B[4] - A[4]) * f, pitch: A[5] + (B[5] - A[5]) * f };
    };

    // ---------------- interaction
    let dyaw = 0, dpitch = 0, drag = null;
    stage.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, dyaw, dpitch]; stage.setPointerCapture(e.pointerId); stage.classList.add('grab'); });
    stage.addEventListener('pointermove', e => { if (!drag) return; dyaw = drag[2] - (e.clientX - drag[0]) * .008; dpitch = clamp(drag[3] + (e.clientY - drag[1]) * .005, -.4, .5); frame(); });
    const end = () => { drag = null; stage.classList.remove('grab'); };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.tabIndex = 0; stage.setAttribute('role', 'application'); stage.setAttribute('aria-roledescription', '3D model');
    stage.setAttribute('aria-label', ((sec.querySelector('.ex-hint') || {}).textContent || '3D model') + '. Arrow keys turn it.');
    stage.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
      e.preventDefault(); dyaw -= d[0] * .15; dpitch = clamp(dpitch + d[1] * .08, -.4, .5); frame();
    });

    const fp = new URLSearchParams(location.search).get('explode');
    let Wd = 0, H = 0, top = 0, span = 1, hudH = 70;
    const measure = () => { top = sec.getBoundingClientRect().top + scrollY; span = Math.max(1, sec.offsetHeight - innerHeight); };
    const size = () => { Wd = stage.clientWidth; H = stage.clientHeight; renderer.setSize(Wd, H, false); hudH = hud.offsetHeight + 14 || 70; measure(); };
    labels.forEach(li => { li.style.top = '0'; });
    const tw = new T.Vector3(), fwd = new T.Vector3();
    let lastHud = '';
    function frame() {
      let p = clamp((scrollY - top) / span);
      if (reduce) p = .6;
      if (fp !== null) p = clamp(+fp);

      // quiet core: everything above grade goes see-through, the concrete box and rooms-in-room come forward
      const qc = ramp(p, .13, .05) * (1 - ramp(p, .27, .05));
      const ct = ramp(p, .31, .05) * (1 - ramp(p, .41, .04));
      // a section plane drops through the building: just under the street for the Quiet Core, through L1 for the court
      cut.constant = p < .3 ? 30 + (-0.7 - 30) * qc : (ct > 0 ? 30 + (3.4 - 30) * ct : 1000);
      viaMats.forEach(m => { m.opacity = .5 - .38 * Math.max(qc, ct); });
      if (groundMat) { groundMat.opacity = 1 - .9 * qc; groundMat.transparent = qc > 0; groundMat.depthWrite = qc < .5; }
      if (groundSh) groundSh.opacity = .16 * (1 - qc);
      if (rirMat) rirMat.color.copy(RIR).lerp(COBALT, qc);
      // sunken court: the floor greens and a light shaft drops in
      if (courtMat) courtMat.color.copy(COURT).lerp(COURTG, ct);
      if (shaft) { shaft.visible = ct > .01; shaft.material.opacity = .22 * ct; shaft.scale.set(1, 1, Math.max(.01, ct)); shaft.position.z = courtC.z - 7 * (1 - ct); }

      // the year: the month runs Jan -> Jan over the flaps beat; flaps stay open (July) for market day
      const yr = clamp((p - .44) / .28), mo = 12 * yr;
      let th;
      if (p < .44) th = () => 0;
      else if (p <= .72) th = i => angleAt(mo - (i / Math.max(1, nb - 1)) * .9 + .45) * Math.PI / 180;
      else th = i => Math.PI / 2 * ramp(p, .84 + .04 * i / Math.max(1, nb - 1), .04);
      poseFlaps(th);

      // sun: key light, then the month's sun during the flaps beat, July afterwards
      const sy = p < .44 ? null : sunFor(p <= .72 ? mo : 6);
      const kb = ramp(p, .42, .03);
      const Ld = sy ? KEY.clone().lerp(sy.v, kb).normalize() : KEY;
      if (sy) { sc.copy(cool).lerp(warm, clamp((sy.el * 180 / Math.PI - 25) / 47)); sun.color.copy(base).lerp(sc, kb); } else sun.color.copy(base);

      // link
      const lkOn = ramp(p, .76, .07) * (1 - ramp(p, .88, .03));
      lkMesh.visible = lkOn > 0; lkGeo.setDrawRange(0, Math.floor(lkTotal * lkOn / 3) * 3);
      poseCarts(p);

      // camera
      const cv = camAt(p), narrow = Wd < 600, asp = Wd / Math.max(1, H), i0 = p < .12;
      const yaw = cv.yaw + dyaw, pitch = clamp(cv.pitch + dpitch, .06, 1.4);
      let half = cv.half * (asp < 1 ? Math.min(i0 ? 1.45 : 1.9, 1.15 / asp) : 1) * (narrow ? 1.05 : 1);
      const topPad = Math.min(.28, hudH / Math.max(1, H));
      tw.copy(W3(cv.t));
      const offY = half * topPad * .9;
      cam.left = -half * asp; cam.right = half * asp; cam.top = half + offY; cam.bottom = -half + offY; cam.updateProjectionMatrix();
      cam.position.set(tw.x + Math.sin(yaw) * Math.cos(pitch) * 800, tw.y + Math.sin(pitch) * 800, tw.z + Math.cos(yaw) * Math.cos(pitch) * 800);
      cam.lookAt(tw);
      const sh = Math.min(140, half * 1.8);
      sun.target.position.copy(tw);
      sun.position.set(tw.x + Ld.x * 400, tw.y + Ld.z * 400, tw.z - Ld.y * 400);
      const scm = sun.shadow.camera; scm.left = -sh; scm.right = sh; scm.top = sh; scm.bottom = -sh; scm.near = 1; scm.far = 1200; scm.updateProjectionMatrix();
      sun.intensity = sy ? 2.0 * (1 - kb) + kb * (1.35 + 1.0 * clamp(Math.sin(sy.el) * 1.2)) : 2.0;

      renderer.render(scene, cam);

      // HUD
      let key = '', val = '', showDial = false, op = 0;
      if (p >= .13 && p < .3) { const d = ramp(p, .14, .1); key = 'Under the 3 → exam room'; val = Math.round(82 - 73 * d) + ' dBA'; op = 1; }
      else if (p >= .44 && p <= .74) { const mi = Math.min(11, Math.floor(mo)); key = 'Seasonal flaps'; val = MONTHS[mi] + ' · ' + Math.round(angleAt(mo)) + '°'; showDial = true; op = 1; dot.setAttribute('cx', (6 + Math.min(11.99, mo) * 14).toFixed(1)); }
      else if (p >= .76 && p < .88) { const d = ramp(p, .77, .07); key = 'Walk between the two lots'; val = (Math.round((2917 - 2668 * d) / 1) ).toLocaleString('en-US') + ' ft'; op = 1; }
      else if (p >= .89) { key = 'Market day'; val = 'Wednesday, 4–7 pm'; op = ramp(p, .89, .03); }
      const hs = key + '|' + val;
      if (hs !== lastHud) { hudK.textContent = key; hudV.textContent = val; lastHud = hs; }
      dial.style.display = showDial ? '' : 'none';
      hud.style.opacity = op;

      // labels pinned to their anchors, kept apart
      const on = [p >= .42 && p < .76, p < .12, p >= .3 && p < .42, p >= .13 && p < .3, p >= .76 && p < .88, p < .12];
      const ys = labels.map((li, i) => i < anchors.length ? { li, i, y: (1 - W3(anchors[i]).project(cam).y) / 2 * H } : null).filter(Boolean).sort((a, b) => a.y - b.y);
      for (let i = 1; i < ys.length; i++) ys[i].y = Math.max(ys[i].y, ys[i - 1].y + 22);
      ys.forEach(o => { o.li.style.transform = 'translate3d(0,' + clamp(o.y, 10, H - 10).toFixed(1) + 'px,0) translateY(-50%)'; o.li.classList.toggle('on', !!on[o.i]); });

      let cur = 0; STEPS.forEach((s, i) => { if (p >= s[0]) cur = i; });
      steps.forEach((li, i) => { li.classList.toggle('on', i === cur); li.classList.toggle('done', i < cur); });
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    scene.traverse(o => { [].concat(o.material || []).forEach(m => { if (m.side === T.DoubleSide) m.forceSinglePass = true; }); });
    size(); frame();
    try { renderer.compile(scene, cam); } catch (e) {}
    let raf = 0;
    const near = () => scrollY + innerHeight > top - 80 && scrollY < top + span + innerHeight + 80;
    addEventListener('scroll', () => { if (raf || !near()) return; raf = requestAnimationFrame(() => { raf = 0; frame(); }); }, { passive: true });
    addEventListener('resize', () => { size(); frame(); });
    if (window.ResizeObserver) new ResizeObserver(measure).observe(document.body);
    sec.classList.add('loaded');
  }
})();
