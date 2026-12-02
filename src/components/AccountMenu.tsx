import { useEffect, useState } from "react";
import { Bell, CheckCircle2, ChevronDown, CircleUserRound, LogOut, Save, ShieldCheck, UserRound, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentProfile, Profile } from "@/lib/auth";

type Notice = { id: string; title: string; detail: string; href?: string };

export default function AccountMenu({ dark = false }: { dark?: boolean }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [open, setOpen] = useState<"profile" | "notifications" | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (active) { setProfile(null); setNotices([]); }
        return;
      }
      const { profile: current } = await getCurrentProfile();
      if (!active) return;
      const account: Profile = current ?? { id: user.id, full_name: String(user.user_metadata?.full_name ?? ""), email: user.email ?? null, account_type: user.user_metadata?.account_type === "plumber" ? "plumber" : "customer", is_admin: false };
      setProfile(account);
      setName(account.full_name ?? "");
      const items: Notice[] = [];
      if (account.is_admin) {
        const [{ count: pending }, { count: feedback }] = await Promise.all([
          supabase.from("plumber_profiles").select("id", { count: "exact", head: true }).eq("verification_status", "pending"),
          supabase.from("feedback").select("id", { count: "exact", head: true }).eq("status", "new"),
        ]);
        if (pending) items.push({ id: "pending-plumbers", title: "Plumber applications need review", detail: `${pending} application${pending === 1 ? "" : "s"} awaiting review.`, href: "/admin" });
        if (feedback) items.push({ id: "new-feedback", title: "New customer feedback", detail: `${feedback} message${feedback === 1 ? "" : "s"} in the inbox.`, href: "/admin" });
      } else if (account.account_type === "plumber") {
        const { data } = await supabase.from("plumber_profiles").select("verification_status, reviewed_at").eq("id", account.id).maybeSingle();
        if (data?.verification_status === "approved") items.push({ id: "approved", title: "Your plumber profile is verified", detail: "Your profile is now visible in the directory.", href: "/directory" });
        else if (data?.verification_status === "rejected") items.push({ id: "reviewed", title: "Your application has been reviewed", detail: "Visit your application to review and update your details.", href: "/plumber/apply" });
        else if (data?.verification_status === "pending") items.push({ id: "pending", title: "Application under review", detail: "We’ll let you know when your application is reviewed.", href: "/plumber/apply" });
      }
      if (active) setNotices(items);
    };
    void load();
    return () => { active = false; };
  }, []);

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    if (!profile) return;
    setSaving(true); setError("");
    const fullName = name.trim();
    if (!fullName) { setError("Please enter your name."); setSaving(false); return; }
    const { error: updateError } = await supabase.from("profiles").upsert({ id: profile.id, full_name: fullName, email: profile.email, account_type: profile.account_type, is_admin: profile.is_admin });
    if (updateError) setError(updateError.message);
    else { setProfile({ ...profile, full_name: fullName }); setEditing(false); }
    setSaving(false);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setProfile(null); setOpen(null); navigate("/");
  }

  if (!profile) return <div className="account-actions"><Link className={`account-auth-link${dark ? " dark" : ""}`} to="/auth/sign-in">Sign in</Link><Link className="account-signup-link" to="/auth/signup">Sign up</Link></div>;

  return <div className={`account-menu${dark ? " dark" : ""}`}>
    <button className="account-icon-button notification-trigger" aria-label="Notifications" aria-expanded={open === "notifications"} onClick={() => setOpen(open === "notifications" ? null : "notifications")}><Bell size={18}/>{notices.length > 0 && <span className="notification-count">{notices.length}</span>}</button>
    <button className="account-profile-trigger" aria-label="Profile menu" aria-expanded={open === "profile"} onClick={() => setOpen(open === "profile" ? null : "profile")}><span className="account-avatar"><UserRound size={17}/></span><span className="account-trigger-name">{profile.full_name || "My account"}</span><ChevronDown size={14}/></button>
    {open === "notifications" && <section className="account-popover notification-popover"><header><strong>Notifications</strong><button aria-label="Close notifications" onClick={() => setOpen(null)}><X size={15}/></button></header>{notices.length ? notices.map(item => <Link key={item.id} to={item.href ?? "/"} onClick={() => setOpen(null)} className="account-notice"><span><CheckCircle2 size={16}/></span><div><strong>{item.title}</strong><small>{item.detail}</small></div></Link>) : <div className="account-empty"><Bell size={19}/><strong>You’re all caught up</strong><small>New account activity will appear here.</small></div>}</section>}
    {open === "profile" && <section className="account-popover profile-popover"><header><span className="account-avatar"><CircleUserRound size={18}/></span><div><strong>{profile.full_name || "My account"}</strong><small>{profile.email}</small></div><button aria-label="Close profile menu" onClick={() => setOpen(null)}><X size={15}/></button></header><div className="profile-account-type"><ShieldCheck size={15}/>{profile.is_admin ? "Administrator" : profile.account_type === "plumber" ? "Plumber account" : "Customer account"}</div>{editing ? <form className="profile-edit-form" onSubmit={saveProfile}><label htmlFor="profile-name">Full name</label><input id="profile-name" value={name} onChange={event => setName(event.target.value)} autoComplete="name"/>{error && <p role="alert">{error}</p>}<div><button type="button" onClick={() => { setEditing(false); setName(profile.full_name ?? ""); setError(""); }}>Cancel</button><button type="submit" disabled={saving}><Save size={14}/>{saving ? "Saving…" : "Save changes"}</button></div></form> : <><button className="profile-menu-action" onClick={() => setEditing(true)}>Edit profile details</button>{profile.is_admin && <Link className="profile-menu-action" to="/admin" onClick={() => setOpen(null)}>Admin dashboard</Link>}{profile.account_type === "plumber" && <Link className="profile-menu-action" to="/plumber/apply" onClick={() => setOpen(null)}>My plumber application</Link>}</>}<button className="profile-signout" onClick={signOut}><LogOut size={15}/> Sign out</button></section>}
  </div>;
}
