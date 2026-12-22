import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function requireAdminUser() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: values => values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
    },
  });

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
  return !profileError && profile ? user : null;
}


export function isSuperAdminUser(userId: string) {
  const allowed = (process.env.SUPER_ADMIN_USER_IDS || "").split(",").map(value => value.trim()).filter(Boolean);
  return allowed.includes(userId);
}
