-- =====================================================================
-- ZOO DI CLASSE — struttura del database (Supabase / PostgreSQL)
--
-- COME SI USA
--   Supabase → menu a sinistra "SQL Editor" → "New query" →
--   incolla TUTTO questo file → premi "Run".
--   Si può rieseguire senza problemi: non cancella i dati.
--
-- COSA FA
--   1) crea le tabelle: classi, persone con accesso, inviti, dati personali
--   2) attiva la sicurezza a livello di riga (RLS): ognuno vede solo ciò
--      a cui ha diritto
--   3) crea le funzioni che il sito usa per creare, salvare e condividere
-- =====================================================================

-- ---------- TABELLE ----------
create table if not exists public.classes (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null references auth.users(id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,   -- alunni, quiz, kit, eventi, annunci...
  rev         integer not null default 1,           -- numero di versione (evita sovrascritture)
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.class_members (
  class_id    uuid not null references public.classes(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  email       text not null,
  role        text not null check (role in ('owner','editor','viewer')),
  created_at  timestamptz not null default now(),
  primary key (class_id, user_id)
);

create table if not exists public.class_invites (
  class_id    uuid not null references public.classes(id) on delete cascade,
  email       text not null check (email = lower(email)),
  role        text not null check (role in ('editor','viewer')),
  invited_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  primary key (class_id, email)
);

create table if not exists public.user_data (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  data        jsonb not null default '{}'::jsonb,    -- kit condivisi, suoni...
  updated_at  timestamptz not null default now()
);

-- ---------- SICUREZZA A LIVELLO DI RIGA ----------
alter table public.classes       enable row level security;
alter table public.class_members enable row level security;
alter table public.class_invites enable row level security;
alter table public.user_data     enable row level security;

-- ---------- FUNZIONE DI SUPPORTO: ruolo dell'utente in una classe ----------
create or replace function public.my_role(cid uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.class_members
  where class_id = cid and user_id = auth.uid()
  limit 1;
$$;
revoke all on function public.my_role(uuid) from public, anon;
grant execute on function public.my_role(uuid) to authenticated;

-- ---------- REGOLE (POLICY) ----------
-- classi: si leggono se si è membri; si creano/salvano SOLO con le funzioni sotto;
-- le elimina solo la proprietaria
drop policy if exists classes_select on public.classes;
create policy classes_select on public.classes
  for select to authenticated
  using (public.my_role(id) is not null);

drop policy if exists classes_delete on public.classes;
create policy classes_delete on public.classes
  for delete to authenticated
  using (public.my_role(id) = 'owner');

-- membri: li vedono tutti i membri della classe; solo la proprietaria cambia i ruoli;
-- ognuno può uscire (tranne la proprietaria); la proprietaria può rimuovere gli altri
drop policy if exists members_select on public.class_members;
create policy members_select on public.class_members
  for select to authenticated
  using (public.my_role(class_id) is not null);

drop policy if exists members_update on public.class_members;
create policy members_update on public.class_members
  for update to authenticated
  using (public.my_role(class_id) = 'owner' and role <> 'owner')
  with check (public.my_role(class_id) = 'owner' and role in ('editor','viewer'));

drop policy if exists members_delete on public.class_members;
create policy members_delete on public.class_members
  for delete to authenticated
  using (
    role <> 'owner'
    and (user_id = auth.uid() or public.my_role(class_id) = 'owner')
  );

-- inviti: li gestisce la proprietaria; l'invitato vede il proprio
drop policy if exists invites_select on public.class_invites;
create policy invites_select on public.class_invites
  for select to authenticated
  using (
    public.my_role(class_id) = 'owner'
    or email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

drop policy if exists invites_insert on public.class_invites;
create policy invites_insert on public.class_invites
  for insert to authenticated
  with check (public.my_role(class_id) = 'owner' and role in ('editor','viewer'));

drop policy if exists invites_update on public.class_invites;
create policy invites_update on public.class_invites
  for update to authenticated
  using (public.my_role(class_id) = 'owner')
  with check (public.my_role(class_id) = 'owner' and role in ('editor','viewer'));

drop policy if exists invites_delete on public.class_invites;
create policy invites_delete on public.class_invites
  for delete to authenticated
  using (public.my_role(class_id) = 'owner');

-- dati personali: solo i propri
drop policy if exists user_data_select on public.user_data;
create policy user_data_select on public.user_data
  for select to authenticated using (user_id = auth.uid());

drop policy if exists user_data_insert on public.user_data;
create policy user_data_insert on public.user_data
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists user_data_update on public.user_data;
create policy user_data_update on public.user_data
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- FUNZIONI USATE DAL SITO ----------
-- Crea una classe e rende la persona che la crea "proprietaria"
create or replace function public.create_class(new_name text, new_data jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid  uuid := auth.uid();
  mail text := lower(coalesce(auth.jwt() ->> 'email', ''));
  cid  uuid;
begin
  if uid is null then
    raise exception 'non autenticato';
  end if;
  insert into public.classes(owner, name, data)
    values (uid, left(coalesce(new_name, 'Classe'), 80), coalesce(new_data, '{}'::jsonb))
    returning id into cid;
  insert into public.class_members(class_id, user_id, email, role)
    values (cid, uid, mail, 'owner');
  return jsonb_build_object('id', cid, 'rev', 1);
end;
$$;

-- Salva una classe SOLO se la versione è quella che il sito conosce.
-- Restituisce la nuova versione, oppure -1 se qualcun altro ha salvato nel frattempo.
create or replace function public.save_class(cid uuid, expected integer, new_name text, new_data jsonb)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  r     integer;
  role_ text;
begin
  select role into role_ from public.class_members
    where class_id = cid and user_id = auth.uid();
  if role_ is null or role_ not in ('owner','editor') then
    raise exception 'non hai il permesso di modificare questa classe';
  end if;
  update public.classes
     set name = left(coalesce(new_name, name), 80),
         data = coalesce(new_data, data),
         rev = rev + 1,
         updated_at = now()
   where id = cid and rev = expected
   returning rev into r;
  if r is null then
    return -1;
  end if;
  return r;
end;
$$;

-- Trasforma gli inviti ricevuti (per email) in accessi alle classi
create or replace function public.accept_invites()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid  uuid := auth.uid();
  mail text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if uid is null or mail = '' then
    return;
  end if;
  insert into public.class_members(class_id, user_id, email, role)
    select class_id, uid, mail, role
      from public.class_invites
     where email = mail
    on conflict (class_id, user_id) do nothing;
  delete from public.class_invites where email = mail;
end;
$$;

revoke all on function public.create_class(text, jsonb)            from public, anon;
revoke all on function public.save_class(uuid, integer, text, jsonb) from public, anon;
revoke all on function public.accept_invites()                      from public, anon;
grant execute on function public.create_class(text, jsonb)            to authenticated;
grant execute on function public.save_class(uuid, integer, text, jsonb) to authenticated;
grant execute on function public.accept_invites()                      to authenticated;
