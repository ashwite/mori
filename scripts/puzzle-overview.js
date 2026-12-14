// Ein zweiter Klick auf den Spielnamen in der Spiele-Pille öffnet eine Übersicht: die zwei letzten, das aktuelle und die drei nächsten Rätsel
// als Kartenstapel (CardSwap). Scrollen oder Wischen blättert weiter, ein Druck auf die vordere Karte öffnet ihr Rätsel.
// Das gilt für Sudoku, Mudoku und Wodoku. Jedes Spiel liefert seine Rätsel über gameApp.overview() und öffnet sie mit gameApp.open().
(() => {
  const link = document.querySelector('.pager-link[aria-current="page"]')
  if (!link || typeof gameApp === 'undefined' || !gameApp.overview) return

  const english = () => document.documentElement.lang === 'en'
  const text = (de, en) => english() ? en : de

  const overlay = document.createElement('div')
  overlay.className = 'puzzle-overview'
  overlay.setAttribute('role', 'dialog')
  overlay.setAttribute('aria-modal', 'true')
  overlay.hidden = true
  document.body.append(overlay)

  let stack = null
  // Jede Karte im Stapel ist eine Holo-Karte wie das Sudoku-Brett. Ich merke sie mir, um sie beim Schließen aufzuräumen.
  let holos = []

  // Sudoku: ein kleines Raster mit den Zahlen. Vorgaben sind kräftiger als eigene Eingaben.
  function sudokuFace(entry) {
    const board = document.createElement('div')
    board.className = 'sov-board'
    entry.values.forEach((value, index) => {
      const cell = document.createElement('span')
      if (value) cell.textContent = value
      if (entry.given[index]) cell.className = 'given'
      board.append(cell)
    })
    return board
  }

  // Mudoku: Titel und Einleitung des Falls, wie die erste Seite einer Akte.
  function caseFace(entry) {
    const face = document.createElement('div')
    face.className = 'sov-case'
    const title = document.createElement('strong')
    title.textContent = entry.title
    const intro = document.createElement('p')
    intro.textContent = entry.intro
    face.append(title, intro)
    return face
  }

  // Wodoku: Startwort oben, Zielwort unten, dazwischen ein Pfeil.
  function ladderFace(entry) {
    const face = document.createElement('div')
    face.className = 'sov-ladder'
    for (const word of [entry.first, '↓', entry.last]) {
      const line = document.createElement('span')
      line.textContent = word
      face.append(line)
    }
    return face
  }

  const faces = { sudoku: sudokuFace, case: caseFace, ladder: ladderFace }

  // Ich beschrifte jede Karte mit Name und Zustand, z. B. „Sudoku 7 · gelöst“. Das aktuelle Rätsel bekommt keinen Zustand.
  function label(entry) {
    if (entry.offset === 0) return ''
    if (entry.done) return text('gelöst', 'solved')
    if (entry.started) return text('angefangen', 'started')
    if (entry.offset < 0) return text('offen', 'open')
    return text('neu', 'new')
  }

  // Die Fußzeile einer Karte: Name und Nummer, z. B. „Fall 3 von 80 · neu“. Beim aktuellen Rätsel nur „Fall 2 von 80“.
  // Sudokus werden neu erzeugt und haben keine feste Gesamtzahl, dort steht nur „Sudoku 4“.
  // Spiel und Übersicht verwenden dieselbe Fußzeile, damit beide Karten gleich aussehen.
  // In der Übersicht ist das Schild ein Knopf, der das Rätsel öffnet. Im Spiel ist es nur ein Schild.
  function cardFoot(entry, button) {
    const foot = document.createElement('div')
    foot.className = 'card-foot'
    const tag = document.createElement(button ? 'button' : 'span')
    tag.className = 'csw-tag'
    if (button) tag.type = 'button'
    const of = entry.total ? ` ${text('von', 'of')} ${entry.total}` : ''
    tag.append(`${entry.name}${of}`)
    if (label(entry)) {
      const state = document.createElement('span')
      state.textContent = ` · ${label(entry)}`
      tag.append(state)
    }
    foot.append(tag)
    return foot
  }

  function open() {
    const entries = gameApp.overview()
    // Vorne liegt das aktuelle Rätsel. Dahinter folgen die nächsten und am Ende die letzten.
    // So blättert man beim Drücken in der Zeit vorwärts und kommt nach dem letzten wieder beim aktuellen an.
    entries.sort((a, b) => ((a.offset + 10) % 10) - ((b.offset + 10) % 10))
    const cards = entries.map(entry => {
      const content = document.createElement('div')
      content.className = 'sov-card'
      const face = faces[entry.kind](entry)
      face.setAttribute('aria-hidden', 'true')
      content.append(face)
      const foot = cardFoot(entry, true)
      const tag = foot.querySelector('.csw-tag')
      tag.setAttribute('aria-label', `${entry.name}${label(entry) ? `, ${label(entry)}` : ''}. ${entry.offset === 0 ? text('Weiterspielen', 'Keep playing') : text('Öffnen', 'Open')}`)
      tag.onclick = () => {
        close()
        gameApp.open(entry.offset)
      }
      content.append(foot)
      return { id: String(entry.offset), content }
    })

    overlay.replaceChildren()
    overlay.setAttribute('aria-label', text('Rätsel-Übersicht', 'Puzzle overview'))
    // Unter dem Stapel: zurück, Nummer der vorderen Karte, vor.
    const nav = document.createElement('div')
    nav.className = 'overview-nav'
    nav.innerHTML = `
      <button type="button" data-step="-1" aria-label="${translate('overviewPrevious')}">‹</button>
      <output aria-live="polite"></output>
      <button type="button" data-step="1" aria-label="${translate('overviewNext')}">›</button>`
    const counter = nav.querySelector('output')
    nav.addEventListener('click', event => {
      const step = event.target.closest('[data-step]')?.dataset.step
      if (step === '1') stack?.next()
      else if (step === '-1') stack?.previous()
    })
    // Am Handy ist wenig Platz in der Breite. Die Karten werden größer, die hinteren liegen vor allem höher statt weiter rechts,
    // und es sind höchstens vier zu sehen. Die kürzere Perspektive und der Fluchtpunkt oben rechts lassen den Stapel tiefer wirken.
    const phone = matchMedia('(max-width: 700px)').matches
    const cardWidth = Math.min(230, innerWidth - 130)
    const cardHeight = Math.round(cardWidth * 1.255)
    const layout = phone
      ? { cardWidth, cardHeight, stepX: 18, stepY: 36, stepZ: 90, perspective: 650, depth: 4, vanish: '110% -40%', width: cardWidth + 104, height: cardHeight + 160 }
      : {}
    stack = CardSwap(cards, {
      ...layout,
      // Ein Tippen irgendwo auf die vordere Karte öffnet ihr Rätsel, genau wie der Name unten.
      // Geblättert wird mit Scrollen, Wischen oder den Pfeilen unter dem Stapel.
      onPick: id => overlay.querySelector(`.csw-card[data-front] .csw-tag`)?.click(),
      // Nach jedem Tausch zeige ich die neue Nummer und setze den Fokus auf den Namen der vorderen Karte.
      // Die alte vordere Karte ist jetzt inert und hätte den Fokus sonst verloren. Blättert man mit den Pfeilen, bleibt der Fokus dort.
      onFront: id => {
        counter.value = `${cards.findIndex(card => card.id === id) + 1} / ${cards.length}`
        if (!overlay.hidden && !nav.contains(document.activeElement)) overlay.querySelector('.csw-card[data-front] .csw-tag')?.focus()
      },
    })
    // Wie man die Übersicht bedient, steht auf der Hilfe-Seite.
    overlay.append(stack.element, nav)
    overlay.hidden = false
    // Glanz, Folie und Neigung kommen auf den Inhalt der Karte, nicht auf die Karte selbst.
    // Die Karte gehört dem Stapel: Ihre Transformation ist ihr Platz. Zwei Skripte auf derselben Transformation würden sich überschreiben.
    if (typeof HoloCard === 'function') {
      const cards = [...overlay.querySelectorAll('.sov-card')]
      // Jede Karte zeigt das feste Bild ihres Rätsels, dasselbe wie im Spiel.
      holos = cards.map((card, i) => HoloCard(card, {
        art: HoloCard.artFor(entries[i]),
        radius: 20,
        tiltMax: 12,
        // Die Karten sind klein und tragen wenig Inhalt. Sie dürfen kräftiger schimmern als das Brett.
        intensity: 0.45,
      }))
    }
    link.setAttribute('aria-expanded', 'true')
    overlay.querySelector('.csw-card[data-front] .csw-tag')?.focus()
  }

  function close() {
    if (overlay.hidden) return
    stack?.destroy()
    holos.forEach(holo => holo.destroy())
    holos = []
    overlay.hidden = true
    link.setAttribute('aria-expanded', 'false')
    link.focus()
  }

  // Der erste Klick auf den Spielnamen hat diese Seite geöffnet. Jeder weitere Klick öffnet oder schließt die Übersicht.
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (overlay.hidden) open()
    else close()
  })
  // Ein Klick auf die Spielkarte öffnet ebenfalls die Übersicht, aber nur auf freier Fläche.
  // Felder, in die man etwas einträgt oder auswählt, und alle Knöpfe und Links behalten ihre eigene Aufgabe.
  // Auch das Sudoku-Raster zählt ganz als Eingabefeld, damit ein Klick zwischen zwei Zellen nicht die Übersicht öffnet.
  const gameCards = '.board-wrap, .mudoku .case-layout, .mudoku .solution, .word-ladder .ladder-game'
  const fields = 'input, select, textarea, button, a, label, [contenteditable], [role="button"], #board, #numbers'
  document.addEventListener('click', event => {
    if (!overlay.hidden || event.defaultPrevented || event.button !== 0) return
    if (!event.target.closest(gameCards) || event.target.closest(fields)) return
    // Wer gerade Text markiert, will ihn kopieren und nicht die Übersicht öffnen.
    if (String(getSelection?.() ?? '').trim()) return
    open()
  })

  // Ein Klick neben den Stapel schließt die Übersicht.
  overlay.addEventListener('click', event => {
    if (event.target === overlay) close()
  })
  // Mit dem Mausrad oder zwei Fingern auf dem Trackpad blättert man durch den Stapel.
  // Ein Trackpad schickt viele kleine Schritte. Ich sammle sie, bis sie zusammen eine Raste ergeben,
  // und warte nach jedem Blättern kurz, damit ein einziger Schwung nicht durch den ganzen Stapel rauscht.
  let wheelSum = 0
  let wheelLocked = false
  overlay.addEventListener('wheel', event => {
    if (!stack) return
    event.preventDefault()
    if (wheelLocked) return
    wheelSum += Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
    if (Math.abs(wheelSum) < 40) return
    if (wheelSum > 0) stack.next()
    else stack.previous()
    wheelSum = 0
    wheelLocked = true
    setTimeout(() => { wheelLocked = false }, 180)
  }, { passive: false })

  // Mit den Pfeiltasten blättere ich vor und zurück, Escape schließt.
  overlay.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); close() }
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); stack?.next() }
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); stack?.previous() }
  })

  // Auf der Spielkarte selbst steht unter dem Rätsel dieselbe Fußzeile wie in der Übersicht.
  // Ich aktualisiere sie, sobald sich im Spiel etwas ändert: neue Zahl, neue Zuordnung, neues Wort oder anderes Rätsel.
  const card = document.querySelector('.board-wrap, .mudoku .case-layout, .word-ladder .ladder-game')
  if (card) {
    let foot = null
    let shown = ''
    const update = () => {
      const entry = gameApp.overview().find(item => item.offset === 0)
      if (!entry) return
      const next = cardFoot(entry, false)
      // Nur wenn sich der Text geändert hat, tausche ich die Fußzeile aus. Sonst löst der Tausch selbst wieder ein Update aus.
      if (next.textContent === shown) return
      shown = next.textContent
      if (foot) foot.replaceWith(next)
      else card.append(next)
      foot = next
    }
    let queued = false
    const schedule = () => {
      if (queued) return
      queued = true
      // Eine Microtask läuft sofort nach dem aktuellen Skript, auch wenn der Tab im Hintergrund liegt. requestAnimationFrame würde dort warten.
      queueMicrotask(() => { queued = false; update() })
    }
    new MutationObserver(schedule).observe(document.querySelector('main'), { childList: true, characterData: true, subtree: true })
    document.addEventListener('change', schedule)
    document.addEventListener('input', schedule)
    document.addEventListener('game-language-change', schedule)
    update()
  }
})()
