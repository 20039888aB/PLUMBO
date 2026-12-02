import { FormEvent, useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Droplets, LocateFixed, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentProfile } from "@/lib/auth";

export default function PlumberApply() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ phone: "", city: "Nairobi", area: "", years: "", specialties: "", bio: "", latitude: "", longitude: "", radius: "10" });
  const [message, setMessage] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { getCurrentProfile().then(({ user, profile }) => { if (!user) navigate("/auth/sign-in", { state: { from: "/plumber/apply" } }); else if (profile?.account_type !== "plumber") navigate("/dashboard"); }); }, [navigate]);

  function detectLocation() {
    setError("");
    if (!navigator.geolocation) { setError("Location is not supported by this browser."); return; }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(position => { setForm(current => ({ ...current, latitude: String(position.coords.latitude), longitude: String(position.coords.longitude) })); setBusy(false); }, () => { setError("Could not access your location. Enter coordinates manually."); setBusy(false); }, { enableHighAccuracy: true, timeout: 15000 });
  }

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const { user } = await getCurrentProfile();
    if (!user) { setBusy(false); return navigate("/auth/sign-in", { state: { from: "/plumber/apply" } }); }
    const latitude = Number(form.latitude); const longitude = Number(form.longitude); const radius = Number(form.radius);
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180 || !Number.isInteger(radius) || radius < 1 || radius > 100) { setError("Enter a valid location and service radius (1–100 km)."); setBusy(false); return; }
    const { error: insertError } = await supabase.from("plumber_profiles").upsert({ id: user.id, phone: form.phone.trim(), city: form.city, service_area: form.area.trim(), years_experience: Number(form.years), specialties: form.specialties.split(",").map(item => item.trim()).filter(Boolean), bio: form.bio.trim(), latitude, longitude, service_radius_km: radius, availability_status: "offline" });
    setBusy(false);
    if (insertError) setError(insertError.message); else setMessage("Your profile has been submitted or updated. New plumbers remain offline until an administrator verifies their application.");
  }

  return <main className="auth-page"><div className="auth-art"><Link to="/" className="brand"><span className="brand-mark"><Droplets size={23}/></span><span>plum<span>bo</span><small>PLUMBER NETWORK</small></span></Link><div><div className="eyebrow"><ShieldCheck size={15}/> BUILT ON ACCOUNTABILITY</div><h1>Good work deserves a good platform.</h1><p>Complete your professional profile and service area. Admins verify every plumber before any customer request can reach you.</p></div><div className="auth-art-foot"><CheckCircle2 size={17}/> Your application is private while under review</div></div><section className="auth-card"><div className="eyebrow">PLUMBER APPLICATION</div><h2>Tell us about your work</h2><p className="auth-intro">Profile verification is required before accepting live jobs.</p><form onSubmit={submit}><label>Phone number<input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+254 7XX XXX XXX" autoComplete="tel"/></label><div className="form-row"><label>City<select value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}><option>Nairobi</option><option>Mombasa</option><option>Kisumu</option><option>Nakuru</option><option>Naivasha</option><option>Eldoret</option><option>Thika</option></select></label><label>Years experience<input required type="number" min="0" max="80" value={form.years} onChange={e => setForm({ ...form, years: e.target.value })} placeholder="5"/></label></div><label>Service area<input required value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} placeholder="Estates, towns or neighborhoods"/></label><div className="form-row"><label>Specialties <span className="optional">Comma separated</span><input required value={form.specialties} onChange={e => setForm({ ...form, specialties: e.target.value })} placeholder="Leaks, drainage, water heaters"/></label><label>Service radius (km)<input required type="number" min="1" max="100" value={form.radius} onChange={e => setForm({ ...form, radius: e.target.value })}/></label></div><label>Professional bio<textarea required rows={4} value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} placeholder="Tell customers about your experience…"/></label><div className="service-location-card apply-location"><div><LocateFixed size={17}/><div><strong>Service base location</strong><small>Required for nearby job matching. Precise coordinates stay private.</small></div></div><button type="button" className="location-use-button" onClick={detectLocation} disabled={busy}><LocateFixed size={15}/>Use current location</button><div className="form-row"><label>Latitude<input required type="number" step="any" value={form.latitude} onChange={e => setForm({ ...form, latitude: e.target.value })} placeholder="-1.2864"/></label><label>Longitude<input required type="number" step="any" value={form.longitude} onChange={e => setForm({ ...form, longitude: e.target.value })} placeholder="36.8172"/></label></div></div>{error && <p className="auth-error" role="alert">{error}</p>}{message && <p className="auth-notice"><CheckCircle2 size={15}/>{message}</p>}<button className="button button-primary auth-submit" disabled={busy}>{busy ? "Saving…" : "Submit profile for review"}<ArrowRight size={16}/></button></form><p className="auth-switch"><Link to="/plumber/dashboard">Open plumber dashboard</Link></p></section></main>;
}
