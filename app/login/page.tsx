"use client";

import { type CSSProperties, type FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [setupMissing, setSetupMissing] = useState(false);
  useEffect(() => { setSetupMissing(new URLSearchParams(window.location.search).get("setup") === "missing"); }, []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) throw signInError;
      router.replace("/");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Не вдалося увійти. Перевірте дані.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"var(--fayniy-page)"}}>
      <section style={{width:"100%",maxWidth:420,background:"var(--fayniy-surface)",padding:28,borderRadius:22,border:"1px solid var(--fayniy-input-border)",boxShadow:"0 12px 40px rgba(80,60,40,.10)"}}>
        <div style={{background:"var(--fayniy-pink)",border:"1px solid var(--fayniy-pink-border)",borderRadius:16,padding:"15px 18px",marginBottom:26,textAlign:"center",boxShadow:"0 5px 14px rgba(121,79,91,.10)"}}><strong style={{fontSize:21,color:"var(--fayniy-text)",fontFamily:"Georgia,serif"}}>Fayniy Admin</strong></div>
        <h1 style={{fontSize:25,margin:"0 0 8px",color:"var(--fayniy-text)"}}>Вхід адміністратора</h1>
        <p style={{fontSize:14,color:"var(--fayniy-muted)",margin:"0 0 24px"}}>Увійдіть за своєю електронною поштою та паролем.</p>
        {setupMissing && <p role="alert" style={{padding:12,borderRadius:10,background:"#fff4df",color:"#805300",fontSize:13}}>Потрібно налаштувати адресу Supabase та публічний ключ у змінних середовища Vercel.</p>}
        <form onSubmit={submit} style={{display:"grid",gap:14}}>
          <label style={{display:"grid",gap:6,fontSize:13,fontWeight:600,color:"var(--fayniy-text)"}}>Електронна пошта<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} style={fieldStyle} /></label>
          <label style={{display:"grid",gap:6,fontSize:13,fontWeight:600,color:"var(--fayniy-text)"}}>Пароль<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} style={fieldStyle} /></label>
          {error && <p role="alert" style={{fontSize:13,color:"#b42318",margin:0}}>{error}</p>}
          <button disabled={busy || setupMissing} type="submit" style={{border:0,borderRadius:12,padding:14,background:"var(--fayniy-accent)",color:"#fff",fontWeight:700,fontSize:15,opacity:busy || setupMissing ? 0.6 : 1}}>{busy?"Входимо…":"Увійти"}</button>
        </form>
        <p style={{marginTop:18,fontSize:13,color:"var(--fayniy-muted)"}}>Перший вхід? <Link href="/setup" style={{color:"var(--fayniy-accent)",fontWeight:600}}>Створити обліковий запис адміністратора</Link></p>
      </section>
    </main>
  );
}

const fieldStyle: CSSProperties = {width:"100%",padding:"13px 14px",border:"1px solid var(--fayniy-input-border)",borderRadius:14,fontSize:16,outlineColor:"var(--fayniy-accent)",background:"var(--fayniy-surface)",color:"var(--fayniy-text)",boxSizing:"border-box"};
