// Die Zugangsdaten meines Supabase-Projekts (Project Settings → API).
// Solange beide leer sind, zeigt mori keine Konten an und funktioniert wie bisher nur im Browser.
//
// Der Schlüssel hier ist der öffentliche „anon“- bzw. „publishable“-Schlüssel. Er darf im Quelltext stehen:
// Was jemand damit lesen oder schreiben darf, regeln die Zugriffsregeln in docs/supabase.sql.
// Den „service_role“- bzw. „secret“-Schlüssel trage ich NIE hier ein. Er umgeht alle Regeln.
window.brainlyAccountConfig = {
  url: 'https://rhxlczyrnqvjzgizoymm.supabase.co',
  key: 'sb_publishable_PQcrHcFyiFo7c7HSkUauaw_HE466YRC',
}
