// HINTERGRUND DES TAGES · Hinter den Rätseln liegt jeden Tag ein anderes Ghibli-Bild aus assets/hintergruende/.
// Die Bilder laufen in einer gemischten Reihenfolge durch: Erst wenn jedes einmal dran war, beginnt eine neue, anders gemischte Runde.
// So kommt kein Bild doppelt, bevor alle anderen gezeigt wurden, und an zwei Tagen hintereinander nie dasselbe.
// Das Skript läuft im Kopf der Seite, noch vor dem ersten Zeichnen. So blitzt nie kurz das Bild von gestern auf.
// Quellen der Bilder: docs/quellen.md.
(() => {
  const images = [
    'baron013', 'chihiro003', 'chihiro011', 'chihiro043', 'ged007', 'ged009', 'ged023', 'ged025',
    'ghiblies013', 'howl009', 'howl011', 'howl049', 'kaguyahime029', 'kaguyahime037', 'karigurashi001', 'karigurashi006',
    'karigurashi047', 'kazetachinu009', 'kimitachi019', 'kokurikozaka003', 'kokurikozaka031', 'kokurikozaka049', 'laputa037', 'laputa039',
    'majo047', 'marnie003', 'marnie009', 'marnie021', 'marnie035', 'marnie037', 'marnie047', 'mimi033',
    'mononoke023', 'mononoke045', 'omoide003', 'ponyo005', 'ponyo013', 'ponyo041', 'porco007', 'porco041',
    'redturtle001', 'redturtle029', 'redturtle043', 'totoro001', 'totoro025', 'totoro041', 'umi005',
  ]

  // Ein kleiner Zufallsgenerator mit festem Startwert: Dieselbe Runde ergibt auf jedem Gerät dieselbe Reihenfolge.
  function random(seed) {
    return () => {
      seed = seed + 0x6D2B79F5 | 0
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
      return ((t ^ t >>> 14) >>> 0) / 4294967296
    }
  }
  // Mischt die Liste für eine Runde (Fisher-Yates).
  function order(round) {
    const next = random(round + 1)
    const list = [...images]
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]]
    }
    return list
  }
  // Am Übergang zweier Runden könnte das letzte Bild der alten zufällig das erste der neuen sein. Dann tausche ich die ersten beiden.
  function orderWithoutRepeat(round) {
    const list = order(round)
    if (round > 0 && list[0] === order(round - 1).at(-1)) [list[0], list[1]] = [list[1], list[0]]
    return list
  }

  // Der Tag zählt nach der Uhr des Geräts: Um Mitternacht kommt das nächste Bild.
  const now = new Date()
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000)
  const round = Math.floor(day / images.length)
  const name = orderWithoutRepeat(round)[day % images.length]

  // Die Adresse mache ich vollständig, damit sie auf jeder Seite stimmt, egal aus welchem Ordner die Seite kommt.
  const url = new URL(`../assets/hintergruende/${name}.jpg`, document.currentScript.src).href
  document.documentElement.style.setProperty('--wallpaper', `url("${url}")`)
})()
