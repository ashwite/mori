// KONTEN · Wer sich anmeldet, hat seinen Fortschritt auf allen Geräten.
// Ohne Konto bleibt alles wie vorher: Spielstände liegen nur im localStorage.
//
// Ich spreche Supabase direkt über seine HTTP-Schnittstelle an, ohne fremde Bibliothek:
//   /auth/v1/…  Anmeldung (Supabase Auth)
//   /rest/v1/…  Datenbank (PostgREST: jede Tabelle ist eine Adresse, Filter stehen in der Adresse)
// Angemeldet wird mit einem Login-Link per E-Mail. mori speichert keine Passwörter.
(() => {
  const config = window.brainlyAccountConfig ?? {}
  // Ohne eingerichtetes Projekt gibt es keine Konten. Die Seite verhält sich dann genau wie vorher.
  if (!config.url || !config.key) return
  const api = config.url.replace(/\/$/, '')
  // Die Datenschutzseite liegt immer neben diesem Skript in ../pages/, egal von welcher Seite aus es geladen wird.
  const privacyPage = new URL('../pages/datenschutz.html', document.currentScript?.src ?? location.href).href

  const text = (de, en) => document.documentElement.lang === 'en' ? en : de

  // ---------- Welche Einträge gehören zu mori?
  // Nur diese Einträge wandern in die Datenbank. Die Anmeldung selbst (brainly-account) gehört nicht dazu.
  // Die Seite hieß früher brainly. Die Speicherschlüssel behalten den alten Namen, damit niemand seine Spielstände und XP verliert.
  const brainlyKeys = ['sudoku-language']
  const brainlyPrefixes = ['denkpause-', 'brainly:', 'puzzle-xp:', 'minigame-xp:']
  const isBrainlyKey = key => brainlyKeys.includes(key) || brainlyPrefixes.some(prefix => key.startsWith(prefix))

  function readLocal() {
    const entries = {}
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && isBrainlyKey(key)) entries[key] = localStorage.getItem(key)
    }
    return entries
  }

  // ---------- Die Anmeldung im Browser merken
  // Supabase gibt nach der Anmeldung zwei Schlüssel heraus:
  //   access_token: gilt eine Stunde und geht bei jeder Anfrage mit
  //   refresh_token: holt einen neuen access_token, wenn der alte abläuft
  const SESSION_KEY = 'brainly-account'
  const readSession = () => { try { return JSON.parse(localStorage.getItem(SESSION_KEY)) } catch { return null } }
  const writeSession = session => {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else localStorage.removeItem(SESSION_KEY)
  }
  let session = readSession()

  // Der access_token ist ein JWT: drei Base64-Teile mit Punkten dazwischen. Im mittleren steht u. a. die E-Mail-Adresse.
  function jwtPayload(token) {
    try {
      const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
      // atob liefert einzelne Bytes. TextDecoder macht daraus wieder Text, auch mit Umlauten.
      return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(part), letter => letter.charCodeAt(0))))
    } catch { return {} }
  }
  function sessionFrom(data) {
    const payload = jwtPayload(data.access_token)
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: Number(data.expires_at) || Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600),
      email: payload.email ?? data.user?.email ?? '',
      lastSync: session?.lastSync ?? 0,
    }
  }

  // Nach dem Klick auf den Login-Link kommt man auf diese Seite zurück. Die Schlüssel stehen dann hinter # in der Adresse.
  // Ich lese sie aus und entferne sie sofort aus der Adresse, damit sie nicht in Lesezeichen oder im Verlauf landen.
  const hash = new URLSearchParams(location.hash.slice(1))
  let loginError = ''
  if (hash.has('access_token') || hash.has('error')) {
    if (hash.has('access_token')) {
      session = sessionFrom(Object.fromEntries(hash))
      session.lastSync = 0
      writeSession(session)
    } else {
      loginError = hash.get('error_description') || hash.get('error')
    }
    history.replaceState(null, '', location.pathname + location.search)
  }

  // ---------- Anfragen an Supabase
  async function request(path, { method = 'GET', body, auth = true, prefer, keepalive = false } = {}) {
    if (auth) await freshSession()
    const headers = { apikey: config.key, 'Content-Type': 'application/json' }
    if (auth && session) headers.Authorization = `Bearer ${session.accessToken}`
    if (prefer) headers.Prefer = prefer
    const response = await fetch(api + path, { method, headers, keepalive, body: body === undefined ? undefined : JSON.stringify(body) })
    if (!response.ok) {
      const detail = await response.json().catch(() => ({}))
      const error = new Error(detail.msg || detail.message || detail.error_description || response.statusText)
      error.status = response.status
      throw error
    }
    return response.status === 204 ? null : response.json().catch(() => null)
  }

  // Eine Minute vor Ablauf hole ich neue Schlüssel. Ist auch der refresh_token ungültig, bin ich abgemeldet.
  async function freshSession() {
    if (!session || session.expiresAt - 60 > Date.now() / 1000) return
    try {
      const data = await request('/auth/v1/token?grant_type=refresh_token', { method: 'POST', auth: false, body: { refresh_token: session.refreshToken } })
      session = { ...sessionFrom(data), lastSync: session.lastSync }
      writeSession(session)
    } catch (error) {
      if (error.status === 400 || error.status === 401) { session = null; writeSession(null) }
      throw error
    }
  }

  // ---------- Anmelden, abmelden, Konto löschen
  // redirect_to ist die Seite, auf die der Login-Link zurückführt. Sie muss in Supabase unter „Redirect URLs“ erlaubt sein.
  async function sendLoginLink(email) {
    const back = encodeURIComponent(location.origin + location.pathname)
    await request(`/auth/v1/otp?redirect_to=${back}`, { method: 'POST', auth: false, body: { email, create_user: true } })
  }

  // Beim Abmelden bleibt der Fortschritt im Browser. Er ist nur nicht mehr mit dem Konto verbunden.
  async function logout() {
    try { await request('/auth/v1/logout', { method: 'POST' }) } catch {}
    session = null
    writeSession(null)
  }

  // Die Funktion delete_account aus docs/supabase.sql löscht das Konto und alle Spielstände darin.
  async function deleteAccount() {
    await request('/rest/v1/rpc/delete_account', { method: 'POST', body: {} })
    session = null
    writeSession(null)
  }

  // ---------- Abgleich zwischen Browser und Datenbank

  // local:    { schlüssel: wert } aus diesem Browser
  // remote:   { schlüssel: { value, updatedAt } } aus der Datenbank, updatedAt in Millisekunden
  // lastSync: wann dieser Browser zuletzt abgeglichen hat, in Millisekunden. 0 heißt: noch nie (z. B. neues Gerät).
  // Rückgabe: { schlüssel: wert } – so soll es danach überall aussehen, im Browser und in der Datenbank.
  function mergeSaves(local, remote, lastSync) {
    const merged = {}
    for (const key of new Set([...Object.keys(local), ...Object.keys(remote)])) {
      const here = local[key]
      const there = remote[key]
      // Steht der Schlüssel nur auf einer Seite, nehme ich diesen Wert. So geht nichts verloren.
      if (there === undefined) { merged[key] = here; continue }
      if (here === undefined) { merged[key] = there.value; continue }
      // XP sollen nie weniger werden. Bei XP gewinnt deshalb immer die größere Zahl.
      if (key.startsWith('puzzle-xp:') || key.startsWith('minigame-xp:')) {
        merged[key] = String(Math.max(Number(here) || 0, Number(there.value) || 0))
        continue
      }
      // Neues Gerät (noch nie abgeglichen): Die Datenbank gewinnt, sie hat den Stand aller anderen Geräte.
      // Sonst: Hat ein anderes Gerät den Eintrag nach meinem letzten Abgleich geändert, gewinnt die Datenbank, ansonsten dieser Browser.
      merged[key] = lastSync === 0 || there.updatedAt > lastSync ? there.value : here
    }
    return merged
  }

  // Was ich zuletzt hochgeladen habe. So schicke ich später nur Einträge, die sich geändert haben.
  let uploaded = {}

  async function upload(entries, { keepalive = false } = {}) {
    const rows = Object.entries(entries).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() }))
    if (!rows.length) return
    // on_conflict + merge-duplicates: Gibt es den Schlüssel schon, wird die Zeile überschrieben (ein „Upsert“).
    await request('/rest/v1/saves?on_conflict=user_id,key', { method: 'POST', body: rows, prefer: 'resolution=merge-duplicates,return=minimal', keepalive })
  }

  async function sync() {
    if (!session) return
    const rows = await request('/rest/v1/saves?select=key,value,updated_at')
    const remote = Object.fromEntries(rows.map(row => [row.key, { value: row.value, updatedAt: Date.parse(row.updated_at) }]))
    const merged = mergeSaves(readLocal(), remote, session.lastSync)

    // Was sich im Browser ändert, schreibe ich in den localStorage. Was sich in der Datenbank ändert, lade ich hoch.
    let changedHere = false
    const toUpload = {}
    for (const [key, value] of Object.entries(merged)) {
      if (typeof value !== 'string' || !isBrainlyKey(key)) continue
      if (localStorage.getItem(key) !== value) { localStorage.setItem(key, value); changedHere = true }
      if (remote[key]?.value !== value) toUpload[key] = value
    }
    await upload(toUpload)
    uploaded = readLocal()
    session.lastSync = Date.now()
    writeSession(session)

    // Die Spiele haben ihren Stand beim Laden schon gelesen. Hat sich etwas geändert, lade ich die Seite einmal neu.
    // sessionStorage verhindert, dass sich die Seite immer wieder neu lädt, falls etwas schiefgeht.
    if (changedHere && !sessionStorage.getItem('brainly-sync-reload')) {
      sessionStorage.setItem('brainly-sync-reload', '1')
      location.reload()
      return
    }
    sessionStorage.removeItem('brainly-sync-reload')
  }

  // Während man spielt, lade ich alle 30 Sekunden und beim Verlassen der Seite hoch, was sich geändert hat.
  // keepalive lässt die letzte Anfrage auch dann zu Ende laufen, wenn die Seite schon geschlossen wird.
  function pushChanges(options) {
    if (!session) return
    const local = readLocal()
    const changed = Object.fromEntries(Object.entries(local).filter(([key, value]) => uploaded[key] !== value))
    if (!Object.keys(changed).length) return
    upload(changed, options).then(() => { uploaded = { ...uploaded, ...changed } }).catch(() => {})
  }
  setInterval(pushChanges, 30_000)
  window.addEventListener('pagehide', () => pushChanges({ keepalive: true }))

  // ---------- Das Kontofenster
  // Geöffnet wird es über den Knopf „Anmelden“ im Startbereich. Dort steht auch die Sprachwahl.
  const languagePicker = () => `
      <div class="account-language">
        <span>${text('Sprache', 'Language')}</span>
        <div class="languages" role="group" aria-label="${text('Sprache', 'Language')}">
          <button type="button" data-language="de" lang="de" aria-pressed="${document.documentElement.lang === 'de'}">Deutsch</button>
          <button type="button" data-language="en" lang="en" aria-pressed="${document.documentElement.lang === 'en'}">English</button>
        </div>
      </div>`

  const dialog = document.createElement('dialog')
  dialog.className = 'account-dialog'
  document.body.append(dialog)
  let status = loginError ? text(`Anmeldung fehlgeschlagen: ${loginError}`, `Sign-in failed: ${loginError}`) : ''

  const heroButton = document.querySelector('.hero-account')
  if (heroButton) {
    heroButton.hidden = false
    heroButton.onclick = () => { render(); dialog.showModal() }
  }
  function labelButtons() {
    if (heroButton) heroButton.textContent = session ? text('Mein Konto', 'My account') : text('Anmelden', 'Sign in')
  }

  function render() {
    labelButtons()
    const when = session?.lastSync ? new Date(session.lastSync).toLocaleString(document.documentElement.lang) : text('noch nie', 'never')
    dialog.innerHTML = session ? `
      <h2>${text('Konto', 'Account')}</h2>
      <p>${text('Angemeldet als', 'Signed in as')} <strong></strong></p>
      <p class="account-muted">${text('Zuletzt abgeglichen', 'Last synced')}: ${when}</p>
      <div class="account-actions">
        <button type="button" data-action="sync">${text('Jetzt abgleichen', 'Sync now')}</button>
        <button type="button" data-action="logout">${text('Abmelden', 'Sign out')}</button>
        <button type="button" data-action="delete">${text('Konto löschen', 'Delete account')}</button>
      </div>
${languagePicker()}
      <p class="account-status" role="status"></p>
      <button type="button" class="account-close" data-action="close" aria-label="${text('Schließen', 'Close')}">×</button>` : `
      <h2>${text('Konto', 'Account')}</h2>
      <p>${text('Mit einem Konto ist dein Fortschritt auf allen Geräten gleich. Du bekommst einen Login-Link per E-Mail, ein Passwort brauchst du nicht.', 'With an account your progress is the same on all your devices. You get a sign-in link by email, no password needed.')}</p>
      <form class="account-form">
        <label for="account-email">${text('E-Mail-Adresse', 'Email address')}</label>
        <input id="account-email" type="email" name="email" autocomplete="email" required>
        <button type="submit">${text('Login-Link senden', 'Send sign-in link')}</button>
      </form>
      <p class="account-muted">${text('Mehr dazu in der', 'More in the')} <a href="${privacyPage}">${text('Datenschutzerklärung', 'privacy policy')}</a>.</p>
${languagePicker()}
      <p class="account-status" role="status"></p>
      <button type="button" class="account-close" data-action="close" aria-label="${text('Schließen', 'Close')}">×</button>`
    // Die E-Mail-Adresse setze ich als Text ein, nicht als HTML. So kann sie nichts in die Seite schmuggeln.
    if (session) dialog.querySelector('strong').textContent = session.email
    dialog.querySelector('.account-status').textContent = status
  }

  const say = message => { status = message; dialog.querySelector('.account-status').textContent = message }

  dialog.addEventListener('click', async event => {
    if (event.target === dialog) { dialog.close(); return }
    const action = event.target.closest('[data-action]')?.dataset.action
    if (!action) return
    try {
      if (action === 'close') dialog.close()
      if (action === 'sync') { say(text('Gleiche ab …', 'Syncing …')); await sync(); status = text('Abgeglichen.', 'Synced.'); render() }
      if (action === 'logout') { await logout(); status = text('Abgemeldet. Dein Fortschritt bleibt in diesem Browser.', 'Signed out. Your progress stays in this browser.'); render() }
      if (action === 'delete') {
        if (!confirm(text('Konto und alle gespeicherten Spielstände in der Datenbank endgültig löschen? Der Fortschritt in diesem Browser bleibt.', 'Permanently delete your account and all progress stored in the database? The progress in this browser stays.'))) return
        await deleteAccount()
        status = text('Dein Konto ist gelöscht.', 'Your account has been deleted.')
        render()
      }
    } catch (error) {
      say(text(`Das hat nicht geklappt: ${error.message}`, `That didn’t work: ${error.message}`))
    }
  })
  dialog.addEventListener('submit', async event => {
    event.preventDefault()
    const email = new FormData(event.target).get('email').trim()
    say(text('Sende …', 'Sending …'))
    try {
      await sendLoginLink(email)
      say(text('Schau in dein Postfach und klicke auf den Link.', 'Check your inbox and click the link.'))
    } catch (error) {
      say(text(`Das hat nicht geklappt: ${error.message}`, `That didn’t work: ${error.message}`))
    }
  })
  document.addEventListener('game-language-change', () => { if (dialog.open) render(); else labelButtons() })
  render()

  // Direkt nach der Anmeldung zeige ich das Fenster, damit man sieht, dass es geklappt hat.
  if (hash.has('access_token') || loginError) { render(); dialog.showModal() }
  sync().catch(() => {})
})()
