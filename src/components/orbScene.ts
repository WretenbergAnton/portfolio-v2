/**
 * Zeros orb, ritad med WebGL utan bibliotek: lysande kulor på ett klot som vrider sig i rummet.
 * Formen, färgerna och rörelsen är de som Zero har, men kulorna är färre och större, så att var
 * och en syns i den här storleken. Djupet syns på flera sätt: det som är nära är större, ljusare och
 * skarpare än det som är långt bort, de främre kulorna skymmer dem bakom, varje kula har en ljus och
 * en mörk sida, och klotets fram- och baksida rör sig åt var sitt håll.
 */

/** Vad Zero gör. Orben rör sig olika i vart och ett av lägena. */
export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking'

export type OrbScene = {
  /** Byter läge. Orben glider över i det nya. */
  setState(state: OrbState): void
  /** Slutar rita och lämnar tillbaka det som scenen har tagit. */
  stop(): void
}

/** Antalet kulor. Nio av tio ligger på klotets yta, resten en bit in i det. */
const COUNT = 1500

/** Ögats avstånd till klotets mitt, i klotradier. Närmare än så blir skillnaden mellan fram och bak för stor. */
const CAMERA = 3.3

/** Hur stort klotet är på scenen: med 1.95 fyller det knappt två tredjedelar av höjden i vila. */
const FOCAL = 1.95

/** Hur mycket orben rör på sig i varje läge, och hur fort den snurrar. */
const ACTIVITY: Record<OrbState, number> = { idle: 0, listening: 0.38, thinking: 0.62, speaking: 0.85 }
const SPIN: Record<OrbState, number> = { idle: 1, listening: 1.25, thinking: 1.6, speaking: 1.15 }

const VERTEX = `
// Simplex noise: Copyright (C) 2011 Ashima Arts (Ian McEwan), MIT License,
// https://github.com/ashima/webgl-noise
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}

attribute vec3 aPlace;   // var kulan ligger, på eller i ett klot med radien ett
attribute vec3 aColor;
attribute vec4 aKind;    // egen takt, storlek, ljusstyrka och hur mjuk kanten är
uniform mat3 uTurn;      // hur klotet är vridet
uniform float uTime, uVoice, uActivity, uPixels, uGlow, uCamera, uFocal, uMaxSize;
varying vec3 vColor;
varying float vBright, vSoft, vNear;
const vec3 LIGHT = vec3(-0.5145, 0.6174, 0.5951);   // snett uppifrån vänster, framför klotet

void main() {
  vec3 dir = normalize(aPlace);
  float r = length(aPlace);
  // Formen: klotet andas, buktar långsamt åt olika håll och sväller där rösten bär.
  float breath = 0.012 * sin(uTime * 0.9 + aKind.x * 6.2831);
  float shape = 0.11 * snoise(aPlace * 0.9 + vec3(uTime * 0.07, uTime * 0.05, -uTime * 0.04));
  float stir = uActivity * 0.06 * snoise(aPlace * 1.7 + vec3(0.0, uTime * 0.18, uTime * 0.11));
  float swell = snoise(aPlace * 1.6 + vec3(uTime * 0.16, -uTime * 0.12, aKind.x));
  float front = 0.82 + 0.36 * smoothstep(-1.0, 1.0, (uTurn * dir).z);
  float voice = uVoice * front * (0.16 + 0.18 * (0.5 + 0.5 * swell)) * r;
  vec3 p = uTurn * (aPlace + dir * (breath + shape + stir + voice));

  // Ögat ser längs z. Det som är nära ögat ritas större, och det är halva djupet.
  float scale = uFocal / (uCamera - p.z);
  gl_Position = vec4(p.xy * scale, 0.0, 1.0);
  float near = smoothstep(-1.05, 1.05, p.z);
  float layer = mix(1.0, 2.6, uGlow);
  gl_PointSize = min(aKind.y * uPixels * scale * layer * (1.0 + 0.3 * uVoice), uMaxSize);

  // Den andra halvan: baksidan är mörkare och oskarp, som bakom ett kort skärpedjup, och hela
  // klotet är lite ljusare på sidan som ljuset faller på.
  float side = 0.5 + 0.5 * dot(normalize(p), LIGHT);
  vColor = aColor;
  vNear = near;
  vBright = aKind.z * (1.0 + 0.12 * uActivity + 0.28 * uVoice) * mix(0.16, 1.0, near * near) * mix(0.76, 1.08, side);
  vSoft = mix(max(aKind.w, mix(0.9, 0.0, smoothstep(0.05, 0.7, near))), 1.0, uGlow);
}`

const FRAGMENT = `
precision highp float;
uniform float uGlow, uVoice;
varying vec3 vColor;
varying float vBright, vSoft, vNear;
const vec3 LIGHT = vec3(-0.5145, 0.6174, 0.5951);

void main() {
  vec2 uv = (gl_PointCoord - 0.5) * 2.0;
  float d = length(uv);
  if (d > 1.0) discard;

  if (uGlow > 0.5) {
    // Skenet runt kulan: stort och svagt, och ljuset läggs ihop där sken ligger över varandra.
    float a = (0.6 * (1.0 - smoothstep(0.0, 1.0, d)) + 0.4 * pow(1.0 - d, 2.0)) * (0.26 + 0.12 * uVoice);
    gl_FragColor = vec4(vColor * vBright * min(a * 1.6, 1.0), a);
    return;
  }

  // Kulan själv: en skarp kant nära ögat och en mjuk långt bort. Den är rund, så ljuset ger den en
  // ljus och en mörk sida och en liten blänk, och den skymmer det som ligger bakom.
  float edge = 1.0 - smoothstep(mix(0.66, 0.0, vSoft), mix(0.8, 1.0, vSoft), d);
  vec2 q = uv / 0.8;
  vec3 normal = vec3(q.x, -q.y, sqrt(max(0.0, 1.0 - dot(q, q))));
  float diffuse = max(dot(normal, LIGHT), 0.0);
  float glint = pow(max(dot(normal, normalize(LIGHT + vec3(0.0, 0.0, 1.0))), 0.0), 26.0);
  float round = (1.0 - vSoft) * vNear;
  vec3 color = vColor * vBright * mix(1.0, 0.62 + 0.6 * diffuse, round) + vec3(1.0, 0.92, 0.88) * glint * 0.5 * round;
  gl_FragColor = vec4(color, edge * mix(1.0, 0.5, vSoft));
}`

/** Samma slumptal varje gång, så att orben ser likadan ut vid varje besök. */
function seeded(seed: number) {
  let value = seed
  return () => (value = (value * 16807) % 2147483647) / 2147483647
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/** Kulornas platser, färger och sort. Färgen går från orange vid polerna över rött till rosa längs ena sidan. */
function particles() {
  const place = new Float32Array(COUNT * 3)
  const color = new Float32Array(COUNT * 3)
  const kind = new Float32Array(COUNT * 4)
  const random = seeded(1337)
  const golden = Math.PI * (3 - Math.sqrt(5))
  const surface = Math.floor(COUNT * 0.9)
  const orange = [1, 0.541, 0.122]
  const red = [1, 0.227, 0.333]
  const pink = [1, 0.122, 0.722]

  for (let i = 0; i < COUNT; i++) {
    let x: number, y: number, z: number, r: number
    if (i < surface) {
      // Jämnt över ytan längs en spiral, och lite ur led så att spiralen inte syns.
      const height = 1 - ((i + 0.5 + (random() - 0.5) * 0.5) / surface) * 2
      const ring = Math.sqrt(Math.max(0, 1 - height * height))
      const angle = golden * i + (random() - 0.5) * 0.16
      r = 1 + (random() - 0.5) * 0.03
      x = Math.cos(angle) * ring * r
      y = height * r
      z = Math.sin(angle) * ring * r
    } else {
      const height = random() * 2 - 1
      const angle = random() * Math.PI * 2
      const ring = Math.sqrt(1 - height * height)
      r = 1 - 0.55 * Math.pow(random(), 1.6)
      x = Math.cos(angle) * ring * r
      y = height * r
      z = Math.sin(angle) * ring * r
    }
    place.set([x, y, z], i * 3)

    const warm = smoothstep(0.35, 0.95, Math.abs(y / r))
    const cool = Math.min(1, Math.max(0, 0.55 * (1 - Math.abs(y / r)) + 0.45 * smoothstep(-0.2, 0.9, x / r)))
    const t = Math.min(1, Math.max(0, (cool - warm * 0.8) * 1.25 - 0.05 + (random() - 0.5) * 0.12))
    const [from, to, mix] = t < 0.5 ? [orange, red, t * 2] : [red, pink, (t - 0.5) * 2]
    color.set(
      from.map((channel, index) => channel + (to[index] - channel) * mix),
      i * 3,
    )

    const size = random()
    kind.set(
      [
        random(),
        0.068 + Math.pow(size, 3) * 0.04,
        0.92 + random() * 0.3 + (size > 0.93 ? 0.15 : 0),
        random() < 0.15 ? 0.4 + random() * 0.4 : random() * 0.12,
      ],
      i * 4,
    )
  }
  return { place, color, kind }
}

function program(gl: WebGLRenderingContext) {
  const built = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null
    gl.attachShader(built, shader)
  }
  gl.linkProgram(built)
  return gl.getProgramParameter(built, gl.LINK_STATUS) ? built : null
}

/** Hur högt Zero låter när han pratar: stavelser, pauser mellan fraserna och en topp ibland. */
function speech(time: number) {
  const syllable = Math.pow(0.5 + 0.5 * Math.sin(time * 2 * Math.PI * 1.1 + Math.sin(time * 0.6) * 1.2), 1.4)
  const phrase = Math.max(0, Math.sin(time * 0.35) * 0.6 + 0.55)
  const drift = 0.65 + 0.35 * Math.sin(time * 0.45 + 1) * Math.cos(time * 0.21)
  const peak = Math.pow(Math.max(0, Math.sin(time * 0.5 + 2.1)), 16) * 0.8
  return Math.min(1, (syllable * drift * 0.7 + peak) * (phrase > 0.15 ? 1 : 0))
}

/** Klotets vridning: först runt sin egen axel, sedan lutad framåt och åt sidan. Kolumnvis, som WebGL vill ha den. */
function turn(spin: number, pitch: number, roll: number) {
  const [cy, sy, cx, sx, cz, sz] = [
    Math.cos(spin),
    Math.sin(spin),
    Math.cos(pitch),
    Math.sin(pitch),
    Math.cos(roll),
    Math.sin(roll),
  ]
  // Rz · Rx · Ry
  return [
    cz * cy - sz * sx * sy,
    sz * cy + cz * sx * sy,
    -cx * sy,
    -sz * cx,
    cz * cx,
    sx,
    cz * sy + sz * sx * cy,
    sz * sy - cz * sx * cy,
    cx * cy,
  ]
}

/**
 * Börjar rita orben på en canvas och fortsätter så länge den syns i fönstret. Ger null där WebGL
 * inte finns, och då får bilden av orben stå kvar. onDrawn anropas när den första bilden är ritad
 * och onLost om webbläsaren tar tillbaka grafikminnet.
 */
export function startOrb(canvas: HTMLCanvasElement, onDrawn: () => void, onLost: () => void): OrbScene | null {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
  const shaders = gl && program(gl)
  if (!gl || !shaders) return null

  gl.useProgram(shaders)
  const data = particles()
  const buffers: (WebGLBuffer | null)[] = []
  for (const [name, values, size] of [
    ['aPlace', data.place, 3],
    ['aColor', data.color, 3],
    ['aKind', data.kind, 4],
  ] as const) {
    const at = gl.getAttribLocation(shaders, name)
    buffers.push(gl.createBuffer())
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.at(-1)!)
    gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0)
  }
  // Kulorna ritas bakifrån och framåt, så att de främre skymmer de bakre. Ordningen räknas om i varje bild.
  const order = new Uint16Array(COUNT).map((_, index) => index)
  const depth = new Float32Array(COUNT)
  buffers.push(gl.createBuffer())
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.at(-1)!)
  const uniform = (name: string) => gl.getUniformLocation(shaders, name)
  const [uTurn, uTime, uVoice, uActivity, uPixels, uGlow] = [
    uniform('uTurn'),
    uniform('uTime'),
    uniform('uVoice'),
    uniform('uActivity'),
    uniform('uPixels'),
    uniform('uGlow'),
  ]
  gl.uniform1f(uniform('uCamera'), CAMERA)
  gl.uniform1f(uniform('uFocal'), FOCAL)
  gl.uniform1f(uniform('uMaxSize'), (gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array)[1])
  gl.clearColor(0, 0, 0, 1)
  gl.disable(gl.DEPTH_TEST)
  gl.enable(gl.BLEND)

  let state: OrbState = 'idle'
  let [time, spin, voice, activity, speed] = [0, 0.6, 0, ACTIVITY.idle, SPIN.idle]
  let [pointerX, pointerY, leanX, leanY] = [0, 0, 0, 0]
  let [last, request, visible, sized, drawn] = [0, 0, false, false, false]

  const frame = (now: number) => {
    request = requestAnimationFrame(frame)
    const step = Math.min(0.05, (now - last) / 1000)
    last = now
    time += step
    // Varje värde glider mot sitt mål, lika fort oavsett hur ofta skärmen ritas.
    const toward = (rate: number) => 1 - Math.exp(-rate * step)
    const loud = state === 'speaking' ? speech(time) : state === 'listening' ? 0.12 + 0.1 * Math.sin(time * 2.3) : 0
    voice += (loud - voice) * toward(loud > voice ? 3.2 : 1.6)
    activity += (ACTIVITY[state] - activity) * toward(2.2)
    speed += (SPIN[state] - speed) * toward(1.5)
    leanX += (pointerX - leanX) * toward(3)
    leanY += (pointerY - leanY) * toward(3)

    const sway = 0.6 + 0.4 * Math.sin(time * 0.21) * Math.cos(time * 0.083 + 1.3)
    spin += step * 0.17 * speed * (0.7 + sway)
    const pitch = 0.2 + 0.1 * Math.sin(time * 0.13) + 0.05 * Math.sin(time * 0.31 + 2) - leanY * 0.3
    const roll = -0.18 + 0.04 * Math.sin(time * 0.17 + 0.7)

    const turned = turn(spin + leanX * 0.45, pitch, roll)
    for (let i = 0; i < COUNT; i++) {
      depth[i] = turned[2] * data.place[i * 3] + turned[5] * data.place[i * 3 + 1] + turned[8] * data.place[i * 3 + 2]
    }
    order.sort((a, b) => depth[a] - depth[b])
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.DYNAMIC_DRAW)

    gl.uniformMatrix3fv(uTurn, false, turned)
    gl.uniform1f(uTime, time)
    gl.uniform1f(uVoice, voice)
    gl.uniform1f(uActivity, activity)
    gl.clear(gl.COLOR_BUFFER_BIT)
    // Först skenet runt kulorna, där ljuset läggs ihop, sedan kulorna själva, som täcker det bakom sig.
    gl.uniform1f(uGlow, 1)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
    gl.drawElements(gl.POINTS, COUNT, gl.UNSIGNED_SHORT, 0)
    gl.uniform1f(uGlow, 0)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    gl.drawElements(gl.POINTS, COUNT, gl.UNSIGNED_SHORT, 0)
    if (!drawn) {
      drawn = true
      onDrawn()
    }
  }

  // Ritar bara när orben syns: i fönstret, i en flik som är framme och med en yta att rita på.
  const restart = () => {
    cancelAnimationFrame(request)
    if (!visible || !sized || document.hidden) return
    last = performance.now()
    request = requestAnimationFrame(frame)
  }

  const resizeObserver = new ResizeObserver(([entry]) => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const side = Math.round(Math.min(entry.contentRect.width, entry.contentRect.height) * ratio)
    sized = side > 0
    if (sized && canvas.width !== side) {
      canvas.width = canvas.height = side
      gl.viewport(0, 0, side, side)
      gl.uniform1f(uPixels, side / 2)
    }
    restart()
  })
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    restart()
  })
  // Orben vänder sig lite mot pekaren, var den än är i fönstret. Ett finger som scrollar räknas inte.
  const follow = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    pointerX = (event.clientX / window.innerWidth) * 2 - 1
    pointerY = (event.clientY / window.innerHeight) * 2 - 1
  }
  const lost = (event: Event) => {
    event.preventDefault()
    stop()
    onLost()
  }
  const stop = () => {
    cancelAnimationFrame(request)
    resizeObserver.disconnect()
    visibilityObserver.disconnect()
    window.removeEventListener('pointermove', follow)
    document.removeEventListener('visibilitychange', restart)
    canvas.removeEventListener('webglcontextlost', lost)
    for (const buffer of buffers) gl.deleteBuffer(buffer)
    gl.deleteProgram(shaders)
  }

  resizeObserver.observe(canvas)
  visibilityObserver.observe(canvas)
  window.addEventListener('pointermove', follow, { passive: true })
  document.addEventListener('visibilitychange', restart)
  canvas.addEventListener('webglcontextlost', lost)

  return {
    setState(next) {
      state = next
    },
    stop,
  }
}
