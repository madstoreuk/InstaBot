"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ADMIN_EMAIL } from "@/lib/admin-identity";

export default function SetupPage() {
  const router = useRouter();
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setError("Початковий обліковий запис можна створити лише для призначеної адреси адміністратора.");
      return;
    }
    if (password.length < 8) {
      setError("Пароль має містити щонайменше 8 символів.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Паролі не збігаються.");
      return;
    }
    setBusy(true);
    try {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: ADMIN_EMAIL,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      if (signUpError) throw signUpError;
      if (data.session) {
        router.replace("/");
        router.refresh();
      } else {
        setMessage("Запит на створення облікового запису прийнято. Перевір пошту та підтверди адресу, якщо Supabase попросить це зробити, а потім увійди.");
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Не вдалося створити обліковий запис.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"var(--fayniy-page)"}}>
      <section style={{width:"100%",maxWidth:440,background:"var(--fayniy-surface)",padding:28,borderRadius:22,border:"1px solid var(--fayniy-input-border)",boxShadow:"0 12px 40px rgba(80,60,40,.10)"}}>
        <div style={{background:"var(--fayniy-pink)",border:"1px solid var(--fayniy-pink-border)",borderRadius:16,padding:"15px 18px",marginBottom:26,textAlign:"center",boxShadow:"0 5px 14px rgba(121,79,91,.10)"}}><strong style={{fontSize:21,color:"var(--fayniy-text)",fontFamily:"Georgia,serif"}}>Fayniy Admin</strong></div>
        <h1 style={{fontSize:25,margin:"0 0 8px",color:"var(--fayniy-text)"}}>Початкове налаштування</h1>
        <p style={{fontSize:14,color:"var(--fayniy-muted)",margin:"0 0 22px"}}>Створення першого облікового запису адміністратора Fayniy Admin.</p>
        <form onSubmit={submit} style={{display:"grid",gap:14}}>
          <label style={{display:"grid",gap:6,fontSize:13,fontWeight:600,color:"var(--fayniy-text)"}}>Електронна пошта
            <input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} style={fieldStyle}/>
          </label>
          <label style={{display:"grid",gap:6,fontSize:13,fontWeight:600,color:"var(--fayniy-text)"}}>Створи пароль
            <input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} style={fieldStyle}/>
          </label>
          <label style={{display:"grid",gap:6,fontSize:13,fontWeight:600,color:"var(--fayniy-text)"}}>Повтори пароль
            <input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} style={fieldStyle}/>
          </label>
          {error && <p role="alert" style={{fontSize:13,color:"#b42318",margin:0}}>{error}</p>}
          {message && <p role="status" style={{fontSize:13,color:"#176b45",margin:0}}>{message}</p>}
          <button disabled={busy} type="submit" style={{border:0,borderRadius:12,padding:14,background:"var(--fayniy-accent)",color:"#fff",fontWeight:700,fontSize:15,opacity:busy?0.6:1}}>{busy?"Створюємо…":"Створити обліковий запис"}</button>
        </form>
        <p style={{marginTop:18,fontSize:13,color:"var(--fayniy-muted)"}}><Link href="/login" style={{color:"var(--fayniy-accent)",fontWeight:600}}>Повернутися до входу</Link></p>
      </section>
    </main>
  );
}

const fieldStyle = {width:"100%",padding:"13px 14px",border:"1px solid var(--fayniy-input-border)",borderRadius:14,fontSize:16,outlineColor:"var(--fayniy-accent)",background:"var(--fayniy-surface)",color:"var(--fayniy-text)",boxSizing:"border-box" as const};
