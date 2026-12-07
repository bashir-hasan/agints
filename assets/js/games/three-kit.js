// Shared 3D setup for games and Lab experiments (three.js, served from this site).
// Quality: "high" uses shadows, antialiasing and full pixel density; "low" is for older phones.
// If frames are slow in the first seconds, quality drops to low automatically.
let T = null;
export async function loadThree() { return T || (T = await import('/assets/vendor/three/three.module.min.js')); }
export function lowGfx() { try { return localStorage.getItem('agints.lowgfx') === '1'; } catch (e) { return false; } }
// '1' = simple, '0' = full chosen by the person (no automatic switch), missing = automatic
export function gfxChosen() { try { return localStorage.getItem('agints.lowgfx') != null; } catch (e) { return true; } }
export function setLowGfx(v) { try { localStorage.setItem('agints.lowgfx', v ? '1' : '0'); } catch (e) {} }

export async function scene3d(host, opts = {}) {
  const THREE = await loadThree();
  const aspect = opts.aspect || 4 / 3; let low = lowGfx(); const auto = !gfxChosen();
  const renderer = new THREE.WebGLRenderer({ antialias: !low, alpha: false, preserveDrawingBuffer: !!opts.keep, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 2));
  renderer.shadowMap.enabled = !low; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const canvas = renderer.domElement; canvas.className = opts.cls || 'gcanvas g3d'; canvas.style.aspectRatio = String(aspect); canvas.style.touchAction = 'none';
  host.prepend ? host.prepend(canvas) : host.append(canvas);
  const scene = new THREE.Scene(); if (opts.bg != null) scene.background = new THREE.Color(opts.bg);
  if (opts.fog) scene.fog = new THREE.Fog(opts.fog[0], opts.fog[1], opts.fog[2]);
  const camera = new THREE.PerspectiveCamera(opts.fov || 45, aspect, .1, opts.far || 500);
  // lights: soft sky light + a sun that casts shadows
  const hemi = new THREE.HemisphereLight(opts.sky || 0xdfe8ff, opts.ground || 0x2a2438, opts.hemi ?? 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, opts.sun ?? 2.2); sun.position.set(...(opts.sunPos || [6, 14, 8])); sun.castShadow = !low;
  const ss = opts.shadowSize || 14; Object.assign(sun.shadow.camera, { left: -ss, right: ss, top: ss, bottom: -ss, near: .5, far: 60 }); sun.shadow.mapSize.set(low ? 512 : opts.real ? 2048 : 1024, low ? 512 : opts.real ? 2048 : 1024); sun.shadow.radius = opts.real ? 4 : 1; sun.shadow.bias = -.0005;
  scene.add(sun); scene.add(sun.target);
  // realism: reflections from a generated studio room, plus bloom on bright things (full quality only)
  let composer = null, bloom = null;
  if (!low) {
    try {
      const [{ RoomEnvironment }, { EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all(['RoomEnvironment', 'EffectComposer', 'RenderPass', 'UnrealBloomPass', 'OutputPass'].map((n) => import('/assets/vendor/three/addons/' + n + '.js')));
      const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
      scene.environmentIntensity = opts.env ?? .4; hemi.intensity *= opts.real ? .12 : .45; sun.intensity *= .85; renderer.toneMappingExposure = .95;
      const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
      composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera));
      if (opts.real) { const { GTAOPass } = await import('/assets/vendor/three/addons/GTAOPass.js'); const ao = new GTAOPass(scene, camera, 640, 400); ao.updateGtaoMaterial({ radius: opts.aoRadius || .5, distanceExponent: 1.4, thickness: 1, scale: 1.1 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 }); ao.blendIntensity = opts.ao ?? .9; composer.addPass(ao); }
      if (opts.bloom !== 0) { bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), opts.bloom ?? .32, .45, .93); composer.addPass(bloom); }
      composer.addPass(new OutputPass());
    } catch (e) { composer = null; }
  }
  function fit() { const w = Math.max(1, Math.round(canvas.clientWidth || host.clientWidth || 640)), h = Math.max(1, Math.round(w / aspect)); renderer.setSize(w, h, false); if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); } camera.aspect = aspect; camera.updateProjectionMatrix(); }
  fit(); const ro = new ResizeObserver(fit); ro.observe(canvas);
  // pointer → point on a horizontal plane (y = height)
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  function pick(e, height = 0, normal) {
    const r = canvas.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, camera); if (normal) plane.normal.copy(normal); else plane.normal.set(0, 1, 0); plane.constant = -height;
    return ray.ray.intersectPlane(plane, hit) ? hit.clone() : null;
  }
  function pickObj(e, list) { const r = canvas.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, camera); const h = ray.intersectObjects(list, true); return h[0] || null; }
  // materials cache
  const mats = new Map();
  function mat(color, o = {}) { const k = color + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .5, metalness: .05 }, o))); return mats.get(k); }
  function mesh(geo, color, o = {}) { const m = new THREE.Mesh(geo, color instanceof THREE.Material || Array.isArray(color) ? color : mat(color, o.mat || {})); m.castShadow = o.cast !== false && !low; m.receiveShadow = !!o.receive && !low; if (o.add !== false) (o.parent || scene).add(m); return m; }
  // frame timing: drop to low quality if the first 90 frames are slow
  let frames = 0, tStart = 0, warned = false;
  function render() {
    if (composer) composer.render(); else renderer.render(scene, camera);
    if (!low && auto && !warned) { frames++; if (frames === 10) tStart = performance.now(); if (frames === 100) { const ms = (performance.now() - tStart) / 90; if (ms > 30) { warned = true; if (opts.onSlow) opts.onSlow(); } } }
  }
  function dispose() { ro.disconnect(); if (composer) composer.dispose(); if (scene.environment) scene.environment.dispose(); renderer.dispose(); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); mats.forEach((m) => m.dispose()); canvas.remove(); }
  // photo-real helpers: HDR sky / studio lighting, scanned PBR textures, glTF models (all served from this site)
  const texLoader = new THREE.TextureLoader(), cache = new Map();
  async function hdri(url, { background = false, blur = 0, intensity = 1, rotate = 0 } = {}) {
    const { RGBELoader } = await import('/assets/vendor/three/addons/RGBELoader.js');
    const tex = await new RGBELoader().loadAsync(url); tex.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = tex; scene.environmentIntensity = intensity; if (rotate) { scene.environmentRotation.y = rotate; scene.backgroundRotation.y = rotate; }
    if (background && !low) { scene.background = tex; scene.backgroundBlurriness = blur; scene.backgroundIntensity = intensity; }
    return tex;
  }
  function pbr(name, { repeat = [1, 1], color, rough = 1, normal = 1, mat = {} } = {}) {
    const base = '/assets/real/tex/' + name + '/', load = (f, srgb) => { const k = base + f + repeat; if (!cache.has(k)) { const t = texLoader.load(base + f + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = low ? 2 : 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; cache.set(k, t); } return cache.get(k); };
    return new THREE.MeshStandardMaterial(Object.assign({ map: load('diff', true), normalMap: low ? null : load('nor'), normalScale: new THREE.Vector2(normal, normal), roughnessMap: load('rough'), roughness: rough, metalness: 0, color: color ?? 0xffffff }, mat));
  }
  let gltfL = null;
  async function model(name) {
    const k = 'm:' + name; if (!cache.has(k)) cache.set(k, (async () => { if (!gltfL) { const { GLTFLoader } = await import('/assets/vendor/three/addons/GLTFLoader.js'); gltfL = new GLTFLoader(); } const g = await gltfL.loadAsync('/assets/real/models/' + name + '.glb'); g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = !low; o.receiveShadow = !low; } }); return g.scene; })());
    return (await cache.get(k)).clone(true);
  }
  return { THREE, scene, camera, renderer, canvas, sun, hemi, render, pick, pickObj, mat, mesh, fit, dispose, low, hdri, pbr, model, composer: () => composer };
}

/* Rounded box geometry (bevelled look without extra libraries). */
export function roundedBox(THREE, w, h, d, r = .08, seg = 2) {
  const shape = new THREE.Shape(), x = -w / 2, y = -h / 2, rr = Math.min(r, w / 2, h / 2);
  shape.moveTo(x + rr, y); shape.lineTo(x + w - rr, y); shape.quadraticCurveTo(x + w, y, x + w, y + rr); shape.lineTo(x + w, y + h - rr); shape.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  shape.lineTo(x + rr, y + h); shape.quadraticCurveTo(x, y + h, x, y + h - rr); shape.lineTo(x, y + rr); shape.quadraticCurveTo(x, y, x + rr, y);
  const bev = Math.min(r, d / 2 - .001);
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(.001, d - bev * 2), bevelEnabled: true, bevelThickness: bev, bevelSize: bev * .6, bevelSegments: seg, curveSegments: 4 });
  g.translate(0, 0, -(d - bev * 2) / 2); g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g;
}

/* Mesh pool: keeps one mesh per item in a list, hides the rest. */
export function pool(k3, geo, mat, parent) {
  const list = [];
  return {
    sync(items, fn) {
      items.forEach((it, i) => { let m = list[i]; if (!m) { m = typeof geo === 'function' ? geo(it) : k3.mesh(geo, mat, parent ? { parent } : {}); list.push(m); } m.visible = true; fn(m, it, i); });
      for (let i = items.length; i < list.length; i++) list[i].visible = false;
    },
    clear() { list.forEach((m) => { m.visible = false; }); },
  };
}
export function ui(stage, cls, text) { const d = document.createElement('div'); d.className = cls; if (text) d.textContent = text; stage.append(d); return d; }

/* Text label drawn on a canvas, shown as a flat plane in the scene. set(text) redraws only when changed. */
export function label(k3, { w = 2, h = .5, size = 64, color = '#fff', weight = 800, align = 'left', font = 'Inter,sans-serif' } = {}) {
  const { THREE } = k3, cv = document.createElement('canvas'); cv.width = Math.round(size * w / h * 1.0); cv.height = size; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); k3.scene.add(m);
  let last = null;
  m.set = (t, col) => { const k = t + '|' + (col || color); if (k === last) return; last = k; g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = col || color; g.font = `${weight} ${Math.round(size * .78)}px ${font}`; g.textBaseline = 'middle'; g.textAlign = align; g.fillText(t, align === 'center' ? cv.width / 2 : align === 'right' ? cv.width - 2 : 2, size / 2); tex.needsUpdate = true; };
  return m;
}
