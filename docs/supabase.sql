-- Datenbank für die mori-Konten.
-- Ich führe diese Datei einmal im SQL Editor von Supabase aus (Projekt → SQL Editor → New query → einfügen → Run).
-- Die Anmeldung selbst verwaltet Supabase in der Tabelle auth.users. Hier lege ich nur meine eigene Tabelle an.

-- Eine Zeile ist ein Eintrag aus dem localStorage: z. B. key = 'denkpause-sudoku-v1', value = der Sudoku-Spielstand als Text.
-- Jede Person hat jeden Schlüssel höchstens einmal, deshalb besteht der Primärschlüssel aus beiden Spalten.
create table if not exists public.saves (
  -- auth.uid() ist die Nummer der angemeldeten Person. Der Browser muss sie nicht mitschicken.
  -- on delete cascade: Wird das Konto gelöscht, verschwinden auch alle Spielstände.
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null check (char_length(key) <= 200),
  -- 200 000 Zeichen reichen für jeden Spielstand und verhindern, dass jemand die Datenbank vollschreibt.
  value text not null check (char_length(value) <= 200000),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- ROW LEVEL SECURITY · Das ist der wichtigste Teil.
-- Der Schlüssel, den der Browser benutzt, ist öffentlich. Ohne diese Regeln könnte jede Person alle Zeilen lesen.
-- Mit eingeschalteter RLS ist zuerst alles verboten. Die Regeln darunter erlauben nur die eigenen Zeilen.
alter table public.saves enable row level security;

drop policy if exists "eigene Spielstände lesen" on public.saves;
create policy "eigene Spielstände lesen" on public.saves
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "eigene Spielstände anlegen" on public.saves;
create policy "eigene Spielstände anlegen" on public.saves
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "eigene Spielstände ändern" on public.saves;
create policy "eigene Spielstände ändern" on public.saves
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "eigene Spielstände löschen" on public.saves;
create policy "eigene Spielstände löschen" on public.saves
  for delete to authenticated using ((select auth.uid()) = user_id);

-- KONTO LÖSCHEN · Der Browser darf auth.users nicht direkt ändern.
-- Diese Funktion läuft mit den Rechten ihrer Besitzerin (security definer) und löscht genau ein Konto: das der aufrufenden Person.
-- Durch on delete cascade verschwinden dabei auch ihre Spielstände.
create or replace function public.delete_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;

-- Nur angemeldete Personen dürfen die Funktion aufrufen.
revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
