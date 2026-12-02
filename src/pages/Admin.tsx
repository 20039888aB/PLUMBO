import { useEffect, useState } from "react";
import { Check, Clock3, MessageSquare, ShieldCheck, UserPlus, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentProfile, Profile } from "@/lib/auth";
import AccountMenu from "@/components/AccountMenu";

type Plumber = { id: string; phone: string; city: string; service_area: string; specialties: string[]; years_experience: number; bio: string; verification_status: string; created_at: string };
type Feedback = { id: string; category: string; rating: number | null; message: string; status: string; created_at: string };

export default function Admin() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [plumbers, setPlumbers] = useState<Plumber[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [admins, setAdmins] = useState<Profile[]>([]);
  const [tab, setTab] = useState<"plumbers" | "feedback" | "admins">("plumbers");
  const [adminEmail, setAdminEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const current = await getCurrentProfile();
    if (!current.user || !current.profile?.is_admin) return navigate("/auth/sign-in", { state: { from: "/admin" } });
    setProfile(current.profile);
    const [{ data: plumberData, error: plumberError }, { data: feedbackData }, { data: adminData }] = await Promise.all([
      supabase.from("plumber_profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("feedback").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, full_name, email, account_type, is_admin").eq("is_admin", true).order("created_at"),
    ]);
    if (plumberError) setError(plumberError.message);
    setPlumbers(plumberData ?? []);
    setFeedback(feedbackData ?? []);
    setAdmins((adminData ?? []) as Profile[]);
  }
  useEffect(() => { void load(); }, []);
  async function setStatus(id: string, status: "approved" | "rejected") { await supabase.from("plumber_profiles").update({ verification_status: status, reviewed_at: new Date().toISOString() }).eq("id", id); void load(); }
  async function setFeedbackStatus(id: string, status: string) { await supabase.from("feedback").update({ status }).eq("id", id); void load(); }
  async function promoteAdmin() {
    setNotice(""); setError(""); const email = adminEmail.trim().toLowerCase(); if (!email) return;
    const { data, error: findError } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
    if (findError || !data) { setError("That person must create a Plumbo account first."); return; }
    const { error: updateError } = await supabase.from("profiles").update({ is_admin: true }).eq("id", data.id);
    if (updateError) setError(updateError.message); else { setAdminEmail(""); setNotice("Admin access granted."); void load(); }
  }
  async function removeAdmin(id: string) { if (id === profile?.id) return setError("You cannot remove your own admin access."); await supabase.from("profiles").update({ is_admin: false }).eq("id", id); void load(); }

  return <main className="admin-shell">
    <header className="admin-header"><div className="brand"><span className="brand-mark"><ShieldCheck size={22}/></span><span>plum<span>bo</span><small>ADMIN CONSOLE</small></span></div><AccountMenu dark/></header>
    <section className="admin-wrap">
      <div className="admin-title"><div><div className="eyebrow">OPERATIONS CENTER</div><h1>Keep Plumbo moving.</h1><p>Review plumbers, manage your admin team, and keep a clear line on customer feedback.</p></div><div className="admin-stats"><div><strong>{plumbers.filter(item => item.verification_status === "pending").length}</strong><small>Awaiting review</small></div><div><strong>{feedback.filter(item => item.status === "new").length}</strong><small>New feedback</small></div></div></div>
      <div className="admin-tabs"><button className={tab === "plumbers" ? "active" : ""} onClick={() => setTab("plumbers")}><ShieldCheck size={16}/> Plumber applications</button><button className={tab === "feedback" ? "active" : ""} onClick={() => setTab("feedback")}><MessageSquare size={16}/> Feedback inbox</button><button className={tab === "admins" ? "active" : ""} onClick={() => setTab("admins")}><UserPlus size={16}/> Admin team</button></div>
      {error && <p className="auth-error">{error}</p>}{notice && <p className="auth-notice">{notice}</p>}
      {tab === "plumbers" ? <div className="admin-list">{plumbers.length === 0 ? <div className="empty-admin">No plumber applications yet.</div> : plumbers.map(item => <article className="admin-card" key={item.id}><div className="admin-card-top"><div><span className={`status-pill ${item.verification_status}`}>{item.verification_status === "pending" ? <Clock3 size={13}/> : item.verification_status === "approved" ? <Check size={13}/> : <X size={13}/>} {item.verification_status}</span><h2>{item.city} · {item.service_area}</h2><p>{item.phone} · {item.years_experience} years experience</p></div><div className="admin-actions">{item.verification_status !== "approved" && <button className="approve" onClick={() => setStatus(item.id, "approved")}><Check size={15}/> Approve</button>}{item.verification_status !== "rejected" && <button className="reject" onClick={() => setStatus(item.id, "rejected")}><X size={15}/> Reject</button>}</div></div><p className="admin-bio">{item.bio}</p><div className="specialty-list">{item.specialties.map(specialty => <span key={specialty}>{specialty}</span>)}</div></article>)}</div> : tab === "feedback" ? <div className="admin-list">{feedback.length === 0 ? <div className="empty-admin">No feedback yet.</div> : feedback.map(item => <article className="admin-card feedback-card" key={item.id}><div className="admin-card-top"><div><span className={`status-pill ${item.status}`}>{item.status}</span><h2>{item.category}{item.rating ? ` · ${item.rating}/5` : ""}</h2><p>{new Date(item.created_at).toLocaleString()}</p></div><select value={item.status} onChange={e => setFeedbackStatus(item.id, e.target.value)}><option>new</option><option>in_review</option><option>resolved</option></select></div><p className="admin-bio">{item.message}</p></article>)}</div> : <div className="admin-list"><article className="admin-card admin-invite"><h2>Give another team member admin access</h2><p>The person must register a Plumbo account first. You can remove access at any time.</p><div className="admin-invite-row"><input value={adminEmail} onChange={e => setAdminEmail(e.target.value)} type="email" placeholder="team.member@example.com"/><button className="approve" onClick={promoteAdmin}><UserPlus size={15}/> Add admin</button></div></article>{admins.map(item => <article className="admin-card admin-card-top" key={item.id}><div><h2>{item.full_name}</h2><p>{item.email ?? "No email on profile"}</p></div><div className="admin-actions">{item.id !== profile?.id && <button className="reject" onClick={() => removeAdmin(item.id)}><X size={15}/> Remove access</button>}</div></article>)}</div>}
    </section>
  </main>;
}
