// Le carrefour en 3D (niveau 1 du skill living-site, fait en code avec Three.js, sans service tiers) :
// les lignes se peignent à l'ouverture, les feux tournent, les voitures s'arrêtent au rouge, la caméra suit la souris.
// Jamais de piège au défilement : pas de contrôle à la molette, la page défile toujours.
import * as THREE from './three.module.min.js';

const host = document.getElementById('scene');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (host) {
  const C = { asphalt: 0x17191c, ground: 0x1c1f23, road: 0x2a2e34, white: 0xf4f3ee, yellow: 0xf2a900, green: 0x0b5d3b, pole: 0x8d949c, car: [0xf4f3ee, 0xf2a900, 0x9aa3ad, 0x0e7148] };
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.asphalt);
  scene.fog = new THREE.Fog(C.asphalt, 48, 110);
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 300);

  scene.add(new THREE.HemisphereLight(0xdfe6ee, 0x0d0f12, 1.15));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.6); sun.position.set(-20, 40, 18); scene.add(sun);

  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, metalness: 0, flatShading: true, ...extra });
  const box = (w, h, d, m, x, y, z, parent = scene) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); parent.add(o); return o; };

  // Sol et deux routes qui se croisent
  const L = 140, W = 12;
  box(L, .2, L, mat(C.ground), 0, -.1, 0);
  box(L, .05, W, mat(C.road), 0, .025, 0);
  box(W, .05, L, mat(C.road), 0, .03, 0);

  // Marquages : ils se « peignent » à l'ouverture (échelle de 0 à 1 le long de la route)
  const paint = [];
  const white = mat(C.white, { roughness: .6 }), yellow = mat(C.yellow, { roughness: .6, emissive: C.yellow, emissiveIntensity: .08 });
  const stripe = (len, wid, m, x, z, alongX, delay) => {
    const o = box(alongX ? len : wid, .06, alongX ? wid : len, m, x, .07, z);
    o.userData = { delay, alongX }; paint.push(o); return o;
  };
  const gapIn = W / 2 + 4.5; // pas de marquage dans le carrefour ni sur les passages piétons
  for (const dir of [-1, 1]) {
    // double ligne jaune centrale
    for (const off of [-.18, .18]) {
      stripe(L / 2 - gapIn, .14, yellow, dir * (gapIn + (L / 2 - gapIn) / 2), off, true, .1);
      stripe(L / 2 - gapIn, .14, yellow, off, dir * (gapIn + (L / 2 - gapIn) / 2), false, .35);
    }
    // lignes de rive blanches
    for (const side of [-1, 1]) {
      stripe(L / 2 - gapIn, .16, white, dir * (gapIn + (L / 2 - gapIn) / 2), side * (W / 2 - .5), true, .25);
      stripe(L / 2 - gapIn, .16, white, side * (W / 2 - .5), dir * (gapIn + (L / 2 - gapIn) / 2), false, .5);
    }
    // tirets blancs entre voies
    for (let k = 0; k < 14; k++) {
      const p = gapIn + 2 + k * 4.6;
      for (const side of [-1, 1]) {
        stripe(2.4, .14, white, dir * p, side * W / 4, true, .55 + k * .05);
        stripe(2.4, .14, white, side * W / 4, dir * p, false, .8 + k * .05);
      }
    }
    // lignes d'arrêt et passages piétons
    stripe(.5, W / 2 - .6, white, dir * (W / 2 + 3.6), -dir * (W / 4 + .1), false, 1.2);
    stripe(.5, W / 2 - .6, white, dir * (W / 4 + .1), dir * (W / 2 + 3.6), true, 1.2);
    for (let k = 0; k < 9; k++) {
      const q = -W / 2 + .9 + k * 1.3;
      stripe(.55, 2.6, white, dir * (W / 2 + 1.7), q, false, 1.35 + k * .03);
      stripe(.55, 2.6, white, q, dir * (W / 2 + 1.7), true, 1.35 + k * .03);
    }
  }
  paint.forEach(o => { o.scale[o.userData.alongX ? 'x' : 'z'] = still ? 1 : .0001; });

  // Feux tricolores aux quatre coins (axe nord-sud contre axe est-ouest)
  const heads = [];
  const poleMat = mat(C.pole, { metalness: .4, roughness: .5 }), headMat = mat(0x111316);
  const bulb = (c) => new THREE.MeshStandardMaterial({ color: 0x2b2f35, emissive: c, emissiveIntensity: 0, roughness: .3 });
  for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    const g = new THREE.Group(); g.position.set(sx * (W / 2 + 2.2), 0, sz * (W / 2 + 2.2)); scene.add(g);
    box(.35, 7.5, .35, poleMat, 0, 3.75, 0, g);
    const ns = sx * sz > 0; // la moitié des feux règle l'axe nord-sud, l'autre l'axe est-ouest
    const arm = box(ns ? .25 : 6.5, .25, ns ? 6.5 : .25, poleMat, ns ? 0 : -sx * 3.2, 7.3, ns ? -sz * 3.2 : 0, g);
    const h = new THREE.Group(); h.position.set(ns ? 0 : -sx * 5.6, 6.2, ns ? -sz * 5.6 : 0); g.add(h);
    box(.9, 2.6, .9, headMat, 0, 0, 0, h);
    const lights = [0xff3b30, 0xf2a900, 0x34c759].map((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .2, 16), bulb(c)); m.rotation[ns ? 'x' : 'z'] = Math.PI / 2; m.position.set(ns ? 0 : sx * .5, .8 - i * .8, ns ? sz * .5 : 0); h.add(m); return m; });
    heads.push({ axis: ns ? 'ns' : 'ew', lights });
  }

  // Panneau vert d'autoroute sur un portique, texte dessiné sur une toile
  const tex = (() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 400; const x = c.getContext('2d');
    const draw = () => {
    x.fillStyle = '#0b5d3b'; x.fillRect(0, 0, 1024, 400);
    x.strokeStyle = '#f4f3ee'; x.lineWidth = 14; x.beginPath(); x.roundRect(22, 22, 980, 356, 34); x.stroke();
    x.fillStyle = '#f4f3ee'; x.textAlign = 'center';
    x.font = '800 118px Overpass, Arial Narrow, sans-serif'; x.fillText('Next job', 512, 190);
    x.font = '700 64px Overpass, Arial Narrow, sans-serif'; x.fillText('Public works  ↑', 512, 300);
    };
    draw();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    // la police Overpass arrive après le premier dessin : on redessine le panneau dès qu'elle est chargée
    document.fonts.load('800 118px Overpass').then(() => { draw(); t.needsUpdate = true; });
    return t;
  })();
  const gantry = new THREE.Group(); gantry.position.set(-20, 0, 0); scene.add(gantry);
  box(.4, 9, .4, poleMat, 0, 4.5, -W / 2 - 1.2, gantry); box(.4, 9, .4, poleMat, 0, 4.5, W / 2 + 1.2, gantry);
  box(.4, .4, W + 2.8, poleMat, 0, 8.6, 0, gantry);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3), new THREE.MeshStandardMaterial({ map: tex, roughness: .55, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .18 }));
  signFace.position.set(.25, 7.1, 0); signFace.rotation.y = Math.PI / 2; gantry.add(signFace);

  // Voitures : elles roulent et s'arrêtent à la ligne quand leur feu est rouge
  const cars = [];
  const carGeo = new THREE.BoxGeometry(3.6, 1.3, 1.8), cabGeo = new THREE.BoxGeometry(1.9, .8, 1.6);
  const addCar = (axis, dir, lane, start, color) => {
    const g = new THREE.Group(); scene.add(g);
    box(3.6, 1.3, 1.8, mat(color, { roughness: .5, metalness: .2 }), 0, .85, 0, g).geometry = carGeo;
    box(1.9, .8, 1.6, mat(0x1b1e22, { roughness: .2, metalness: .5 }), -.2, 1.85, 0, g).geometry = cabGeo;
    if (axis === 'ns') g.rotation.y = Math.PI / 2;
    if (dir < 0) g.rotation.y += Math.PI;
    cars.push({ g, axis, dir, lane, s: start, v: 9 });
  };
  addCar('ew', 1, -W / 4, -40, C.car[0]); addCar('ew', -1, W / 4, 30, C.car[1]);
  addCar('ns', 1, W / 4, -55, C.car[2]); addCar('ns', -1, -W / 4, 15, C.car[3]); addCar('ew', 1, -W / 4, -62, C.car[2]);

  // Cycle des feux : 6 s de vert, 2 s d'orange, puis l'autre axe
  const CYCLE = 16;
  const phase = (t) => { const p = t % CYCLE; return p < 6 ? ['g', 'r'] : p < 8 ? ['y', 'r'] : p < 14 ? ['r', 'g'] : ['r', 'y']; };
  const setLights = (t) => {
    const [ns, ew] = phase(t);
    for (const h of heads) { const s = h.axis === 'ns' ? ns : ew; h.lights.forEach((m, i) => { m.material.emissiveIntensity = ['r', 'y', 'g'][i] === s ? 2.4 : 0; }); }
    return { ns, ew };
  };

  // Caméra : en hauteur au coin du carrefour, elle tourne doucement et suit la souris
  const target = new THREE.Vector3(-4, 0, 0); let mx = 0, my = 0, cx = 0, cy = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const place = (t) => {
    cx += (mx - cx) * .04; cy += (my - cy) * .04;
    const a = .78 + Math.sin(t * .05) * .12 + cx * .35, r = 52, hgt = 29 + cy * 7;
    camera.position.set(Math.cos(a) * r - 4, hgt, Math.sin(a) * r); camera.lookAt(target);
  };
  const resize = () => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  addEventListener('resize', resize); resize();

  const stopLine = W / 2 + 4.4;
  let t = 0, last = performance.now(), run = true;
  const tick = (now) => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    paint.forEach(o => { const k = Math.max(0, Math.min(1, (t - o.userData.delay) / 1.1)); o.scale[o.userData.alongX ? 'x' : 'z'] = Math.max(.0001, 1 - Math.pow(1 - k, 3)); });
    const L8 = setLights(t);
    for (const c of cars) {
      const light = L8[c.axis];
      const front = c.s * c.dir; // distance signée : négative avant le carrefour
      const ahead = cars.filter(o => o !== c && o.axis === c.axis && o.dir === c.dir && o.lane === c.lane && (o.s - c.s) * c.dir > 0).map(o => (o.s - c.s) * c.dir);
      const gap = ahead.length ? Math.min(...ahead) : 99;
      const mustStop = light !== 'g' && front < -stopLine + .2 && front > -stopLine - 6;
      const want = mustStop || gap < 6 ? 0 : 9;
      c.v += (want - c.v) * Math.min(1, dt * (want ? 1.2 : 3.2));
      c.s += c.v * dt * c.dir;
      if (c.s * c.dir > L / 2) c.s = -c.dir * L / 2;
      if (c.axis === 'ew') c.g.position.set(c.s, 0, c.lane); else c.g.position.set(c.lane, 0, c.s);
    }
    place(t);
    renderer.render(scene, camera);
    if (run && !still) requestAnimationFrame(tick);
  };
  if (still) { t = 3; setLights(t); place(0); renderer.render(scene, camera); }
  else {
    new IntersectionObserver(([e]) => { const was = run; run = e.isIntersecting; if (run && !was) { last = performance.now(); requestAnimationFrame(tick); } }).observe(host);
    requestAnimationFrame(tick);
  }
  host.classList.add('on');
}
