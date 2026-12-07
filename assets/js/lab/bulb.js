// 3D fractal: the Mandelbulb, ray-marched on the graphics chip with soft light, shadows-by-occlusion and glow.
// Drag to orbit, pinch or wheel to zoom. Quality adapts to the device so phones stay smooth.
export default function bulb(lab) {
  const { c, g: gl } = lab.canvas(960, 640, { gl: true, label: lab.str('bulb') });
  c.style.touchAction = 'none';
  if (!gl) { lab.msg(lab.str('noMedia')); return; }
  const fs = `precision highp float;
uniform vec2 res;uniform vec3 ro;uniform vec3 cf,cr,cu;uniform float pw,tm,bright;uniform int pal;uniform float detail;
vec3 palette(float t){
  if(pal==1)return .5+.5*cos(6.2831*(vec3(1.,.9,.8)*t+vec3(.0,.15,.3)));
  if(pal==2)return clamp(vec3(1.4*t+.1,1.3*t*t,.25*t*t*t),0.,1.)*vec3(1.,.85,.7)+vec3(.12,.04,.02);
  if(pal==3)return .5+.5*cos(6.2831*(vec3(.8,.9,1.)*t+vec3(.55,.45,.35)));
  return .5+.5*cos(6.2831*(t+vec3(.0,.33,.67)));}
float de(vec3 p,out float trap){vec3 z=p;float dr=1.,r=0.;trap=1e9;
  for(int i=0;i<9;i++){r=length(z);if(r>2.)break;
    float th=acos(clamp(z.y/r,-1.,1.))*pw+tm;float ph=atan(z.z,z.x)*pw;
    dr=pow(r,pw-1.)*pw*dr+1.;float zr=pow(r,pw);
    z=zr*vec3(sin(th)*cos(ph),cos(th),sin(th)*sin(ph))+p;trap=min(trap,dot(z,z));}
  return .5*log(r)*r/dr;}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*res)/res.y;
  vec3 rd=normalize(cf*1.35+uv.x*cr+uv.y*cu);
  float t=0.,tr=0.,d=0.;int st=0;bool hit=false;float glow=0.;
  // start at the bounding sphere
  float b=dot(ro,rd),cc=dot(ro,ro)-1.44,h=b*b-cc;
  if(h>0.){t=max(0.,-b-sqrt(h));
    for(int i=0;i<160;i++){vec3 p=ro+rd*t;d=de(p,tr);glow+=.012/(.04+d*d*40.);
      if(d<detail*t){hit=true;break;}t+=d*.9;st=i;if(t>8.)break;}}
  vec3 bg=mix(vec3(.02,.02,.05),vec3(.10,.07,.16),uv.y+.5);
  vec3 col=bg;
  if(hit){vec3 p=ro+rd*t;float e=max(.0006,detail*t);float tt;
    vec3 n=normalize(vec3(de(p+vec3(e,0,0),tt)-de(p-vec3(e,0,0),tt),de(p+vec3(0,e,0),tt)-de(p-vec3(0,e,0),tt),de(p+vec3(0,0,e),tt)-de(p-vec3(0,0,e),tt)));
    float ao=1.-float(st)/160.;ao=pow(ao,2.2);
    vec3 L=normalize(vec3(.6,.8,-.4)),L2=normalize(vec3(-.7,-.2,.6));
    float dif=max(dot(n,L),0.),dif2=max(dot(n,L2),0.)*.35,rim=pow(1.-max(dot(n,-rd),0.),3.);
    float spec=pow(max(dot(reflect(rd,n),L),0.),40.);
    vec3 base=palette(clamp(sqrt(tr)*.55,0.,1.));
    col=base*(.12+dif*1.1+dif2)*ao+spec*.6*ao+rim*base*.6;
    col=mix(col,bg,1.-exp(-.02*t*t));}
  col+=palette(.6)*glow*.04*bright;
  col=col/(1.+col);col=pow(col,vec3(.4545));
  col*=1.-.25*dot(uv,uv);
  gl_FragColor=vec4(col,1.);}`;
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n), u = Object.fromEntries(['res', 'ro', 'cf', 'cr', 'cu', 'pw', 'tm', 'pal', 'detail', 'bright'].map((n) => [n, U(n)]));

  let yaw = .6, pitch = .35, dist = 3.4, power = 8, pal = 0, morph = true, spin = !lab.reduce, q = .6, dirty = true, idle = 0, tm = 0, fast = false;
  const DEF = { yaw: .6, pitch: .35, dist: 3.4 };
  function resize(scale) { const r = c.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1) * scale, w = Math.max(64, Math.round(r.width * k)), h = Math.max(48, Math.round(r.height * k)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }
  function render(scale) {
    resize(scale);
    const ro = [Math.cos(pitch) * Math.sin(yaw) * dist, Math.sin(pitch) * dist, -Math.cos(pitch) * Math.cos(yaw) * dist];
    const n = Math.hypot(...ro), f = ro.map((v) => -v / n), up = [0, 1, 0];
    let r = [f[2] * up[1] - f[1] * up[2], f[0] * up[2] - f[2] * up[0], f[1] * up[0] - f[0] * up[1]]; const rn = Math.hypot(...r); r = r.map((v) => v / rn);
    const uu = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    gl.viewport(0, 0, c.width, c.height); gl.uniform2f(u.res, c.width, c.height); gl.uniform3fv(u.ro, ro); gl.uniform3fv(u.cf, f); gl.uniform3fv(u.cr, r.map((v) => -v)); gl.uniform3fv(u.cu, uu.map((v) => -v));
    gl.uniform1f(u.pw, power); gl.uniform1f(u.tm, tm); gl.uniform1i(u.pal, pal); gl.uniform1f(u.detail, scale < .6 ? .0025 : .0011); gl.uniform1f(u.bright, 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // pointers: drag orbits, pinch / wheel zooms
  const pts = new Map(); let pinch0 = null;
  const poke = () => { dirty = true; idle = 0; };
  c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), s: dist }; } });
  c.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return; const r = c.getBoundingClientRect();
    if (pts.size === 1) { yaw += (e.clientX - p.x) / r.width * 4; pitch = Math.max(-1.45, Math.min(1.45, pitch + (e.clientY - p.y) / r.height * 3)); poke(); }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && pinch0) { const [a, b] = [...pts.values()]; dist = Math.max(1.25, Math.min(5, pinch0.s * pinch0.d / Math.hypot(a.x - b.x, a.y - b.y))); poke(); }
  });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = null; };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', (e) => { e.preventDefault(); dist = Math.max(1.25, Math.min(5, dist * Math.exp(e.deltaY * .001))); poke(); }, { passive: false });

  lab.group(lab.str('shape'), [['8', 'Bulb 8'], ['4', 'Bulb 4'], ['3', 'Bulb 3'], ['12', 'Bulb 12']], '8', (k) => { power = +k; poke(); });
  lab.group(lab.str('palette'), [['0', '🌈'], ['1', '🎨'], ['2', '🔥'], ['3', '🌊']], '0', (k) => { pal = +k; poke(); });
  lab.group(lab.str('motion'), [['spin', '🔄 ' + lab.str('spin')], ['morph', '🫧 ' + lab.str('morph')], ['still', '⏸ ' + lab.str('still')]], spin ? 'spin' : 'still', (k) => { spin = k !== 'still'; morph = k === 'morph'; if (k === 'spin') tm = 0; poke(); });
  lab.button(lab.str('reset'), () => { yaw = DEF.yaw; pitch = DEF.pitch; dist = DEF.dist; tm = 0; poke(); }, { icon: '⟲' });
  lab.button(lab.str('photo'), () => { render(1); lab.savePNG(c, 'mandelbulb'); dirty = true; }, { icon: '📸', primary: true });
  lab.onKey((e) => {
    if (e.key === 'ArrowLeft') yaw -= .12; else if (e.key === 'ArrowRight') yaw += .12; else if (e.key === 'ArrowUp') pitch = Math.min(1.45, pitch + .1); else if (e.key === 'ArrowDown') pitch = Math.max(-1.45, pitch - .1);
    else if (e.key === '+' || e.key === '=') dist = Math.max(1.25, dist * .9); else if (e.key === '-' || e.key === '_') dist = Math.min(5, dist * 1.1); else return;
    e.preventDefault(); poke();
  });
  new ResizeObserver(poke).observe(c);
  // adaptive quality: moving frames render at a lower resolution; when still, one sharp frame
  lab.loop((dt) => {
    const moving = spin || pts.size > 0 || idle < .12;
    if (spin) { yaw += dt * .25; if (morph) tm += dt * .6; dirty = true; }
    if (dirty) {
      dirty = false; render(moving ? q : 1); fast = moving; idle += dt;
      if (moving) { if (dt > .045) q = Math.max(.3, q * .92); else if (dt < .022) q = Math.min(.9, q * 1.04); }
    } else { idle += dt; if (fast && idle > .3) { render(1); fast = false; } }
  });
}
