// Ich baue die gemeinsame Kopfzeile einmal für alle Seiten. So kann ich Links und Bedienelemente an einer Stelle ändern.
(() => {
  // Ich verwende dieselbe Kopfzeile auf allen Seiten.
  // Ich leite die Projektadresse aus der Adresse dieses Skripts ab. So funktionieren die Links auch in einem Unterordner.
  const base = new URL('../', document.currentScript.src).href
  // Ich verwende dieselbe Spielreihenfolge oben und in der Fußnavigation.
  const games = { sudoku: 'Sudoku', mudoku: 'Mudoku', wodoku: 'Wodoku' }
  // Ich lese aus dem Seitenkörper, ob ein Spiel geöffnet ist.
  const game = document.body.dataset.game
  const currentSlug = location.pathname.split('/').pop().replace(/\.html$/, '')
  // Ich baue die kleinen Info-Links genauso wie die Spiele-Links. Die Seite, auf der ich gerade bin, bekommt aria-current.
  const infoPages = { impressum: ['imprint', 'Impressum'], datenschutz: ['privacy', 'Datenschutz'] }
  const infoLinks = Object.entries(infoPages).map(([slug, [key, name]]) =>
    `<a href="${base}pages/${slug}.html" data-text="${key}"${slug === currentSlug ? ' aria-current="page"' : ''}>${name}</a>`
  ).join('\n        ')

  // Ich zeige alle Spiele nebeneinander als Links. Das Spiel, auf dem ich gerade bin, bekommt aria-current und wird hervorgehoben.
  const gameLinks = Object.entries(games).map(([slug, name]) =>
    `<a class="pager-link" href="${base}pages/${slug}.html"${slug === currentSlug ? ' aria-current="page"' : ''}>${name}</a>`
  ).join('\n      ')
  document.body.insertAdjacentHTML('afterbegin', `
  <!-- Ich zeige ganz oben am Bildschirmrand eine feine Linie, die sich bis zum nächsten Level füllt. -->
  <!-- Sie steht vor der Kopfzeile, weil deren Einblend-Animation fest positionierte Elemente sonst mitverschiebt. -->
  <progress id="level-progress" class="level-progress" max="1000" value="0" aria-labelledby="level-title"></progress>
  <header>
    <!-- Die leere obere Zeile hält Abstand zum Bildschirmrand. -->
    <div class="header-top"></div>
    <!-- Ich zeige unter der Kopfzeile nur eine kleine, ruhige Zeile mit Level, XP und Rang. -->
    <div id="level" class="level-line" tabindex="-1">
      <!-- Ich lasse den vollständigen Stand für Screenreader stehen. Die sichtbare Zeile darunter ist nur Gestaltung. -->
      <h2 id="level-title" class="sr-only" data-level-status>Level 1 · 0 XP</h2>
      <p aria-hidden="true">
        Level <span data-level-number>1</span>
        <span class="level-dot">·</span> <span data-level-total>0 XP</span>
        <span class="level-dot">·</span> <span data-level-rank data-rank="bronze">Bronze</span>
      </p>
    </div>
    <!-- Die Spiele-Navigation ist eine Glas-Pille direkt unter der Level-Zeile. -->
    <nav class="header-pager" data-label="games" aria-label="Spiele">
      ${gameLinks}
    </nav>
  </header>`)

  // Ganz oben rechts auf der Seite stehen klein die Ansichtsknöpfe und daneben Impressum und Datenschutz:
  // auf den Spielseiten über dem Startbereich, sonst über der Kopfzeile.
  // Sie liegen außerhalb der Kopfzeile, damit sie sich an der Seite ausrichten und nicht an der Kopfzeile.
  // + und − ändern die Schriftgröße, der Punkt wechselt das Design. Was sie tun, steht in view-settings.js.
  document.body.insertAdjacentHTML('afterbegin', `
  <div class="corner-links">
    <div class="view-controls" role="group" data-label="viewSettings" aria-label="Ansicht">
      <button type="button" data-view="larger" data-label="textLarger" aria-label="Schrift größer">+</button>
      <button type="button" data-view="smaller" data-label="textSmaller" aria-label="Schrift kleiner">−</button>
      <!-- Der Punkt zeigt mit seiner Farbe das Design: bunt Ghibli, weiß hell, schwarz dunkel. Die Beschriftung setzt view-settings.js. -->
      <button type="button" class="theme-dot" data-view="theme" aria-label="Design wechseln"><span></span></button>
    </div>
    <nav aria-label="Infos" data-label="infoNavigation">
      ${infoLinks}
    </nav>
  </div>`)

  // STARTBEREICH · Auf den Spielseiten steht über allem ein großer Startbereich, so hoch wie der Bildschirm.
  // Wer ankommt, sieht nur ihn. Scrollt man hinunter, kommt die eigentliche Seite, scrollt man hoch, wieder der Startbereich.
  if (!game) return
  document.body.insertAdjacentHTML('afterbegin', `
  <section class="hero" aria-labelledby="hero-title">
    <!-- Der Titel schwimmt wie unter Wasser: Der SVG-Filter #hero-water verbiegt ihn mit bewegtem Rauschen. -->
    <p id="hero-title" class="hero-title"><span>mori</span></p>
    <!-- Unter dem Titel führt ein Link zu meinem Portfolio. Er öffnet sich in einem neuen Tab, damit das Rätsel offen bleibt. -->
    <p class="hero-tagline"><a href="https://ashwite.github.io/portfolio/" target="_blank" rel="noopener" data-text="heroTagline">Mehr über die Person dahinter</a></p>
    <div class="hero-actions">
      <button type="button" class="hero-button hero-start" data-text="heroStart">Los geht’s</button>
      <a class="hero-button" href="${base}pages/hilfe.html" data-text="heroHelp">Anleitung</a>
      <!-- account.js zeigt diesen Knopf, sobald Konten eingerichtet sind, und öffnet damit das Kontofenster. -->
      <button type="button" class="hero-button hero-account" hidden>Anmelden</button>
    </div>
    <div class="hero-flowers" aria-hidden="true"></div>
    <svg class="hero-filter" width="0" height="0" aria-hidden="true" focusable="false">
      <filter id="hero-water" x="-10%" y="-20%" width="120%" height="140%">
        <!-- feTurbulence erzeugt eine weiche Rauschfläche. Weil sich ihre Feinheit langsam ändert, wabert sie. -->
        <feTurbulence type="fractalNoise" baseFrequency="0.010 0.028" numOctaves="2" seed="7" result="noise">
          <animate attributeName="baseFrequency" dur="10s" values="0.010 0.028;0.014 0.036;0.010 0.028" repeatCount="indefinite" />
        </feTurbulence>
        <!-- feDisplacementMap verschiebt jeden Bildpunkt der Schrift um den Wert der Rauschfläche an dieser Stelle. -->
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  </section>`)
  const hero = document.querySelector('.hero')
  const page = document.querySelector('body > header')
  hero.querySelector('.hero-start').onclick = () => page.scrollIntoView({ behavior: 'smooth' })

  // BLÜTEN · Weiße Blüten liegen auf dem Wasser, über dem Bild und unter Titel und Knöpfen. hero-effect.js lässt sie treiben.
  // Tippt man eine an, wird sie kurz groß und federt zurück. Weil der Klick auch beim Startbereich ankommt,
  // entsteht an derselben Stelle ein Wellenring im Wasser.
  // Platz (in Prozent der Fläche), Größe und Drehung sind fest. Ohne WebGL oder bei reduzierter Bewegung bleiben sie dort liegen.
  const flowerShape = `<svg viewBox="-50 -50 100 100">${[0, 72, 144, 216, 288].map(turn =>
    `<ellipse cx="0" cy="-25" rx="15" ry="24" transform="rotate(${turn})" />`).join('')}<circle r="10" /></svg>`
  const flowerSpots = [
    [8, 18, 46, 10], [22, 72, 38, 40], [36, 10, 52, 75], [14, 46, 34, 20], [82, 22, 50, 60],
    [68, 80, 40, 5], [90, 56, 44, 55], [52, 90, 36, 30], [62, 14, 34, 80],
  ]
  const flowerBox = hero.querySelector('.hero-flowers')
  for (const [index, [left, top, size, turn]] of flowerSpots.entries()) {
    const flower = document.createElement('span')
    flower.className = 'hero-flower'
    flower.style.cssText = `left:${left}%;top:${top}%;--size:${size}px;--turn:${turn}deg;--delay:${-index * 0.7}s`
    flower.innerHTML = flowerShape
    flowerBox.append(flower)
  }
  flowerBox.addEventListener('click', event => {
    const flower = event.target.closest('.hero-flower')
    if (!flower) return
    // Die Klasse kurz entfernen und wieder setzen, damit die Animation auch bei schnellem zweitem Tippen neu startet.
    flower.classList.remove('is-popping')
    void flower.offsetWidth
    flower.classList.add('is-popping')
  })
  flowerBox.addEventListener('animationend', event => {
    if (event.animationName === 'hero-flower-pop') event.target.closest('.hero-flower')?.classList.remove('is-popping')
  })

  // HOVER AUF DEM TITEL · Fährt die Maus über „mori“, schlägt das Wasser höhere Wellen: Die Verschiebung im Filter
  // wächst weich von 7 auf 34 Bildpunkte und sinkt danach wieder. CSS kann Werte in einem SVG-Filter nicht animieren,
  // deshalb zähle ich den Wert hier Bild für Bild auf das Ziel zu.
  const title = hero.querySelector('.hero-title span')
  const displacement = hero.querySelector('#hero-water feDisplacementMap')
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  let wave = 7
  let waveTarget = 7
  let waveFrame = 0
  const settleWave = () => {
    wave += (waveTarget - wave) * 0.08
    displacement.setAttribute('scale', wave.toFixed(2))
    waveFrame = Math.abs(waveTarget - wave) > 0.05 ? requestAnimationFrame(settleWave) : 0
  }
  const setWave = value => {
    if (calm.matches) return
    waveTarget = value
    if (!waveFrame) waveFrame = requestAnimationFrame(settleWave)
  }
  title.addEventListener('pointerenter', () => setWave(34))
  title.addEventListener('pointerleave', () => setWave(7))

  // Der Startbereich ist für das Ankommen da. Wer ihn in diesem Tab schon hinter sich gelassen hat
  // und dann zu einem anderen Spiel wechselt, landet direkt beim Spiel. Hochscrollen zeigt ihn trotzdem.
  // sessionStorage gilt nur für diesen Tab: In einem neuen Tab sieht man den Startbereich wieder.
  const seen = () => { try { return sessionStorage.getItem('brainly-entered') === '1' } catch { return false } }
  if (seen()) window.scrollTo(0, hero.offsetHeight)

  // Solange der Startbereich zu sehen ist, blende ich die schwebenden Leisten aus. html.at-hero steuert das im Stylesheet.
  new IntersectionObserver(([entry]) => {
    const atHero = entry.intersectionRatio > 0.5
    document.documentElement.classList.toggle('at-hero', atHero)
    if (!atHero) try { sessionStorage.setItem('brainly-entered', '1') } catch {}
  }, { threshold: [0, 0.5, 1] }).observe(hero)
})()
