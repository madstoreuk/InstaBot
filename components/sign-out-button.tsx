"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function signOut() {
    setBusy(true);
    const { error } = await createClient().auth.signOut();
    if (!error) { router.replace("/login"); router.refresh(); }
    else setBusy(false);
  }
  return <button type="button" onClick={signOut} disabled={busy} aria-label="Вийти" title="Вийти" style={{marginLeft:10,border:"1px solid #d7dce5",background:"#fff",borderRadius:9,padding:"7px 10px",fontSize:12,color:"#344054"}}>{busy?"…":"Вийти"}</button>;
}
