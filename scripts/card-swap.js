// CardSwap: nach der Komponente „Card swap“ von Bencho (MIT, siehe docs/quellen.md), ohne React nachgebaut.
//
// Ein Kartenstapel in die Tiefe. Jede Karte liegt einen Schritt weiter hinten und nach rechts oben versetzt, schräg gestellt.
// Drückt man die vordere Karte, oder zieht und schleudert man sie, wandert sie ganz nach hinten, und die anderen rücken vor.
//
// EINE KARTE IST IHR PLATZ
// Der einzige Zustand ist die Reihenfolge: welche Karte vorne liegt, welche dahinter. Ein Platz ist eine feste Transformation.
// Eine Karte zu bewegen heißt also, ihr einen anderen Platz zu geben und den Übergang die Bewegung machen zu lassen.
// Die Karte, die nach hinten geht, bekommt SOFORT die Zeichenreihenfolge des hinteren Platzes und wandert hinter den anderen dorthin.
// Dafür muss die Zeichenreihenfolge der z-index sein und nicht die Tiefe. Die Bühne ist deshalb flach (kein preserve-3d),
// und die Perspektive sitzt auf der Bühne selbst, ausgerichtet auf die Mitte des Blocks.
const CardSwap = (() => {
  // cards ist eine Liste aus { id, content }. content ist das Element, das auf der Karte liegt.
  // onFront meldet nach jedem Tausch, welche Karte jetzt vorne liegt.
  // onPick meldet, dass jemand die vordere Karte angetippt hat. Ohne onPick schickt ein Tippen die Karte nach hinten.
  // stepX, stepY und stepZ sind der Versatz von einer Karte zur nächsten. perspective ist der Abstand zum Auge: kleiner heißt mehr 3D.
  // depth ist die Zahl der sichtbaren Karten. Alle weiteren warten unsichtbar hinter der letzten sichtbaren.
  // vanish ist der Fluchtpunkt als CSS-Wert. Ohne Angabe liegt er in der Mitte des Stapels.
  // Liegt er oben rechts außerhalb, schrumpfen die hinteren Karten dorthin und schauen weiter hervor.
  return function createCardSwap(cards, {
    width = 360, height = 350, cardWidth = 196, cardHeight = 246,
    stepX = 34, stepY = 26, stepZ = 70, perspective = 1000, depth = Infinity, vanish,
    onFront, onPick,
  } = {}) {
    const slot = k => {
      const d = Math.min(k, depth - 1)
      return `translate3d(${d * stepX}px, ${-d * stepY}px, ${-d * stepZ}px) skewY(6deg)`
    }
    const root = document.createElement('div')
    root.className = 'csw'
    root.style.width = `${width}px`
    root.style.height = `${height}px`
    const stage = document.createElement('div')
    stage.className = 'csw-stage'
    stage.style.width = `${cardWidth}px`
    stage.style.height = `${cardHeight}px`
    // Ohne vanish liegt der Fluchtpunkt in der Mitte zwischen vorderster und hinterster sichtbarer Karte.
    const shown = Math.min(cards.length, depth) - 1
    stage.style.perspective = `${perspective}px`
    stage.style.perspectiveOrigin = vanish ?? `${cardWidth / 2 + (shown * stepX) / 2}px ${cardHeight / 2 - (shown * stepY) / 2}px`
    root.append(stage)

    let order = cards.map(card => card.id)
    const els = {}
    for (const card of cards) {
      const el = document.createElement('div')
      el.className = 'csw-card'
      el.append(card.content)
      el.addEventListener('pointerdown', event => grab(event, card.id))
      els[card.id] = el
      stage.append(el)
    }

    // Der Platz ist eine Variable, die das Stylesheet in die Transformation verwandelt.
    // Das Ziehen schreibt die Transformation selbst. Die gewinnt, bis sie wieder gelöscht wird.
    // Die hinteren Karten sind inert: Man kann sie weder anklicken noch mit Tab erreichen.
    function paint() {
      order.forEach((id, k) => {
        const el = els[id]
        el.style.zIndex = String(cards.length - k)
        el.style.setProperty('--t', slot(k))
        // Karten hinter der letzten sichtbaren blende ich aus. Sie liegen schon auf deren Platz und tauchen beim Vorrücken dort auf.
        el.style.setProperty('--o', k < depth ? '1' : '0')
        el.toggleAttribute('data-front', k === 0)
        el.inert = k !== 0
      })
      onFront?.(order[0])
    }

    // Jede Karte kehrt auf ihren Platz zurück. Kein Ziehen überlebt einen Tausch,
    // so kann keine Karte dort hängen bleiben, wo eine Hand sie einmal hingelegt hat.
    function settle() {
      for (const el of Object.values(els)) {
        el.style.transition = ''
        el.style.transform = ''
      }
    }

    // Vorwärts schickt die vordere Karte nach hinten. Rückwärts holt die hinterste nach vorne.
    function swap(direction = 1) {
      settle()
      order = direction > 0 ? [...order.slice(1), order[0]] : [order[order.length - 1], ...order.slice(0, -1)]
      paint()
    }

    // DAS ZIEHEN
    // Nur die gegriffene Karte bewegt sich, und das Fenster hört die Geste. So geht sie nicht am Rand des Blocks verloren
    // und wird nicht von einer Karte aufgeschnappt, über die der Zeiger fährt.
    // Nach einem kurzen Stück hängt die Karte an einem Gummiband, damit ein langer Zug sie nicht aus dem Block trägt.
    let drag = null
    let unhook = () => {}
    function grab(event, id) {
      // Ein Druck auf den Namen öffnet das Sudoku. Das ist kein Griff an die Karte.
      if (event.target.closest('button')) return
      if (id !== order[0] || drag || event.button !== 0) return
      const el = event.currentTarget
      drag = { pid: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0, t: performance.now() }
      el.style.transition = 'none'
      const rub = d => 160 * Math.tanh(d / 160)
      const mine = ev => drag && ev.pointerId === drag.pid
      const move = ev => {
        if (!mine(ev)) return
        drag.dx = ev.clientX - drag.x
        drag.dy = ev.clientY - drag.y
        const x = rub(drag.dx)
        const y = rub(drag.dy)
        el.style.transform = `${slot(0)} translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(x * 0.05).toFixed(2)}deg)`
      }
      const up = ev => {
        if (!mine(ev)) return
        const d = drag
        drag = null
        unhook()
        const far = Math.hypot(d.dx, d.dy)
        const quick = far / Math.max(1, performance.now() - d.t) > 0.6
        // Ein Druck ohne Bewegung wählt die Karte aus.
        if (ev.type !== 'pointercancel' && far < 6 && onPick) { settle(); onPick(order[0]); return }
        // Ein Druck ohne onPick: nach hinten.
        if (ev.type !== 'pointercancel' && far < 6) { swap(1); return }
        // Ein Zug, der weit oder schnell genug war, blättert. Nach links oder oben kommt die nächste Karte, nach rechts oder unten die vorige.
        // Es zählt die Achse, auf der man mehr gezogen hat.
        if (ev.type !== 'pointercancel' && (far > 50 || (quick && far > 20))) {
          const along = Math.abs(d.dx) >= Math.abs(d.dy) ? d.dx : d.dy
          swap(along < 0 ? 1 : -1)
          return
        }
        // Nicht weit genug: Die Karte federt auf den vorderen Platz zurück.
        settle()
      }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', up)
      unhook = () => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', up)
        unhook = () => {}
      }
    }

    paint()
    return {
      element: root,
      next: () => swap(1),
      previous: () => swap(-1),
      front: () => order[0],
      destroy: () => unhook(),
    }
  }
})()
