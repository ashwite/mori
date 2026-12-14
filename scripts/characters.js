// Ich zeige nach gelösten Rätseln eine kurze Rückmeldung als Text in der Bildschirmmitte.
(() => {
  // Früher konnte man hier ein eigenes Bild hochladen. Ich entferne die alten Einträge aus dem Browserspeicher.
  try {
    localStorage.removeItem('level-character')
    localStorage.removeItem('level-custom-character')
  } catch {
    // Ohne Browserspeicher gibt es nichts zu entfernen.
  }

  // Ich bereite auf jeder Seite den kurzen Glückwunsch vor.
  const celebration = document.createElement('div')
  const message = document.createElement('p')
  celebration.className = 'character-celebration'
  celebration.hidden = true
  celebration.append(message)
  document.body.append(celebration)

  let hideTimer
  // Ich blende die Meldung am Ende der Animation oder nach dem Ablauf des Timers aus.
  function hideCelebration() {
    clearTimeout(hideTimer)
    celebration.hidden = true
  }
  // Ich räume die kurze Einblendung nach dem Animationsende weg.
  celebration.addEventListener('animationend', hideCelebration)
  function showCelebration(text) {
    message.textContent = text
    celebration.hidden = false
    for (const animation of celebration.getAnimations()) animation.currentTime = 0
    clearTimeout(hideTimer)
    hideTimer = setTimeout(hideCelebration, 2200)
  }

  // Ich zeige nach einem gelösten Rätsel den Glückwunsch.
  document.addEventListener('puzzle-solved', () => {
    showCelebration('Super!')
  })
})()
