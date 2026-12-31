-- Tour It security lockdown (Dec 31, 2026)
-- Ship together with the code changes on branch security-lockdown:
-- deploy the code first, then run this. Running this alone breaks
-- community scorecard edits and course contributions until the code is live.

begin;

-- 1. Nobody can make themselves an admin (or verified, or pad their stats).
--    Signed-in users can still edit the rest of their own profile.
--    ALREADY APPLIED to production on Dec 31, 2026 (migrations
--    lock_user_privileged_columns + _invoker); kept here so a fresh
--    database matches. Safe to re-run.
create or replace function public.protect_user_privileged_columns()
returns trigger
language plpgsql
security invoker  -- must run as the caller so current_user is the API role
set search_path = public
as $$
begin
  -- Server code (service key) and direct database connections are trusted.
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new."isAdmin" := false;
    new."isVerified" := false;
    new."reputationScore" := 0;
    new."uploadCount" := 0;
    return new;
  end if;

  if public.is_admin() then
    return new;
  end if;

  if new."isAdmin" is distinct from old."isAdmin"
     or new."isVerified" is distinct from old."isVerified"
     or new."reputationScore" is distinct from old."reputationScore"
     or new."uploadCount" is distinct from old."uploadCount" then
    raise exception 'Not allowed to change admin, verified or score fields'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_user_privileged_columns on public."User";
create trigger protect_user_privileged_columns
  before insert or update on public."User"
  for each row execute function public.protect_user_privileged_columns();

revoke execute on function public.protect_user_privileged_columns() from public, anon, authenticated;

-- 2. Courses, holes and tee boxes: only admins and course managers can write
--    from the browser. Community edits go through /api/courses/[id]/contribute
--    and /api/courses/[id]/scorecard, which validate and use the server key.
drop policy if exists "Course_auth_update" on public."Course";
create policy "Course_manager_update" on public."Course"
  for update to authenticated
  using (public.is_course_manager(id))
  with check (public.is_course_manager(id));

drop policy if exists "Hole_auth_update" on public."Hole";
drop policy if exists "Hole_auth_delete" on public."Hole";
drop policy if exists "Hole_auth_insert" on public."Hole";
-- Signed-in users may still add a missing hole (moving a clip to a new hole
-- on the profile page). One row per hole number per course already enforced.
create policy "Hole_auth_insert" on public."Hole"
  for insert to authenticated
  with check ("holeNumber" between 1 and 36 and "uploadCount" = 0);
create policy "Hole_manager_update" on public."Hole"
  for update to authenticated
  using (public.is_course_manager("courseId"))
  with check (public.is_course_manager("courseId"));
create policy "Hole_manager_delete" on public."Hole"
  for delete to authenticated
  using (public.is_course_manager("courseId"));

drop policy if exists "TeeBox_auth_insert" on public."TeeBox";
drop policy if exists "TeeBox_auth_update" on public."TeeBox";
drop policy if exists "TeeBox_auth_delete" on public."TeeBox";
create policy "TeeBox_manager_insert" on public."TeeBox"
  for insert to authenticated
  with check (public.is_course_manager("courseId"));
create policy "TeeBox_manager_update" on public."TeeBox"
  for update to authenticated
  using (public.is_course_manager("courseId"))
  with check (public.is_course_manager("courseId"));
create policy "TeeBox_manager_delete" on public."TeeBox"
  for delete to authenticated
  using (public.is_course_manager("courseId"));

-- 3. Photo storage: uploads only into the photos bucket, people can only
--    overwrite files they uploaded (admins can overwrite any), and only
--    images up to 20 MB. The videos bucket gets no browser uploads (clips
--    go to Cloudflare Stream now).
drop policy if exists "allow uploads xtc6r2_0" on storage.objects;
drop policy if exists "allow all authenticated uploads to photos" on storage.objects;
drop policy if exists "Give users access to own folder xtc6r2_0" on storage.objects;
drop policy if exists "allow users to update own files in photos" on storage.objects;

create policy "photos_insert_signed_in" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'tour-it-photos');

create policy "photos_update_own" on storage.objects
  for update to authenticated
  using (bucket_id = 'tour-it-photos' and (owner_id = (select auth.uid()::text) or public.is_admin()))
  with check (bucket_id = 'tour-it-photos' and (owner_id = (select auth.uid()::text) or public.is_admin()));

update storage.buckets
   set file_size_limit = 20 * 1024 * 1024,
       allowed_mime_types = array['image/*']
 where id = 'tour-it-photos';

commit;
