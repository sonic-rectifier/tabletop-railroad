// 3D view for Tabletop Railroad. Loaded only when the player switches to 3D.
// It draws the same saved layout (G) the 2D view uses, and reuses the 2D game's
// globals: G, train, mode, tool, PIECES, SCENERY, tilePaths, pathPt, offset, trailAt,
// tap, paintZone, zoneOf, save, DX, DY, opp. One grid square = 1 unit; x -> X, y -> Z.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const COL = {
  grass: 0x4f7a3a, wood: 0x6b4a2e, floor: 0x3a332e, ballast: 0x8d8478, tie: 0x5b3b22, rail: 0xc9c9c9,
  center: 0x8a8a8a, water: 0x3f7fb8, road: 0x5d5d5d, rbridge: 0x8a8a8a, mtn: 0x7d6b55, rock: 0x5e5042,
  snow: 0xf2efe8, deck: 0x7a5634, trunk: 0x5b3b22, leaf: 0x2f7a33, wall: 0xe9dcc0, roof: 0xa33b2b,
  station: 0xc8a46a, sroof: 0x3e5f8a, platform: 0x9a9a9a, engine: 0x222222, stripe: 0xb8322a,
};
const ZONE_COL = { res: 0xff9a76, biz: 0x5aa9ff, farm: 0xf0d75a };
const CAR_COLS = [0x8a3324, 0x2d5a8a, 0xc79a2a, 0x3f6e3a, 0x7a4a8a];
const mats = {};
const mat = (c, o = {}) => mats[c + JSON.stringify(o)] ||= new THREE.MeshLambertMaterial({ color: c, ...o });
const BOX = new THREE.BoxGeometry(1, 1, 1);

export function create(host) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); // keeps old GPUs and phones smooth
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  host.appendChild(renderer.domElement);
  renderer.domElement.style.touchAction = "none";

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x2b2420);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 200);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.minDistance = 1.5;
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };

  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x403020, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun, sun.target);

  let world = new THREE.Group(), buildOnly = new THREE.Group();
  scene.add(world);
  let trainGroup = null, smoke = [], cab = false, lastDims = "";

  // ---------- helpers ----------
  const box = (w, h, d, c, x, y, z, shadow = true) => {
    const m = new THREE.Mesh(BOX, mat(c)); m.scale.set(w, h, d); m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true; return m;
  };
  // Instanced boxes: each item {x,y,z,len,h,w,ang}. Fast for thousands of ties and rail pieces.
  function instanced(items, c) {
    if (!items.length) return null;
    const im = new THREE.InstancedMesh(BOX, mat(c), items.length), m = new THREE.Matrix4(),
      q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    items.forEach((it, i) => {
      q.setFromAxisAngle(up, -it.ang);
      m.compose(new THREE.Vector3(it.x, it.y, it.z), q, new THREE.Vector3(it.len, it.h, it.w));
      im.setMatrixAt(i, m);
    });
    im.receiveShadow = true;
    return im;
  }
  function segs(out, pts, ox, oz, y, w, h) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
      out.push({ x: ox + (x1 + x2) / 2, y, z: oz + (z1 + z2) / 2, len: Math.hypot(x2 - x1, z2 - z1) * 1.04, h, w, ang: Math.atan2(z2 - z1, x2 - x1) });
    }
  }

  // ---------- static scene: table, terrain, track, scenery ----------
  function rebuild() {
    scene.remove(world); world = new THREE.Group(); buildOnly = new THREE.Group(); world.add(buildOnly);
    const W = G.cols, H = G.rows, O = G.scale === "O";
    // table, legs, floor
    world.add(box(W + .3, .3, H + .3, COL.wood, W / 2, -.151, H / 2));
    const top = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat(COL.grass));
    top.rotation.x = -Math.PI / 2; top.position.set(W / 2, 0, H / 2); top.receiveShadow = true; world.add(top);
    for (const [lx, lz] of [[.4, .4], [W - .4, .4], [.4, H - .4], [W - .4, H - .4]]) world.add(box(.25, 2.4, .25, COL.wood, lx, -1.5, lz, false));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W * 4 + 20, H * 4 + 20), mat(COL.floor));
    floor.rotation.x = -Math.PI / 2; floor.position.set(W / 2, -2.7, H / 2); floor.receiveShadow = true; world.add(floor);

    // grid lines (build mode only)
    const gp = [];
    for (let x = 0; x <= W; x++) gp.push(x, .004, 0, x, .004, H);
    for (let z = 0; z <= H; z++) gp.push(0, .004, z, W, .004, z);
    const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(gp, 3));
    buildOnly.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .15 })));

    const ballast = [], ties = [], rails = [], dimRails = [], center = [], deck = [];
    const gauge = O ? .15 : .11, railY = .045;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, ter = G.terrain ? G.terrain[i] : "", tile = G.grid[i], z = G.zones ? G.zones[i] : null;
      const cx = x + .5, cz = y + .5;
      // terrain
      if (ter === "water" || ter === "rbridge") world.add(box(1, .02, 1, COL.water, cx, .003, cz, false));
      if (ter === "mtn") {
        if (tile && PIECES[tile.t]) { // rock cut: a low rocky mound the track runs through
          world.add(box(1, .03, 1, COL.rock, cx, .012, cz, false));
        } else {
          const h = .6 + ((x * 7 + y * 13) % 5) * .12;
          const cone = new THREE.Mesh(new THREE.ConeGeometry(.62, h, 6), mat(COL.mtn, { flatShading: true }));
          cone.position.set(cx, h / 2, cz); cone.rotation.y = (x * 3 + y) % 6; cone.castShadow = cone.receiveShadow = true; world.add(cone);
          const cap = new THREE.Mesh(new THREE.ConeGeometry(.62 * .3, h * .3, 6), mat(COL.snow, { flatShading: true }));
          cap.position.set(cx, h * .85 + .001, cz); cap.rotation.y = cone.rotation.y; world.add(cap);
        }
      }
      if (ter === "road" || ter === "rbridge") {
        const yy = ter === "rbridge" ? .05 : .008, c = ter === "rbridge" ? COL.rbridge : COL.road;
        world.add(box(.5, .012, .5, c, cx, yy, cz, false));
        const isRoad = (a, b) => { const t = (a < 0 || b < 0 || a >= W || b >= H) ? null : G.terrain[b * W + a]; return t === "road" || t === "rbridge"; };
        let dirs = [0, 1, 2, 3].filter(d => isRoad(x + DX[d], y + DY[d]));
        if (dirs.length === 1) dirs.push(opp(dirs[0]));
        for (const d of dirs) world.add(box(DX[d] ? .5 : .5, .012, DX[d] ? .5 : .5, c, cx + DX[d] * .25, yy, cz + DY[d] * .25, false));
      }
      if (z) { // zone overlay
        const p = new THREE.Mesh(new THREE.PlaneGeometry(.94, .94), new THREE.MeshBasicMaterial({ color: ZONE_COL[z], transparent: true, opacity: .35, depthWrite: false }));
        p.rotation.x = -Math.PI / 2; p.position.set(cx, .006, cz); buildOnly.add(p);
      }
      if (!tile) continue;
      if (PIECES[tile.t]) {
        const ps = tilePaths(tile), sw = PIECES[tile.t].sw, active = tile.st || 0;
        const lift = ter === "water" ? .06 : 0;
        ps.forEach(([a, b], k) => {
          const curve = opp(a) !== b, n = curve ? 10 : 2, pts = [];
          for (let j = 0; j <= n; j++) pts.push(pathPt(a, b, j / n, 1));
          segs(ballast, pts, x, y, .01 + lift, gauge * 3.2, .02);
          if (lift) segs(deck, pts, x, y, lift - .02, gauge * 4.2, .04);
          const tn = curve ? 5 : 6;
          for (let j = 0; j < tn; j++) {
            const t = (j + .5) / tn, p = pathPt(a, b, t, 1), q = pathPt(a, b, Math.min(1, t + .01), 1);
            ties.push({ x: x + p[0], y: .026 + lift, z: y + p[1], len: .06, h: .016, w: gauge * 2.9, ang: Math.atan2(q[1] - p[1], q[0] - p[0]) });
          }
          const dim = sw && k !== active;
          for (const off of [-gauge, gauge]) segs(dim ? dimRails : rails, offset(pts, off), x, y, railY + lift, .022, .03);
          if (O) segs(center, pts, x, y, railY + lift, .018, .026); // the third rail
        });
        if (lift) for (const s of [-.35, .35]) world.add(box(.12, .3, .12, COL.platform, cx + s, -.12, cz + s, false));
        if (sw) { // switch stand with a lamp: green = straight, amber = diverging
          const [p] = ps[0], [ex, ez] = [[.5, 0], [1, .5], [.5, 1], [0, .5]][p];
          const side = p % 2 ? [0, .28] : [.28, 0];
          const lx = x + ex + (.5 - ex) * .3 + side[0], lz = y + ez + (.5 - ez) * .3 + side[1];
          world.add(box(.04, .16, .04, 0x333333, lx, .08, lz));
          const lamp = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: active ? 0xf0b44c : 0x6fdc6f }));
          lamp.position.set(lx, .19, lz); world.add(lamp);
        }
      } else addScenery(tile.t, cx, cz, x, y);
    }
    for (const [items, c] of [[ballast, COL.ballast], [deck, COL.deck], [ties, COL.tie], [rails, COL.rail], [dimRails, 0x777777], [center, COL.center]]) {
      const im = instanced(items, c); if (im) world.add(im);
    }
    scene.add(world);
    setMode();
    const dims = W + "x" + H;
    if (dims !== lastDims) { lastDims = dims; resetCamera(); }
    // sun and its shadow box cover the table
    const r = Math.max(W, H);
    sun.position.set(W / 2 - r * .4, r * 1.2, H / 2 - r * .7); sun.target.position.set(W / 2, 0, H / 2);
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: .5, far: r * 4 });
    sun.shadow.camera.updateProjectionMatrix();
  }

  function addScenery(t, cx, cz, x, y) {
    const g = new THREE.Group(); g.position.set(cx, 0, cz);
    if (t === "tree") {
      for (const [dx, dz, s] of [[-.15, -.1, 1], [.18, .12, .85], [.12, -.22, .65]]) {
        g.add(box(.05 * s, .18 * s, .05 * s, COL.trunk, dx, .09 * s, dz));
        const c = new THREE.Mesh(new THREE.ConeGeometry(.2 * s, .5 * s, 7), mat(COL.leaf, { flatShading: true }));
        c.position.set(dx, .18 * s + .25 * s, dz); c.castShadow = true; g.add(c);
      }
    } else if (t === "house") {
      g.add(box(.55, .35, .45, COL.wall, 0, .175, 0));
      const roof = new THREE.Mesh(new THREE.ConeGeometry(.45, .26, 4), mat(COL.roof, { flatShading: true }));
      roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .8); roof.position.set(0, .35 + .13, 0); roof.castShadow = true; g.add(roof);
      g.add(box(.1, .18, .01, COL.trunk, 0, .09, .226));
      g.add(box(.1, .08, .01, 0x7fb7e0, -.17, .22, .226), box(.1, .08, .01, 0x7fb7e0, .17, .22, .226));
      g.rotation.y = ((x * 5 + y * 3) % 4) * Math.PI / 2;
    } else if (t === "station") {
      g.add(box(.9, .06, .3, COL.platform, 0, .03, .3));
      g.add(box(.7, .32, .4, COL.station, 0, .16, -.1));
      g.add(box(.82, .05, .52, COL.sroof, 0, .345, -.1));
      g.add(box(.12, .2, .01, COL.trunk, 0, .1, .101));
    }
    world.add(g);
  }

  // ---------- train ----------
  function makeTrain() {
    const O = G.scale === "O", w = O ? .42 : .34, L = .72, grp = new THREE.Group(), cars = [];
    const eng = new THREE.Group();
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(w * .42, w * .42, L * .7, 10), mat(COL.engine));
    boiler.rotation.z = Math.PI / 2; boiler.position.set(L * .12, .2, 0); boiler.castShadow = true; eng.add(boiler);
    eng.add(box(L * .3, w * .95, w * .95, 0x333333, -L * .33, .24, 0));     // cab
    eng.add(box(L, .06, w, COL.stripe, 0, .07, 0));                           // frame
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .14, 8), mat(0x444444));
    stack.position.set(L * .35, .36, 0); eng.add(stack);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe680 }));
    lamp.position.set(L / 2, .22, 0); eng.add(lamp);
    cars.push(eng);
    for (let i = 1; i < 5; i++) {
      const c = new THREE.Group();
      c.add(box(L, .22, w, CAR_COLS[(i - 1) % CAR_COLS.length], 0, .18, 0));
      c.add(box(L * .96, .05, w * .9, 0x222222, 0, .06, 0));
      cars.push(c);
    }
    cars.forEach(c => grp.add(c));
    for (let i = 0; i < 16; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshLambertMaterial({ color: 0xe6e6e6, transparent: true }));
      s.visible = false; grp.add(s); smoke.push(s);
    }
    grp.userData.cars = cars; return grp;
  }
  function placeTrain() {
    if (!train) { if (trainGroup) trainGroup.visible = false; return; }
    if (!trainGroup || trainGroup.userData.scale !== G.scale) {
      if (trainGroup) scene.remove(trainGroup);
      smoke = []; trainGroup = makeTrain(); trainGroup.userData.scale = G.scale; scene.add(trainGroup);
    }
    trainGroup.visible = true;
    const carLen = .72, gap = .82;
    trainGroup.userData.cars.forEach((c, i) => {
      const d = train.dist - i * gap, p1 = trailAt(d), p2 = trailAt(d - carLen);
      if (!p1 || !p2) { c.visible = false; return; }
      c.visible = true;
      const mx = (p1.x + p2.x) / 2, mz = (p1.y + p2.y) / 2;
      const onWater = G.terrain && G.terrain[Math.floor(mz) * G.cols + Math.floor(mx)] === "water";
      c.position.set(mx, onWater ? .06 : 0, mz);
      c.rotation.y = -Math.atan2(p1.y - p2.y, p1.x - p2.x);
    });
    smoke.forEach((s, i) => {
      const p = train.smoke[train.smoke.length - 1 - i];
      if (!p) { s.visible = false; return; }
      s.visible = !cab; s.position.set(p.x, .4 + (.6 - p.a) * .8, p.y); s.scale.setScalar(p.r * .8); s.material.opacity = p.a;
    });
  }

  // ---------- camera ----------
  function resetCamera() {
    const W = G.cols, H = G.rows, r = Math.max(W, H);
    controls.target.set(W / 2, 0, H / 2);
    camera.position.set(W / 2, r * .85, H / 2 + r * .75);
    controls.maxDistance = r * 2.5;
    controls.update();
  }
  function setCab(on) {
    cab = on && !!train; controls.enabled = !cab;
    if (!cab) { camera.fov = 45; camera.updateProjectionMatrix(); }
    return cab;
  }
  function updateCab() {
    const p1 = trailAt(train.dist), p0 = trailAt(train.dist - .25);
    if (!p1 || !p0) return;
    const dx = p1.x - p0.x, dz = p1.y - p0.y, l = Math.hypot(dx, dz) || 1;
    camera.fov = 70; camera.updateProjectionMatrix();
    // eye just above the front of the engine, looking down the line
    camera.position.set(p1.x + dx / l * .05, .5, p1.y + dz / l * .05);
    camera.lookAt(p1.x + dx / l * 3, .05, p1.y + dz / l * 3);
  }

  // ---------- input: tap = place / rotate / throw switch; drag = orbit ----------
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  let down = null, pointers = 0, painting = false;
  function cellAt(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
    if (!ray.ray.intersectPlane(plane, hit)) return null;
    const x = Math.floor(hit.x), y = Math.floor(hit.z);
    return (x < 0 || y < 0 || x >= G.cols || y >= G.rows) ? null : [x, y];
  }
  const el = renderer.domElement;
  el.addEventListener("pointerdown", e => {
    pointers++; down = pointers === 1 ? { x: e.clientX, y: e.clientY } : null;
    if (pointers === 1 && mode === "build" && zoneOf(tool) && !cab) {
      // zone tools paint by dragging, so one-finger orbit is paused while painting
      painting = true; controls.enabled = false; const c = cellAt(e); if (c) { paintZone(...c); rebuild(); }
    }
  });
  el.addEventListener("pointermove", e => { if (painting) { const c = cellAt(e); if (c) { const i = c[1] * G.cols + c[0], b = G.zones[i]; paintZone(...c); if (G.zones[i] !== b) rebuild(); } } });
  const up = e => {
    pointers = Math.max(0, pointers - 1);
    if (painting) { painting = false; controls.enabled = !cab; save(); down = null; return; }
    if (down && e.type === "pointerup" && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && !cab) { const c = cellAt(e); if (c) tap(...c); }
    down = null;
  };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);

  function setMode() { buildOnly.visible = mode === "build"; }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); renderer.domElement.style.width = w + "px"; renderer.domElement.style.height = h + "px";
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(host);

  function frame() {
    placeTrain();
    if (cab && train) updateCab(); else { if (cab) setCab(false); controls.update(); }
    renderer.render(scene, camera);
  }
  resize();
  return { rebuild, frame, setMode, setCab, resetCamera, get cab() { return cab; } };
}
