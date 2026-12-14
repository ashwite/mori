// Ich addiere XP aus gelösten Rätseln und bestimme die Rätselschwierigkeit.
// Früher gab es Minispiele. Ihre gespeicherten XP zähle ich weiter mit, damit niemand Fortschritt verliert.
const levelProgress = (() => {
  const prefix = 'puzzle-xp:'
  const minigamePrefix = 'minigame-xp:'
  // Ich erkenne an diesem Muster, welche gespeicherten Einträge zu Minispiel-Sitzungen gehören.
  // Puff hieß später Drift. Drift, Rune, Spark und Catch gibt es nicht mehr. Ich zähle ihre alten Einträge weiter mit, damit keine XP verloren gehen.
  const minigameKey = /^minigame-xp:(rune|spark|puff|drift|catch):[0-9]+(?:-[0-9]+){3}$/
  // Minispiele gaben fünf XP pro gespieltem Abschnitt. Nur solche Werte erkenne ich als echt an.
  const xpPerInterval = 5
  // Ich verwende tausend XP als Abstand zwischen zwei Leveln.
  const xpPerLevel = 1000
  const xpWithHelp = 50
  const xpWithoutHelp = 100
  // Wodoku hieß früher Wordle. Ich behalte intern die Kennung wordle, damit gelöste Rätsel und XP erhalten bleiben.
  const games = ['sudoku', 'mudoku', 'wordle']
  // Ich vergebe Ränge nach dem Level. Jeder Rang gilt ab dem angegebenen Level bis zum nächsten Rang.
  const ranks = [
    { id: 'bronze', from: 1 },
    { id: 'silver', from: 3 },
    { id: 'gold', from: 6 },
    { id: 'platinum', from: 10 },
    { id: 'diamond', from: 15 },
  ]
  // Ich halte die XP dieses Tabs griffbereit, auch wenn der Browser das Speichern verhindert.
  const sessionAwards = new Map()

  // Ich erkenne Minispiel-XP an der Sitzungskennung und an vollständigen Schritten von fünf XP.
  function isMinigameAward(key, xp) {
    return minigameKey.test(key) && Number.isSafeInteger(xp) && xp > 0 && xp % xpPerInterval === 0
  }

  // Ich lese gespeicherte Rätsel- und Minispiel-XP und ergänze den Fortschritt aus diesem Tab.
  function readAwards() {
    const awards = new Map(sessionAwards)
    try {
      for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index)
        if (!key?.startsWith(prefix) && !key?.startsWith(minigamePrefix)) continue
        const xp = Number(localStorage.getItem(key))
        if (key.startsWith(minigamePrefix)) {
          if (isMinigameAward(key, xp)) awards.set(key, Math.max(xp, awards.get(key) ?? 0))
          continue
        }
        // Ich rechne früher gespeicherte Abschlüsse mit der passenden XP-Stufe an.
        if (xp === 5 || xp === xpWithHelp) awards.set(key, xpWithHelp)
        if (xp === 10 || xp === xpWithoutHelp) awards.set(key, xpWithoutHelp)
      }
    } catch {
      // Ich zeige bei blockiertem Browserspeicher die XP aus dem aktuellen Tab an.
    }
    return awards
  }

  // Ich zähle die Anzahl der gelösten Rätsel derselben Kategorie. Die Kennung eines Rätsels dient als Schlüssel.
  function solvedCount(game) {
  const gamePrefix = `${prefix}${game}:`
  return [...readAwards().keys()].filter(key => key.startsWith(gamePrefix)).length
}
  // Ich steigere die Schwierigkeit nach fünf und nach zehn verschiedenen gelösten Rätseln derselben Kategorie.
function difficulty(game) {
  const solved = solvedCount(game)
  if (solved >= 10) return 'hard'
  if (solved >= 5) return 'medium'
  return 'easy'
}

  // Ich erkenne einen abgeschlossenen Fall anhand der Kombination aus Spiel- und Rätselkennung.
  function isSolved(game, puzzle) {
    return readAwards().has(`${prefix}${game}:${puzzle}`)
  }

  // Ich addiere Rätsel- und Minispiel-XP für die Level-Anzeige oben auf jeder Seite.
  function render() {
    // Ich greife auf das Element level-progress zu, damit ich es im weiteren Ablauf verwenden kann.
    const progress = document.querySelector('#level-progress')
    if (!progress) return

    let total = 0
    for (const [key, xp] of readAwards()) {
      if (key.startsWith(minigamePrefix) || games.includes(key.split(':')[1])) total += xp
    }
    // Ich teile die Gesamt-XP durch 1.000. Ganze Tausender erhöhen das Level, der Rest füllt den Fortschrittsbalken.
    const level = 1 + Math.floor(total / xpPerLevel)
    const number = new Intl.NumberFormat(document.documentElement.lang)
    const label = `Level ${number.format(level)} · ${number.format(total)} XP`
    for (const status of document.querySelectorAll('[data-level-status]')) {
      if (status.textContent !== label) status.textContent = label
    }

    // Die feine Linie oben füllt sich mit den XP seit dem letzten vollen Level.
    progress.max = xpPerLevel
    progress.value = total % xpPerLevel
    // Ich fülle die Level-Zahl und die Gesamt-XP in der kleinen Zeile.
    for (const element of document.querySelectorAll('[data-level-number]')) element.textContent = number.format(level)
    for (const element of document.querySelectorAll('[data-level-total]')) element.textContent = `${number.format(total)} XP`
    // Ich suche den höchsten Rang, dessen Startlevel erreicht ist, und schreibe ihn als Wort in die Zeile.
    const rank = ranks.findLast(rank => level >= rank.from)
    for (const element of document.querySelectorAll('[data-level-rank]')) {
      element.dataset.rank = rank.id
      element.textContent = translate(`rank_${rank.id}`)
    }
  }

  // Ich melde dem Charaktercode die Lösung. XP vergebe ich pro Rätsel nur einmal.
  function award(game, puzzle, usedHelp = false) {
    document.dispatchEvent(new Event('puzzle-solved'))
    const key = `${prefix}${game}:${puzzle}`
    if (sessionAwards.has(key)) return
    const xp = usedHelp ? xpWithHelp : xpWithoutHelp
    try {
      if (localStorage.getItem(key) !== null) return
      localStorage.setItem(key, String(xp))
    } catch {
      // Wenn der Browser den Speicher blockiert, behalte ich die XP im aktuellen Tab.
    }
    sessionAwards.set(key, xp)
    render()
  }

  // Den früher eingetragenen Namen brauche ich nicht mehr. Ich entferne ihn aus älteren Spielständen.
  try {
    localStorage.removeItem('level-player-name')
  } catch {
    // Ohne Browserspeicher gibt es nichts zu entfernen.
  }

  // Ich aktualisiere die sprachabhängige Darstellung beim Wechsel der Seitensprache.
  document.addEventListener('game-language-change', render)
  // Ich lade die aktuelle Anzeige, wenn diese Seite wieder sichtbar wird.
  window.addEventListener('pageshow', render)
  // Ich aktualisiere die Darstellung, wenn ein anderer Tab den Browserspeicher ändert.
  window.addEventListener('storage', event => {
    if (event.key === null || event.key.startsWith(prefix) || event.key.startsWith(minigamePrefix)) render()
  })
  render()
  return { award, difficulty, solvedCount, isSolved }
})()
