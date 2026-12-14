// HoloCard(element, einstellungen) macht aus einem Element eine Holo-Karte: Es kippt leicht mit der Maus,
// und hinter dem Inhalt schimmert eine Folie aus feinen Kreisen mit einem Glanzpunkt.
// Ich verwende sie für die Rätselkarten und für die Karten in der Rätsel-Übersicht.
// Mit der Einstellung art liegt ein Bild unter der Folie, die Folie dämpft es dann wie ein Schleier.
// Die Idee und der Shader stammen von der Komponente HoloCard aus React Bits (siehe docs/quellen.md).
// Ich habe sie ohne React nachgebaut und auf das Muster „bursts“ gekürzt. Statt eines Kartenbilds nehme ich die Hintergrundfarbe der Seite.
const HoloCard = (() => {
  // Ich stelle hier ein, wie die Karte wirkt. Die Werte sind kleiner als im Original, damit die Zahlen lesbar bleiben.
  // Jeder Aufruf kann einzelne Werte überschreiben, z. B. einen anderen Eckenradius.
  const defaults = {
    // Wie stark die Kreise zu sehen sind, 0 bis 1. Sie haben die Schriftfarbe.
    intensity: 0.35,
    shade: 0, // dunkelt die Fläche abseits vom Licht ab, 0 heißt aus
    scale: 1, // Größe des Musters, höher heißt mehr und kleinere Kreise
    glare: 0.5, // Stärke des Glanzpunkts unter dem Licht
    tiltMax: 6, // größte Neigung in Grad
    radius: 9, // Eckenradius in px, wie .board-wrap
    art: null, // Adresse eines Bilds, das unter der Folie liegt
    // Wie stark die Folie ein Bild verdeckt, 0 bis 1. Ohne Bild ist sie immer ganz deckend.
    // Hoch genug, damit Zahlen und Text darauf lesbar bleiben, niedrig genug, dass man das Bild erkennt.
    veil: 0.35,
  }
  // Je zwei Standbilder aus jedem Ghibli-Film mit Galerie auf ghibli.jp (siehe docs/quellen.md).
  const ART = [
    'nausicaa008', 'nausicaa024',
    'laputa008', 'laputa024',
    'totoro008', 'totoro024',
    'majo008', 'majo024',
    'omoide008', 'omoide024',
    'porco008', 'porco024',
    'umi008', 'umi024',
    'tanuki008', 'tanuki024',
    'mimi008', 'mimi024',
    'mononoke008', 'mononoke024',
    'yamada008', 'yamada032',
    'chihiro008', 'chihiro024',
    'baron008', 'baron024',
    'ghiblies008', 'ghiblies032',
    'howl008', 'howl024',
    'ged008', 'ged024',
    'ponyo008', 'ponyo024',
    'karigurashi012', 'karigurashi028',
    'kokurikozaka008', 'kokurikozaka024',
    'kazetachinu008', 'kazetachinu024',
    'kaguyahime008', 'kaguyahime016',
    'marnie008', 'marnie024',
    'redturtle008', 'redturtle024',
    'aya008', 'aya024',
    'kimitachi008', 'kimitachi024',
  ].map(name => new URL(`../assets/karten/${name}.jpg`, document.currentScript.src).href)
  const PERSPECTIVE = 1100

  const VERTEX = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

  const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uAspect;
uniform vec2 uTilt;
uniform vec2 uLight;
uniform float uDistance;
uniform float uIntensity;
uniform float uScale;
uniform float uRadius;
uniform float uGlare;
uniform float uShade;
uniform float uVeil;
uniform vec3 uArt;
uniform vec3 uInk;
out vec4 outColor;
const float TAU = 6.28318530718;

// Das Muster „bursts“: schräg versetzte Kreise aus kurzen Folienstrichen mit Punkten in der Mitte.
// Ich gebe zurück, wie stark an dieser Stelle Folie liegt (x) und in welche Richtung der Strich zeigt (y).
vec2 bursts(vec2 p) {
  vec2 q = mat2(0.7071068, 0.7071068, -0.7071068, 0.7071068) * (p - vec2(0.5, 0.5 * uAspect)) / (0.283 / uScale);
  vec2 d = fract(q) - 0.5;
  float u = length(d) / 0.49;
  float angle = atan(d.y, d.x);
  if (u < 0.12) {
    float ring = min(floor(u / 0.045 + 0.5), 2.0);
    float count = max(1.0, ring * 6.0);
    float spot = (floor(angle / TAU * count) + 0.5) / count * TAU;
    vec2 dot = vec2(cos(spot), sin(spot)) * ring * 0.045;
    return vec2(smoothstep(0.024, 0.012, length(d / 0.49 - dot)), angle);
  }
  bool inner = u < 0.66;
  float slot = angle / TAU * (inner ? 56.0 : 72.0);
  bool shifted = mod(floor(slot), 2.0) > 0.5;
  vec2 band = inner ? (shifted ? vec2(0.45, 0.61) : vec2(0.33, 0.49)) : (shifted ? vec2(0.84, 0.99) : vec2(0.7, 0.85));
  float across = abs(u - (band.x + band.y) * 0.5) / ((band.y - band.x) * 0.5);
  float along = abs(fract(slot) - 0.5) * 2.0;
  float width = inner ? 0.72 : 0.6;
  return vec2(smoothstep(1.0, 0.78, across) * smoothstep(width, width - 0.2, along), angle);
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x / uSize.x, 1.0 - gl_FragCoord.y / uSize.y);
  vec2 p = vec2(uv.x, uv.y * uAspect);
  vec2 center = vec2(0.5, 0.5 * uAspect);
  // Ich schneide die Ecken rund ab.
  vec2 q = abs(p - center) - center + uRadius;
  float outside = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float alpha = clamp(0.5 - outside * uSize.x, 0.0, 1.0);
  if (alpha <= 0.0) { outColor = vec4(0.0); return; }

  // Ich drehe die Karte im Raum und berechne, wie Lampe und Auge auf die Fläche schauen.
  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(uTilt.x), sin(uTilt.x), 0.0, -sin(uTilt.x), cos(uTilt.x));
  mat3 ry = mat3(cos(uTilt.y), 0.0, -sin(uTilt.y), 0.0, 1.0, 0.0, sin(uTilt.y), 0.0, cos(uTilt.y));
  mat3 turn = rx * ry;
  vec3 world = turn * vec3(p - center, 0.0);
  vec3 view = normalize(transpose(turn) * (vec3(0.0, 0.0, uDistance) - world));
  vec3 lamp = vec3((uLight - 0.5) * vec2(1.1, 1.1 * uAspect), 0.9);
  vec3 light = normalize(transpose(turn) * (lamp - world));
  vec3 halfway = normalize(light + view);
  vec2 sweep = light.xy + view.xy;
  float sheen = pow(max(halfway.z, 0.0), 10.0);
  float shine = pow(max(halfway.z, 0.0), 80.0);

  // Die Kreise leuchten je nach Blickwinkel mal stärker, mal schwächer. Deshalb wandert ein Schimmer über sie, wenn die Karte kippt.
  vec2 f = bursts(p);
  float phase = dot(sweep, vec2(cos(f.y), sin(f.y))) * 0.25 + dot(sweep, vec2(0.8, 0.6)) * 1.9 + 0.06;
  float shimmer = 0.35 + 0.65 * (0.5 + 0.5 * cos(phase * TAU * 0.5 + 1.3));
  // Liegt die Karte flach, schimmert sie nur schwach. Erst beim Kippen leuchtet die Folie voll.
  float awake = mix(0.2, 1.0, smoothstep(0.02, 0.21, length(sin(uTilt))));
  float foil = clamp(uIntensity * f.x * awake * shimmer, 0.0, 1.0);
  vec3 color = mix(uArt, uInk, foil);
  color += vec3(sheen * 0.07 + shine * 0.3) * uGlare;
  // Abseits vom Glanzpunkt wird die Karte etwas dunkler. Das sieht man vor allem auf Weiß.
  color *= 1.0 - uShade * (1.0 - sheen);
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
  // Wo Folienstriche liegen, deckt die Folie ganz. Dazwischen lässt sie das Bild darunter durchscheinen.
  float cover = alpha * mix(uVeil, 1.0, foil);
  outColor = vec4(color * cover, cover);
}
`

  // Ich lese eine CSS-Farbe wie "#fff" und wandle sie in lineare RGB-Werte für den Shader um.
  function parseColor(value) {
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.fillStyle = '#000000'
    ctx.fillStyle = value.trim()
    const hex = ctx.fillStyle
    if (!hex.startsWith('#') || hex.length !== 7) return [1, 1, 1]
    return [1, 3, 5].map(i => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2))
  }

  function compile(gl, type, source) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
    gl.deleteShader(shader)
    return null
  }

  // Ich gebe count verschiedene Bilder in zufälliger Reihenfolge zurück (Fisher-Yates-Mischen).
  // Gibt es mehr Karten als Bilder, fange ich mit einer neuen Mischung von vorn an.
  function pickArt(count) {
    const picked = []
    while (picked.length < count) {
      const deck = [...ART]
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]]
      }
      picked.push(...deck)
    }
    return picked.slice(0, count)
  }

  // Jedes Rätsel hat ein festes Bild. So zeigt seine Karte in der Übersicht dasselbe Bild wie im Spiel.
  // entry kommt aus gameApp.overview(): kind ist die Spielart, im Namen steht die Nummer des Rätsels.
  // Ich gehe pro Rätselnummer 7 Bilder weiter. 7 und 50 haben keinen gemeinsamen Teiler,
  // deshalb haben 50 aufeinanderfolgende Rätsel 50 verschiedene Bilder. Weil die zwei Bilder eines Films
  // in der Liste nebeneinander stehen, kommen Nachbarrätsel aus verschiedenen Filmen.
  function artFor(entry) {
    const number = Number(entry.name.match(/\d+/)?.[0] ?? 0)
    const start = [...entry.kind].reduce((sum, letter) => sum + letter.charCodeAt(0), 0)
    return ART[(start + number * 7) % ART.length]
  }

  function createHoloCard(wrap, options = {}) {
    const settings = { ...defaults, ...options }
    // Das Bild liegt als Hintergrund im Element selbst, die Folie darüber.
    function setArt(art) {
      settings.art = art
      wrap.style.background = art ? `url("${art}") center / cover no-repeat` : ''
      readTheme()
    }
    // Ich lege die Zeichenfläche als erstes Kind ins Element. So liegt sie hinter dem Inhalt, beim Brett hinter den 81 Feldern.
    const canvas = document.createElement('canvas')
    canvas.className = 'holo-foil'
    canvas.setAttribute('aria-hidden', 'true')
    wrap.prepend(canvas)

    // Ohne WebGL 2 bleibt das Brett einfach wie vorher.
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false })
    const vertex = gl && compile(gl, gl.VERTEX_SHADER, VERTEX)
    const fragment = gl && compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
    const none = { destroy() {} }
    if (!vertex || !fragment) { canvas.remove(); return none }
    const program = gl.createProgram()
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.bindAttribLocation(program, 0, 'position')
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.remove(); return none }

    // Ein einziges großes Dreieck deckt die ganze Fläche ab. Den Rest erledigt der Shader Pixel für Pixel.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    const uniforms = {}
    for (const name of ['uSize', 'uAspect', 'uTilt', 'uLight', 'uDistance', 'uIntensity', 'uScale', 'uRadius', 'uGlare', 'uShade', 'uVeil', 'uArt', 'uInk']) {
      uniforms[name] = gl.getUniformLocation(program, name)
    }

    // Die Kartenfarbe ist die Hintergrundfarbe der Seite. Beim Wechsel von hell zu dunkel lese ich sie neu.
    let art = [1, 1, 1]
    const intensity = settings.intensity
    const shade = settings.shade
    let veil = 1
    let ink = [0, 0, 0]
    function readTheme() {
      art = parseColor(getComputedStyle(document.documentElement).getPropertyValue('--bg') || '#fff')
      ink = parseColor(getComputedStyle(document.documentElement).getPropertyValue('--ink') || '#000')
      veil = settings.art ? settings.veil : 1
      draw()
    }

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer = { x: 0.5, y: 0.5, inside: false }
    // Neigung und Licht folgen der Maus nicht sofort, sondern federn hinterher.
    const state = { tiltX: 0, tiltY: 0, tiltVX: 0, tiltVY: 0, lightX: 0.36, lightY: 0.26, lightVX: 0, lightVY: 0, clock: Math.random() * 40 }
    let raf = 0
    let last = 0
    let calm = 0
    let visible = true

    function draw() {
      const w = canvas.width
      const h = canvas.height
      if (!w || !h) return
      gl.viewport(0, 0, w, h)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(program)
      gl.uniform2f(uniforms.uSize, w, h)
      gl.uniform1f(uniforms.uAspect, h / w)
      gl.uniform2f(uniforms.uTilt, state.tiltX * Math.PI / 180, state.tiltY * Math.PI / 180)
      gl.uniform2f(uniforms.uLight, state.lightX, state.lightY)
      gl.uniform1f(uniforms.uDistance, PERSPECTIVE / Math.max(1, canvas.clientWidth))
      gl.uniform1f(uniforms.uIntensity, intensity)
      gl.uniform1f(uniforms.uScale, settings.scale)
      gl.uniform1f(uniforms.uRadius, settings.radius / Math.max(1, canvas.clientWidth))
      gl.uniform1f(uniforms.uGlare, settings.glare)
      gl.uniform1f(uniforms.uShade, shade)
      gl.uniform1f(uniforms.uVeil, veil)
      gl.uniform3f(uniforms.uArt, art[0], art[1], art[2])
      gl.uniform3f(uniforms.uInk, ink[0], ink[1], ink[2])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    // Eine Feder zieht einen Wert zum Ziel und bremst ihn dabei ab.
    function spring(value, velocity, target, stiffness, damping, dt) {
      const next = velocity + ((target - value) * stiffness - velocity * damping) * dt
      return [value + next * dt, next]
    }

    let alive = true
    function tick(now) {
      raf = 0
      if (!alive) return
      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000))
      last = now
      let targetX = 0
      let targetY = 0
      let lightX = 0.36
      let lightY = 0.26
      // Ohne Maus auf dem Brett kippt es ganz langsam von selbst, damit die Folie weiter schimmert.
      const drifting = !reduce && !pointer.inside
      if (pointer.inside && !reduce) {
        targetX = (0.5 - pointer.y) * 2 * settings.tiltMax
        targetY = (pointer.x - 0.5) * 2 * settings.tiltMax
        lightX = pointer.x
        lightY = pointer.y
      } else if (drifting) {
        state.clock += dt
        const t = state.clock
        targetX = Math.sin(t * 0.7) * settings.tiltMax * 0.28
        targetY = Math.sin(t * 0.53 + 1.2) * settings.tiltMax * 0.4
        lightX = 0.5 + Math.sin(t * 0.41) * 0.42
        lightY = 0.38 + Math.sin(t * 0.33 + 0.6) * 0.3
      }
      // Ich rechne die Federn in kleinen Schritten, damit sie auch bei ruckelnden Bildern stabil bleiben.
      const steps = Math.ceil(dt / (1 / 240))
      const h = dt / steps
      for (let i = 0; i < steps; i += 1) {
        [state.tiltX, state.tiltVX] = spring(state.tiltX, state.tiltVX, targetX, 150, 16, h);
        [state.tiltY, state.tiltVY] = spring(state.tiltY, state.tiltVY, targetY, 150, 16, h);
        [state.lightX, state.lightVX] = spring(state.lightX, state.lightVX, lightX, 220, 30, h);
        [state.lightY, state.lightVY] = spring(state.lightY, state.lightVY, lightY, 220, 30, h)
      }
      wrap.style.transform = `perspective(${PERSPECTIVE}px) rotateX(${state.tiltX}deg) rotateY(${state.tiltY}deg)`
      draw()
      const motion = Math.abs(state.tiltVX) + Math.abs(state.tiltVY) + (Math.abs(state.lightVX) + Math.abs(state.lightVY)) * 60
        + Math.abs(state.tiltX - targetX) + Math.abs(state.tiltY - targetY)
      calm = motion > 0.02 ? 0 : calm + dt
      // Ich höre auf zu rechnen, wenn das Brett nicht zu sehen ist oder ruhig liegt.
      if (!visible || document.hidden || (!drifting && !pointer.inside && calm > 0.3)) return
      raf = requestAnimationFrame(tick)
    }

    function wake() {
      if (raf || !alive) return
      calm = 0
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    // Ich passe die Pixelzahl der Zeichenfläche an die Größe des Bretts an, höchstens doppelt so fein wie der Bildschirm.
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
      draw()
      wake()
    }

    function track(event) {
      // Auf dem Handy kippt das Brett nur, solange der Finger es berührt.
      if (event.pointerType === 'touch' && event.type === 'pointermove' && !event.buttons) return
      const rect = wrap.getBoundingClientRect()
      pointer.x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
      pointer.y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
      pointer.inside = true
      wake()
    }
    function leave() {
      pointer.inside = false
      wake()
    }
    for (const type of ['pointerenter', 'pointermove', 'pointerdown']) wrap.addEventListener(type, track)
    for (const type of ['pointerleave', 'pointercancel']) wrap.addEventListener(type, leave)

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const visibility = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting)
      if (visible) wake()
    })
    visibility.observe(wrap)
    document.addEventListener('visibilitychange', wake)
    if (settings.art) setArt(settings.art)
    readTheme()
    wrap.classList.add('holo-ready')
    resize()

    // Ich räume auf, wenn die Karte verschwindet. Browser erlauben nur etwa 16 WebGL-Flächen gleichzeitig,
    // deshalb gebe ich die Zeichenfläche ausdrücklich frei, statt auf die Müllabfuhr zu warten.
    return {
      // Ich tausche das Bild, z. B. wenn ein anderes Rätsel geöffnet wird.
      setArt,
      destroy() {
        alive = false
        cancelAnimationFrame(raf)
        resizeObserver.disconnect()
        visibility.disconnect()
        document.removeEventListener('visibilitychange', wake)
        gl.getExtension('WEBGL_lose_context')?.loseContext()
        // Ich räume alles weg, was die Karte ins Element gelegt hat. Danach sieht es wieder aus wie vorher.
        canvas.remove()
        wrap.style.background = ''
        wrap.style.transform = ''
        wrap.classList.remove('holo-ready')
      },
    }
  }
  createHoloCard.pickArt = pickArt
  createHoloCard.artFor = artFor
  return createHoloCard
})()

// Auf den Rätselseiten werden das Sudoku-Brett, der Mudoku-Fall, die Mudoku-Auflösung und das Wodoku-Rätsel zu Holo-Karten.
// Jede Karte zeigt das feste Bild des gerade geöffneten Rätsels, dasselbe wie seine Karte in der Übersicht.
{
  const cards = document.querySelectorAll('.board-wrap, .mudoku .case-layout, .mudoku .solution, .word-ladder .ladder-game')
  const currentArt = () => {
    const current = typeof gameApp !== 'undefined' && gameApp.overview?.().find(entry => entry.offset === 0)
    return current ? HoloCard.artFor(current) : HoloCard.pickArt(1)[0]
  }
  let shown = currentArt()
  // Die Ecke der Folie ist 20 px wie die Ecke der Karte.
  const holos = [...cards].map(card => HoloCard(card, { radius: 20, art: shown }))
  // Wird ein anderes Rätsel geöffnet, ändert sich die Fortschrittszeile. Dann bekommen die Karten das Bild des neuen Rätsels.
  const progress = document.querySelector('#puzzle-progress')
  if (progress) new MutationObserver(() => {
    const next = currentArt()
    if (next === shown) return
    shown = next
    holos.forEach(holo => holo.setArt?.(next))
  }).observe(progress, { childList: true, characterData: true, subtree: true })
}
