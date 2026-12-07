// Fractal explorer: Mandelbrot, Julia and Burning ship, drawn on the graphics chip (WebGL) with smooth colours.
export default function fractal(lab) {
  const W = 960, H = 640;
  const { c, g: gl, pos } = lab.canvas(W, H, { gl: true, label: lab.str('mandel') });
  c.style.touchAction = 'none';
  if (!gl) { lab.msg(lab.str('noMedia')); return; }
  let kind = 0, pal = 0, iter = 300, cx = -.6, cy = 0, scale = 3.2, jx = -.8, jy = .156, t0 = performance.now(), animJ = true, dirty = true;
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;uniform vec2 res,ctr,jc;uniform float sc,it;uniform int kind,pal;
  vec3 palette(float t){if(pal==0)return .5+.5*cos(6.28318*(t+vec3(.0,.1,.2)));if(pal==1)return .5+.5*cos(6.28318*(t*vec3(1.,1.,1.)+vec3(.0,.33,.67)));if(pal==2)return vec3(pow(t,.6),pow(t,1.6)*.85,pow(t,4.)*.6)*1.2;return .5+.5*cos(6.28318*(vec3(1.,.7,.4)*t+vec3(.0,.15,.2)));}
  void main(){vec2 uv=(gl_FragCoord.xy-.5*res)/res.y;vec2 z,c;if(kind==1){z=ctr+uv*sc;c=jc;}else{z=vec2(0.);c=ctr+uv*sc;}
  float n=0.;float r2=0.;for(int i=0;i<4000;i++){if(float(i)>=it)break;if(kind==2)z=abs(z);z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+c;r2=dot(z,z);if(r2>256.)break;n+=1.;}
  if(n>=it){gl_FragColor=vec4(0.02,0.02,0.05,1.);return;}float sm=n-log2(log2(r2))+4.;gl_FragColor=vec4(palette(sm*.025+.05),1.);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n), u = { res: U('res'), ctr: U('ctr'), jc: U('jc'), sc: U('sc'), it: U('it'), kind: U('kind'), pal: U('pal') };
  function resize() { const r = c.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width * k), h = Math.round(r.height * k); if (w > 0 && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; dirty = true; } }
  function render(now) {
    resize(); if (kind === 1 && animJ && !lab.reduce) { const t = (now - t0) / 9000; jx = .7885 * Math.cos(t * 6.283); jy = .7885 * Math.sin(t * 6.283); dirty = true; }
    if (!dirty) return; dirty = false;
    gl.viewport(0, 0, c.width, c.height); gl.uniform2f(u.res, c.width, c.height); gl.uniform2f(u.ctr, cx, cy); gl.uniform2f(u.jc, jx, jy); gl.uniform1f(u.sc, scale); gl.uniform1f(u.it, iter); gl.uniform1i(u.kind, kind); gl.uniform1i(u.pal, pal);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    zoomLbl.textContent = '×' + (3.2 / scale >= 1000 ? (3.2 / scale).toExponential(1) : (3.2 / scale).toFixed(1));
  }
  const toWorld = (p) => { const r = c.getBoundingClientRect(); return { x: cx + ((p.x - r.left) / r.width - .5) * scale * (r.width / r.height), y: cy - ((p.y - r.top) / r.height - .5) * scale }; };
  function zoomAt(e, f) { const r = c.getBoundingClientRect(), w = toWorld({ x: e.clientX, y: e.clientY }); scale *= f; if (scale < 2e-6) { scale = 2e-6; lab.msg(lab.str('detail') + ': max'); setTimeout(() => lab.msg(''), 1500); } const w2 = toWorld({ x: e.clientX, y: e.clientY }); cx += w.x - w2.x; cy += w.y - w2.y; dirty = true; }
  // pointers: drag to pan, tap to zoom in, pinch to zoom
  const pts = new Map(); let moved = false, pinch0 = null;
  c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), s: scale }; } });
  c.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return; const r = c.getBoundingClientRect();
    if (pts.size === 1) { const dx = e.clientX - p.x, dy = e.clientY - p.y; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; cx -= dx / r.height * scale; cy += dy / r.height * scale; dirty = true; }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && pinch0) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); moved = true; scale = Math.max(2e-6, pinch0.s * pinch0.d / d); dirty = true; }
  });
  c.addEventListener('pointerup', (e) => { const was = pts.size; pts.delete(e.pointerId); if (pts.size < 2) pinch0 = null; if (!moved && was === 1 && e.button !== 2) zoomAt(e, .45); });
  c.addEventListener('contextmenu', (e) => { e.preventDefault(); zoomAt(e, 2.2); });
  c.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e, Math.exp(e.deltaY * .0015)); }, { passive: false });
  const reset = () => { cx = kind === 0 ? -.6 : 0; cy = 0; scale = kind === 1 ? 3 : 3.2; if (kind === 2) { cx = -.45; cy = -.5; scale = 3.4; } dirty = true; };
  lab.group('', [['0', lab.str('mandel')], ['1', lab.str('julia')], ['2', lab.str('ship')]], '0', (k) => { kind = +k; reset(); });
  lab.group(lab.str('palette'), [['0', '🌈'], ['1', '🎨'], ['2', '🔥'], ['3', '🌊']], '0', (k) => { pal = +k; dirty = true; });
  lab.slider(lab.str('detail'), 100, 2000, 50, iter, (v) => { iter = v; dirty = true; });
  const ctr = { clientX: 0, clientY: 0 }; const mid = () => { const r = c.getBoundingClientRect(); return { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }; };
  lab.button(lab.str('zoomIn'), () => zoomAt(mid(), .5), { icon: '➕', primary: true });
  lab.button(lab.str('zoomOut'), () => zoomAt(mid(), 2), { icon: '➖' });
  lab.button(lab.str('reset'), reset, { icon: '⟲' });
  lab.button(lab.str('photo'), () => { render(performance.now()); lab.savePNG(c, 'fractal'); }, { icon: '📸' });
  const zoomLbl = lab.el('span', 'lx-badge', '×1'); lab.stage.append(zoomLbl);
  lab.onKey((e) => { const st = scale * .15; if (e.key === 'ArrowLeft') cx -= st; else if (e.key === 'ArrowRight') cx += st; else if (e.key === 'ArrowUp') cy += st; else if (e.key === 'ArrowDown') cy -= st; else if (e.key === '+' || e.key === '=') return zoomAt(mid(), .7); else if (e.key === '-' || e.key === '_') return zoomAt(mid(), 1.4); else if (e.key === '0') return reset(); else return; e.preventDefault(); dirty = true; });
  new ResizeObserver(() => { dirty = true; }).observe(c);
  lab.loop((dt, now) => render(now));
}
