# Supabase profile picture setup

The updated dashboard uses the existing `public.profiles` table and a Supabase Storage bucket named `avatars`.

## 1. Create the storage bucket

1. Open your Supabase project.
2. Go to **Storage**.
3. Select **New bucket**.
4. Name it exactly `avatars`.
5. Turn **Public bucket** ON.
6. Set the file size limit to 2 MB if the option is available.
7. Create the bucket.

A public bucket allows the app to display profile pictures using their public URLs. Uploading, replacing and deleting files is still restricted by the policies below.

## 2. Add Storage policies

Open **SQL Editor** in Supabase and run:

```sql
create policy "Avatar images are publicly viewable"
on storage.objects
for select
to public
using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
on storage.objects
for insert
to authenticated
with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users can update their own avatar"
on storage.objects
for update
to authenticated
using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users can delete their own avatar"
on storage.objects
for delete
to authenticated
using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
);
```

If you already created any of these policies, do not run a duplicate policy with the same name. Check **Storage → Policies** first.

## 3. Profile table

The dashboard expects the existing `public.profiles` table to contain:
- `id` (UUID, same as the authenticated user's ID)
- `username` (text, unique)
- `full_name` (text)
- `avatar_url` (text)

It expects the existing profile-creation trigger to create a row when a user registers. The dashboard updates that row; it does not create or delete profile records.
