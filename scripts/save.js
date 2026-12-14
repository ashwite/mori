// Ich speichere den Rätselstand im Browser. Mit Konto gleicht account.js ihn zusätzlich mit der Datenbank ab.
(() => {
  const hasGame = typeof gameApp !== 'undefined';
  const autosaveInterval = 15_000;

  // Sudoku speichert schon bei jeder Eingabe. Mudoku und Wodoku sichere ich hier unter brainly:<saveKey> (der Schlüssel behält den früheren Namen der Seite).
  const saveKey = hasGame ? gameApp.saveKey : null;
  const localSaveKey = hasGame && saveKey !== 'sudokuSave' ? `brainly:${saveKey}` : null;
  if (localSaveKey) {
    const saveLocally = () => {
      try {
        localStorage.setItem(localSaveKey, gameApp.captureSave());
      } catch {
        // Ich behalte den Spielstand im aktuellen Tab, wenn der Browser den Speicher blockiert.
      }
    };
    try {
      const snapshot = localStorage.getItem(localSaveKey);
      if (snapshot !== null) gameApp.restoreSave(snapshot);
    } catch {
      // Ich starte mit der normalen Voreinstellung, wenn ich den lokalen Spielstand nicht öffnen kann.
    }
    setInterval(saveLocally, autosaveInterval);
    window.addEventListener('pagehide', saveLocally);
  }
})();
