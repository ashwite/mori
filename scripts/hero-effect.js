// HINTERGRUND DES STARTBEREICHS · Ein Standbild aus „Ponyo“ unter einer bewegten Wasseroberfläche, gezeichnet mit WebGL.
// Das Wasser bricht das Bild, Lichtnetze (Kaustiken) tanzen darüber, hin und wieder fällt ein Tropfen,
// und die weißen Blüten aus site-shell.js treiben auf der Oberfläche. Wo man mit der Maus darüberfährt oder tippt, entstehen Wellenringe.
//
// Wie es funktioniert: Der Shader rechnet für jeden Bildpunkt eine Höhe der Wasseroberfläche aus
// (leichte Dünung + Wellenringe der Tropfen). Aus dem Gefälle dieser Höhe wird die Neigung der Oberfläche.
// Um diese Neigung verschiebe ich die Stelle, an der ich das Bild lese. So sieht es aus, als würde das Wasser das Bild brechen.
(() => {
  const hero = document.querySelector('.hero')
  if (!hero) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  // Standbild ponyo050 aus „Ponyo“ von Studio Ghibli (siehe docs/quellen.md).
  const IMAGE = new URL('../assets/wasser.jpg', document.currentScript.src).href

  const canvas = document.createElement('canvas')
  canvas.className = 'hero-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  hero.prepend(canvas)
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) { canvas.remove(); return }

  // Höchstens so viele Tropfen gleichzeitig. Ältere werden überschrieben, ihre Ringe sind dann längst verebbt.
  const DROPS = 12

  const VERTEX = `#version 300 es
  in vec2 position;
  void main() { gl_Position = vec4(position, 0.0, 1.0); }`

  const FRAGMENT = `#version 300 es
  precision highp float;
  uniform sampler2D uImage;
  uniform vec2 uRes;       // Größe der Zeichenfläche in Bildpunkten
  uniform vec2 uImageSize; // Größe des Bilds in Bildpunkten
  uniform float uTime;
  uniform vec4 uDrops[${DROPS}]; // x, y (0 bis 1), Startzeit, Stärke
  out vec4 outColor;

  // Die Fläche ist breiter als hoch. Damit Ringe rund bleiben, rechne ich in Einheiten der Bildhöhe.
  float aspect() { return uRes.x / uRes.y; }

  // Die Höhe der Wasseroberfläche an einer Stelle.
  float height(vec2 p) {
    float t = uTime;
    // Dünung: ein paar langsame, schräg laufende Wellen.
    float h = 0.0;
    h += sin(p.x * 7.0 + p.y * 3.0 + t * 0.9) * 0.006;
    h += sin(p.x * -4.0 + p.y * 9.0 + t * 1.3) * 0.005;
    h += sin(p.x * 13.0 - p.y * 11.0 - t * 1.7) * 0.0025;
    // Wellenringe: Jeder Tropfen schickt einen Ring nach außen, der mit Zeit und Abstand leiser wird.
    for (int i = 0; i < ${DROPS}; i++) {
      vec4 d = uDrops[i];
      float age = t - d.z;
      if (d.w <= 0.0 || age < 0.0 || age > 6.0) continue;
      float dist = length(p - vec2(d.x * aspect(), d.y));
      float front = age * 0.32;                    // so weit ist der Ring schon gelaufen
      float ring = exp(-pow((dist - front) * 9.0, 2.0)); // nur nahe der Ringfront bewegt sich etwas
      h += sin((dist - front) * 70.0) * ring * d.w * 0.02 * exp(-age * 0.7) / (1.0 + dist * 4.0);
    }
    return h;
  }


  void main() {
    vec2 uv = gl_FragCoord.xy / uRes;
    vec2 p = vec2(uv.x * aspect(), uv.y);

    // Die Neigung der Oberfläche aus dem Unterschied der Höhe ein kleines Stück rechts und oben.
    float e = 0.0025;
    float h = height(p);
    vec2 slope = vec2(height(p + vec2(e, 0.0)) - h, height(p + vec2(0.0, e)) - h) / e;
    vec3 normal = normalize(vec3(-slope, 1.0));

    // Das Bild füllt die Fläche wie background-size: cover. Dann verschiebe ich die Lesestelle um die Neigung.
    vec2 scale = vec2(min(1.0, aspect() * uImageSize.y / uImageSize.x), min(1.0, uImageSize.x / (aspect() * uImageSize.y)));
    vec2 imageUv = (uv - 0.5) * scale + 0.5;
    imageUv += slope * 0.035;
    imageUv.y = 1.0 - imageUv.y;
    vec3 color = texture(uImage, clamp(imageUv, 0.001, 0.999)).rgb;

    // Kaustiken: Wo die Oberfläche das Licht bündelt, leuchten helle, netzartige Linien.
    float caustic = 0.0;
    vec2 c = p * 9.0 + slope * 1.5;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      c += vec2(sin(c.y * 1.3 + uTime * 0.6 + fi), cos(c.x * 1.1 - uTime * 0.5 + fi * 1.7));
      caustic += 1.0 / (1.0 + 40.0 * abs(sin(c.x) * sin(c.y)));
    }
    color += vec3(0.75, 1.0, 0.8) * pow(caustic / 3.0, 3.0) * 0.55;

    // Glanzlicht: Wo die Oberfläche zum Licht oben links geneigt ist, spiegelt sie hell.
    vec3 light = normalize(vec3(-0.5, 0.6, 1.0));
    float shine = pow(max(dot(reflect(-light, normal), vec3(0.0, 0.0, 1.0)), 0.0), 90.0);
    color += shine * 0.6;

    // Etwas abdunkeln und zum Rand hin dunkler werden lassen, damit Titel und Knopf gut lesbar bleiben.
    float vignette = smoothstep(1.3, 0.25, length((uv - 0.5) * vec2(1.4, 1.1)));
    color *= 0.62 * mix(0.55, 1.0, vignette);
    outColor = vec4(color, 1.0);
  }`

  function compile(type, source) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
  }
  const vertex = compile(gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT)
  if (!vertex || !fragment) { canvas.remove(); return }
  const program = gl.createProgram()
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.bindAttribLocation(program, 0, 'position')
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.remove(); return }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const uniform = name => gl.getUniformLocation(program, name)
  const uRes = uniform('uRes'), uImageSize = uniform('uImageSize'), uTime = uniform('uTime'), uDrops = uniform('uDrops')

  // TROPFEN · Jeder Tropfen ist x, y, Startzeit und Stärke. Ich schreibe sie reihum in eine feste Liste.
  const drops = new Float32Array(DROPS * 4)
  let nextDrop = 0
  let time = 0
  function drop(x, y, strength) {
    drops.set([x, y, time, strength], nextDrop * 4)
    nextDrop = (nextDrop + 1) % DROPS
  }

  // Das Bild lade ich als Textur. Bis es da ist, bleibt die Fläche unsichtbar.
  let ready = false
  const image = new Image()
  image.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.uniform2f(uImageSize, image.naturalWidth, image.naturalHeight)
    ready = true
    // Zum Start fallen zwei Tropfen, damit man sofort sieht, dass es Wasser ist.
    drop(0.3, 0.6, 1)
    drop(0.72, 0.35, 0.8)
    draw()
    requestAnimationFrame(() => canvas.classList.add('is-ready'))
  }
  image.src = IMAGE

  // Ich rechne mit höchstens 0,75 Bildpunkten pro CSS-Pixel. Das Wasser ist weich, mehr sieht man kaum, kostet aber viel Rechenzeit.
  function resize() {
    const scale = Math.min(devicePixelRatio, 1.5) * 0.5
    canvas.width = Math.max(1, Math.round(hero.clientWidth * scale))
    canvas.height = Math.max(1, Math.round(hero.clientHeight * scale))
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(uRes, canvas.width, canvas.height)
    draw()
  }

  // Über das Wasser fahren zieht eine Spur kleiner Ringe, Tippen macht einen großen.
  let lastTrail = 0
  const position = event => {
    const box = hero.getBoundingClientRect()
    return [(event.clientX - box.left) / box.width, 1 - (event.clientY - box.top) / box.height]
  }
  hero.addEventListener('pointermove', event => {
    if (time - lastTrail < 0.12) return
    lastTrail = time
    drop(...position(event), 0.35)
  })
  hero.addEventListener('pointerdown', event => drop(...position(event), 1.2))

  // BLÜTEN · Jede Blüte treibt mit eigener Richtung und eigenem Tempo schräg über das Wasser und schaukelt dabei auf den Wellen.
  // Verlässt sie die Fläche, taucht sie auf der anderen Seite wieder auf. Die Werte sind fest, damit jeder Besuch gleich beginnt.
  const flowerBox = hero.querySelector('.hero-flowers')
  const flowers = [...hero.querySelectorAll('.hero-flower')].map((element, index) => ({
    element,
    x: parseFloat(element.style.left) / 100,
    y: parseFloat(element.style.top) / 100,
    vx: 9 + (index * 37 % 7),          // Bildpunkte pro Sekunde nach rechts
    vy: 4 + (index * 53 % 5),          // und nach unten
    turn: parseFloat(element.style.getPropertyValue('--turn')) || 0,
    spin: index % 2 ? 4 : -3,          // Grad pro Sekunde
    size: parseFloat(element.style.getPropertyValue('--size')) || 40,
  }))
  function moveFlowers() {
    if (!flowerBox) return
    flowerBox.classList.add('is-drifting')
    const width = hero.clientWidth, height = hero.clientHeight
    for (const [index, flower] of flowers.entries()) {
      const margin = flower.size
      const spanX = width + margin * 2, spanY = height + margin * 2
      const x = ((flower.x * width + flower.vx * time) % spanX + spanX) % spanX - margin
      const y = ((flower.y * height + flower.vy * time) % spanY + spanY) % spanY - margin
      const bob = Math.sin(time * 0.9 + index * 1.7) * 4
      flower.element.style.translate = `${x.toFixed(1)}px ${(y + bob).toFixed(1)}px`
      flower.element.style.rotate = `${(flower.turn + flower.spin * time + Math.sin(time * 0.7 + index) * 6).toFixed(1)}deg`
    }
  }

  function draw() {
    if (!ready) return
    gl.uniform1f(uTime, time)
    gl.uniform4fv(uDrops, drops)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  // Die Zeit läuft nur, solange gezeichnet wird. Ab und zu fällt von selbst ein Tropfen.
  let last = 0
  let raf = 0
  let nextRain = 1.5
  function tick(now) {
    if (last) time += Math.min(now - last, 100) / 1000
    last = now
    if (time > nextRain) {
      drop(Math.random(), Math.random(), 0.5 + Math.random() * 0.5)
      nextRain = time + 0.8 + Math.random() * 1.6
    }
    draw()
    moveFlowers()
    raf = requestAnimationFrame(tick)
  }

  // Ich zeichne nur, wenn der Startbereich zu sehen ist, der Tab offen ist und „Bewegung reduzieren“ nicht eingeschaltet ist. Bei reduzierter Bewegung bleibt ein ruhiges Standbild stehen.
  let visible = true
  function update() {
    const run = visible && !document.hidden && !reduced.matches
    cancelAnimationFrame(raf)
    raf = 0
    last = 0
    if (run) raf = requestAnimationFrame(tick)
    else draw()
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update() }).observe(hero)
  document.addEventListener('visibilitychange', update)
  reduced.addEventListener('change', update)
  new ResizeObserver(resize).observe(hero)
  resize()
  update()
})()
