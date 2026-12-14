// ANSICHT · Schriftgröße (+ und −) und das Design (der Punkt) für alle Seiten.
// Das Skript läuft im <head>, noch bevor das Stylesheet die Seite zeichnet. So blitzt beim Laden nicht kurz das alte Design auf.
// Die Knöpfe baut site-shell.js oben rechts ein. Hier merke ich mir nur die Wahl und setze sie am obersten HTML-Element.
(() => {
  const root = document.documentElement
  // Die Einstellungen gelten nur für dieses Gerät. Sie heißen anders als die Spielstände (brainly:…), damit die Kontosynchronisation sie nicht mitnimmt.
  const SCALE_KEY = 'mori-text-scale'
  const THEME_KEY = 'mori-theme'
  const read = key => { try { return localStorage.getItem(key) } catch { return null } }
  const write = (key, value) => { try { localStorage.setItem(key, value) } catch {} }

  // Die Schriftgröße ist ein Faktor. Das Stylesheet multipliziert jede Schriftgröße mit --text-scale, außer im Startbereich.
  let scale = Number(read(SCALE_KEY)) || 1
  const applyScale = () => root.style.setProperty('--text-scale', String(scale))
  applyScale()

  // DESIGN · Drei feste Designs, der Punkt schaltet reihum weiter. Seine Farbe zeigt, welches gerade an ist:
  // bunt ist Ghibli (Standard, mit Bildern), weiß ist hell und schwarz ist dunkel. Hell und dunkel sind schwarz-weiß und ohne Bilder.
  // Im Stylesheet heißt das: html.plain blendet die Bilder aus, html.theme-dark dreht die Farben um.
  const THEMES = ['ghibli', 'light', 'dark']
  const names = { ghibli: ['Ghibli', 'Ghibli'], light: ['Hell', 'Light'], dark: ['Dunkel', 'Dark'] }
  // Wer vorher die schlichte Ansicht ø an hatte, bekommt das helle Design. Das ø gibt es nicht mehr.
  if (read('mori-plain') === '1' && !read(THEME_KEY)) write(THEME_KEY, 'light')
  try { localStorage.removeItem('mori-plain') } catch {}
  let theme = THEMES.includes(read(THEME_KEY)) ? read(THEME_KEY) : 'ghibli'
  function applyTheme() {
    root.classList.toggle('plain', theme !== 'ghibli')
    root.classList.toggle('theme-dark', theme === 'dark')
    root.dataset.theme = theme
  }
  applyTheme()

  // Bekommt den aktuellen Faktor und die Richtung (+1 größer, −1 kleiner) und gibt den neuen Faktor zurück.
  function nextTextScale(current, direction) {
    // TODO(human)
  }

  // Der Punkt hat keinen sichtbaren Text. Für Screenreader sagt seine Beschriftung, welches Design an ist und wohin ein Druck wechselt.
  function updateButtons() {
    const en = root.lang === 'en' ? 1 : 0
    for (const button of document.querySelectorAll('[data-view="theme"]')) {
      const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]
      button.setAttribute('aria-label', en
        ? `Design: ${names[theme][1]}. Switch to ${names[next][1]}`
        : `Design: ${names[theme][0]}. Wechseln zu ${names[next][0]}`)
    }
    for (const button of document.querySelectorAll('[data-view="larger"], [data-view="smaller"]')) {
      const direction = button.dataset.view === 'larger' ? 1 : -1
      button.disabled = nextTextScale(scale, direction) === scale
    }
  }

  // Ein Zuhörer am Dokument reicht für alle Knöpfe, auch wenn site-shell.js sie erst nach diesem Skript einbaut.
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-view]')
    if (!button) return
    const action = button.dataset.view
    if (action === 'theme') {
      theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]
      applyTheme()
      write(THEME_KEY, theme)
    } else {
      scale = nextTextScale(scale, action === 'larger' ? 1 : -1)
      applyScale()
      write(SCALE_KEY, String(scale))
    }
    updateButtons()
  })
  document.addEventListener('DOMContentLoaded', updateButtons)
  // Wechselt jemand die Sprache, passe ich die Beschriftung des Punkts an.
  document.addEventListener('game-language-change', updateButtons)
})()
