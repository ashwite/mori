// ANSICHT · Schriftgröße (+ und −) und die schlichte Ansicht (ø) für alle Seiten.
// Das Skript läuft im <head>, noch bevor das Stylesheet die Seite zeichnet. So blitzt beim Laden nicht kurz die alte Ansicht auf.
// Die Knöpfe baut site-shell.js in die Kopfzeile. Hier merke ich mir nur die Wahl und setze sie am obersten HTML-Element.
(() => {
  const root = document.documentElement
  // Die Einstellungen gelten nur für dieses Gerät. Sie heißen anders als die Spielstände (brainly:…), damit die Kontosynchronisation sie nicht mitnimmt.
  const SCALE_KEY = 'mori-text-scale'
  const PLAIN_KEY = 'mori-plain'
  const read = key => { try { return localStorage.getItem(key) } catch { return null } }
  const write = (key, value) => { try { localStorage.setItem(key, value) } catch {} }

  // Die Schriftgröße ist ein Faktor. Das Stylesheet multipliziert jede Schriftgröße mit --text-scale, außer im Startbereich.
  let scale = Number(read(SCALE_KEY)) || 1
  const applyScale = () => root.style.setProperty('--text-scale', String(scale))
  // Die schlichte Ansicht ist eine Klasse: html.plain macht im Stylesheet alles schwarz auf weiß und blendet die Bilder aus.
  const applyPlain = on => root.classList.toggle('plain', on)
  applyScale()
  applyPlain(read(PLAIN_KEY) === '1')

  // Bekommt den aktuellen Faktor und die Richtung (+1 größer, −1 kleiner) und gibt den neuen Faktor zurück.
  function nextTextScale(current, direction) {
    // TODO(human)
  }

  // Die Knöpfe sagen Screenreadern, ob die schlichte Ansicht an ist, und sperren sich am Ende der Skala.
  function updateButtons() {
    for (const button of document.querySelectorAll('[data-view="plain"]')) {
      button.setAttribute('aria-pressed', String(root.classList.contains('plain')))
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
    if (action === 'plain') {
      applyPlain(!root.classList.contains('plain'))
      write(PLAIN_KEY, root.classList.contains('plain') ? '1' : '0')
    } else {
      scale = nextTextScale(scale, action === 'larger' ? 1 : -1)
      applyScale()
      write(SCALE_KEY, String(scale))
    }
    updateButtons()
  })
  document.addEventListener('DOMContentLoaded', updateButtons)
})()
