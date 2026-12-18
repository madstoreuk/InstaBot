create policy admin_profiles_select_self
on public.admin_profiles
for select
to authenticated
using (user_id = auth.uid());
