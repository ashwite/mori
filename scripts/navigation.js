// Hier steuere ich die Sprache. mori ist immer dunkel, einen Hellmodus gibt es nicht.
// Ich verwende das oberste HTML-Element als gemeinsame Stelle für die Sprache.
const appearance = document.documentElement

// Ich verwende dieselben gespeicherten Einstellungen auf allen Spielseiten.
function saveAppearance(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Die Sprache kann ich in diesem Tab auch ohne Browserspeicher ändern.
  }
}

// Ich prüfe, ob der Browser Einstellungen speichern darf. In manchen Vorschauen ist der Speicher blockiert.
const storageAvailable = (() => {
  try {
    localStorage.setItem('storage-test', '1')
    localStorage.removeItem('storage-test')
    return true
  } catch {
    return false
  }
})()

// Früher gab es einen Hellmodus und eine schlichte Ansicht. Ihre gespeicherten Einstellungen brauche ich nicht mehr.
try {
  localStorage.removeItem('sudoku-theme')
  localStorage.removeItem('brainly-plain')
} catch {}

// Ohne Speicher hänge ich die Sprache an alle Links zu anderen Seiten, damit die nächste Seite gleich aussieht.
function carrySettingsInLinks() {
  if (storageAvailable) return
  for (const link of document.querySelectorAll('a[href]')) {
    const url = new URL(link.href, location.href)
    if (url.origin !== location.origin || !url.pathname.endsWith('.html')) continue
    url.searchParams.set('lang', appearance.lang)
    link.href = url.href
  }
}


// Ich übersetze sichtbare Texte und Screenreader-Beschriftungen, ohne Auswahlen im Spiel zu löschen.
function updateLanguage() {
  for (const element of document.querySelectorAll('[data-text]')) {
    // Ich lese den Übersetzungsschlüssel aus data-text und setze den sichtbaren Text in der gewählten Sprache ein.
    element.textContent = translate(element.dataset.text)
  }
  for (const element of document.querySelectorAll('[data-label]')) {
    element.setAttribute('aria-label', translate(element.dataset.label))
  }
  for (const button of document.querySelectorAll('[data-language]')) {
    button.setAttribute('aria-pressed', String(button.dataset.language === appearance.lang))
  }
  carrySettingsInLinks()
  // Ich sende den Spielen ein Signal, damit sie ihre selbst erzeugten Texte ebenfalls neu anzeigen.
  document.dispatchEvent(new Event('game-language-change'))
}

// Ich höre auf Klicks an einer Stelle (dem Dokument), statt jeden Sprachknopf einzeln zu verbinden.
// So funktionieren auch Knöpfe, die erst später entstehen, z. B. im Kontofenster, das sich bei jedem Öffnen neu aufbaut.
document.addEventListener('click', event => {
  const button = event.target.closest('[data-language]')
  if (!button) return
  appearance.lang = button.dataset.language
  saveAppearance('sudoku-language', appearance.lang)
  updateLanguage()
})
updateLanguage()
