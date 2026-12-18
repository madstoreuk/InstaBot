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
    <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#f5f6f8"}}>
      <section style={{width:"100%",maxWidth:420,background:"#fff",padding:28,borderRadius:20,boxShadow:"0 12px 40px rgba(20,30,50,.08)"}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:28}}><span style={{width:42,height:42,borderRadius:13,display:"grid",placeItems:"center",background:"#202b45",color:"#fff",fontSize:24,fontWeight:700}}>i</span><div><strong style={{fontSize:21,color:"#202b45"}}>Fayniy Admin</strong><div style={{fontSize:13,color:"#7b8494"}}>Панель магазину</div></div></div>
        <h1 style={{fontSize:25,margin:"0 0 8px",color:"#202b45"}}>Вхід адміністратора</h1>
        <p style={{fontSize:14,color:"#737d8e",margin:"0 0 24px"}}>Увійдіть за своєю електронною поштою та паролем.</p>
        {setupMissing && <p role="alert" style={{padding:12,borderRadius:10,background:"#fff4df",color:"#805300",fontSize:13}}>Потрібно налаштувати адресу Supabase та публічний ключ у змінних середовища Vercel.</p>}
        <form onSubmit={submit} style={{display:"grid",gap:14}}>
          <label style={{display:"grid",gap:6,fontSize:13,fontWeight:600,color:"#344054"}}>Електронна пошта<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} style={fieldStyle} /></label>
          <label style={{display:"grid",gap:6,fontSize:13,fontWeight:600,color:"#344054"}}>Пароль<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} style={fieldStyle} /></label>
          {error && <p role="alert" style={{fontSize:13,color:"#b42318",margin:0}}>{error}</p>}
          <button disabled={busy || setupMissing} type="submit" style={{border:0,borderRadius:12,padding:14,background:"#263653",color:"#fff",fontWeight:700,fontSize:15,opacity:busy || setupMissing ? 0.6 : 1}}>{busy?"Входимо…":"Увійти"}</button>
        </form>
        <p style={{marginTop:18,fontSize:13,color:"#737d8e"}}>Перший вхід? <Link href="/setup" style={{color:"#263653",fontWeight:600}}>Створити обліковий запис адміністратора</Link></p>
      </section>
    </main>
  );
}

const fieldStyle: CSSProperties = {width:"100%",padding:"13px 14px",border:"1px solid #d7dce5",borderRadius:10,fontSize:16,outlineColor:"#52678d",boxSizing:"border-box"};
