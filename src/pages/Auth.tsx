import { FormEvent, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Droplets, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { registerProfile } from "@/lib/auth";

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  const isSignup = location.pathname.endsWith("signup");
  const [accountType, setAccountType] = useState<"customer" | "plumber">("customer");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      if (isSignup) {
        const { data, error: signupError } = await supabase.auth.signUp({ email: form.email.trim(), password: form.password, options: { data: { full_name: form.name.trim(), account_type: accountType }, emailRedirectTo: new URL("/auth/sign-in", window.location.origin).href } });
        if (signupError) throw signupError;
        if (data.user && data.session) {
          await registerProfile(data.user.id, form.name.trim(), accountType);
          if (accountType === "plumber") navigate("/plumber/apply"); else navigate("/");
        } else setNotice("Check your email to confirm your account, then sign in to continue.");
      } else {
        const { error: loginError } = await supabase.auth.signInWithPassword({ email: form.email.trim(), password: form.password });
        if (loginError) throw loginError;
        navigate(location.state?.from || "/");
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to complete this request."); } finally { setBusy(false); }
  }

  return <main className="auth-page"><div className="auth-art"><Link to="/" className="brand"><span className="brand-mark"><Droplets size={23}/></span><span>plum<span>bo</span><small>KENYA PLUMBING</small></span></Link><div><div className="eyebrow"><ShieldCheck size={15}/> TRUSTED HELP, WHEN YOU NEED IT</div><h1>{isSignup ? "A safer way to get plumbing sorted." : "Welcome back to better home care."}</h1><p>Plumbo connects Kenyan homes with trusted plumbing professionals and a clear, accountable service request.</p></div><div className="auth-art-foot"><CheckCircle2 size={17}/> Employed, vetted and background-checked plumbers</div></div><section className="auth-card"><Link to="/" className="auth-mobile-brand"><Droplets size={20}/> plum<span>bo</span></Link><div className="eyebrow">{isSignup ? "CREATE YOUR PLUMBO ACCOUNT" : "WELCOME BACK"}</div><h2>{isSignup ? "Get started" : "Sign in"}</h2><p className="auth-intro">{isSignup ? "Choose how you will use Plumbo." : "Access your Plumbo account securely."}</p><form onSubmit={submit}>{isSignup && <><label>Full name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your full name" autoComplete="name"/></label><div className="account-options"><button type="button" className={accountType === "customer" ? "selected" : ""} onClick={() => setAccountType("customer")}>I need a plumber<small>Book safe home service</small></button><button type="button" className={accountType === "plumber" ? "selected" : ""} onClick={() => setAccountType("plumber")}>I am a plumber<small>Apply to join Plumbo</small></button></div></>}<label>Email address<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" autoComplete="email"/></label><label>Password<input required minLength={8} type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" autoComplete={isSignup ? "new-password" : "current-password"}/></label>{error && <p className="auth-error">{error}</p>}{notice && <p className="auth-notice">{notice}</p>}<button className="button button-primary auth-submit" disabled={busy}>{busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}<ArrowRight size={16}/></button></form><p className="auth-switch">{isSignup ? "Already have an account?" : "New to Plumbo?"} <Link to={isSignup ? "/auth/sign-in" : "/auth/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link></p><p className="auth-legal">By continuing, you agree to use Plumbo responsibly and provide accurate service information.</p></section></main>;
}
