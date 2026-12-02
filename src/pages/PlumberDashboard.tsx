import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Check, Clock3, Droplets, LocateFixed, MapPin, Power, ShieldCheck, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import AccountMenu from "@/components/AccountMenu";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentProfile } from "@/lib/auth";

type PlumberProfile = { id: string; phone: string; city: string; service_area: string; specialties: string[]; years_experience: number; bio: string | null; verification_status: string; latitude: number | null; longitude: number | null; service_radius_km: number; availability_status: "offline" | "online" | "busy"; reviewed_at: string | null };
type Offer = { offer_id: string; booking_id: string; service_type: string; urgency: string; city: string; details: string | null; preferred_date: string; preferred_time: string; estimated_price: number | null; expires_at: string; distance_km: number };
type Job = { id: string; customer_name: string; phone: string; address: string; city: string; service_type: string; details: string | null; status: string; preferred_time: string; urgency: string };
const transitions: Record<string, { next: string; title: string }> = { accepted: { next: "en_route", title: "Start travelling" }, en_route: { next: "arrived", title: "Mark arrived" }, arrived: { next: "service_in_progress", title: "Start service" }, service_in_progress: { next: "awaiting_customer_confirmation", title: "Request completion confirmation" } };

export default function PlumberDashboard() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState("");
  const [profile, setProfile] = useState<PlumberProfile | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [location, setLocation] = useState({ latitude: "", longitude: "" });
  const [radius, setRadius] = useState("10");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [clock, setClock] = useState(Date.now());
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) return;
    const [{ data: ownProfile, error: profileError }, { data: ownJobs, error: jobsError }] = await Promise.all([
      supabase.rpc("get_my_plumber_profile"),
      supabase.from("plumbing_bookings").select("*").eq("assigned_plumber_id", userId).order("created_at", { ascending: false }),
    ]);
    if (profileError) setError(profileError.message);
    const current = ownProfile?.[0] as PlumberProfile | undefined;
    setProfile(current ?? null);
    if (current) {
      setLocation({ latitude: current.latitude == null ? "" : String(current.latitude), longitude: current.longitude == null ? "" : String(current.longitude) });
      setRadius(String(current.service_radius_km));
      if (current.availability_status === "online") {
        const { data: currentOffers, error: offersError } = await supabase.rpc("get_available_plumber_offers");
        if (offersError) setError(offersError.message); else setOffers((currentOffers ?? []) as Offer[]);
      } else setOffers([]);
    }
    if (jobsError) setError(jobsError.message);
    setJobs(((ownJobs ?? []) as Job[]).filter(job => !["completed", "cancelled", "expired"].includes(job.status)));
    setLoading(false);
  }, [userId]);

  useEffect(() => { getCurrentProfile().then(({ user, profile: current }) => { if (!user) navigate("/auth/sign-in", { state: { from: "/plumber/dashboard" } }); else if (current?.account_type !== "plumber") navigate("/dashboard"); else setUserId(user.id); }); }, [navigate]);
  useEffect(() => {
    if (!userId) return;
    void load();
    const channel = supabase.channel(`plumber-work-${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "plumbing_job_offers", filter: `plumber_id=eq.${userId}` }, () => { void load(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "plumbing_bookings", filter: `assigned_plumber_id=eq.${userId}` }, () => { void load(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "user_notifications", filter: `user_id=eq.${userId}` }, () => { void load(); })
      .subscribe();
    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => { window.clearInterval(timer); void supabase.removeChannel(channel); };
  }, [userId, load]);

  async function toggleAvailability() {
    if (!profile) return;
    setError("");
    if (profile.availability_status === "offline" && (!location.latitude || !location.longitude)) { setError("Save your service location before going online."); return; }
    setBusy("availability");
    const next = profile.availability_status === "online" ? "offline" : "online";
    const { error: statusError } = await supabase.rpc("set_plumber_availability", { p_status: next });
    if (statusError) setError(statusError.message); else await load();
    setBusy("");
  }

  async function saveServiceLocation() {
    if (!userId) return;
    const lat = Number(location.latitude); const lng = Number(location.longitude); const km = Number(radius);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180 || !Number.isInteger(km) || km < 1 || km > 100) { setError("Enter valid coordinates and a service radius from 1 to 100 km."); return; }
    setBusy("location"); setError("");
    const { error: updateError } = await supabase.from("plumber_profiles").update({ latitude: lat, longitude: lng, service_radius_km: km }).eq("id", userId);
    if (updateError) setError(updateError.message); else await load();
    setBusy("");
  }

  function getLocation() {
    setError("");
    if (!navigator.geolocation) { setError("Location is not supported by this browser."); return; }
    setBusy("locating");
    navigator.geolocation.getCurrentPosition(position => { setLocation({ latitude: String(position.coords.latitude), longitude: String(position.coords.longitude) }); setBusy(""); }, () => { setError("Location access was unavailable. Enter coordinates manually."); setBusy(""); }, { enableHighAccuracy: true, timeout: 15000 });
  }

  async function offerAction(offer: Offer, accept: boolean) {
    setBusy(offer.offer_id); setError("");
    const { error: actionError } = await supabase.rpc(accept ? "accept_plumbing_offer" : "decline_plumbing_offer", { p_offer_id: offer.offer_id });
    if (actionError) setError(actionError.message); else await load();
    setBusy("");
  }

  async function updateJob(job: Job, next: string) {
    setBusy(job.id); setError("");
    const { error: updateError } = await supabase.rpc("transition_plumbing_booking", { p_booking_id: job.id, p_status: next });
    if (updateError) setError(updateError.message); else await load();
    setBusy("");
  }

  return <main className="market-dashboard">
    <header className="market-header"><Link to="/" className="brand"><span className="brand-mark"><Droplets size={22}/></span><span>plum<span>bo</span><small>PLUMBER WORKSPACE</small></span></Link><div><Link to="/directory" className="market-new-request">Public directory <ArrowRight size={15}/></Link><AccountMenu/></div></header>
    <section className="market-content">
      <div className="market-heading"><div><div className="eyebrow">PROFESSIONAL WORKSPACE</div><h1>Your jobs, your schedule.</h1><p>Go online to receive real requests from customers in your service area.</p></div><span className={`availability-pill availability-${profile?.availability_status ?? "offline"}`}><span/>{profile?.availability_status ?? "Loading"}</span></div>
      {error && <p className="market-error" role="alert">{error}</p>}
      {loading ? <div className="market-empty"><Clock3/><p>Loading your plumber workspace…</p></div> : !profile ? <div className="market-empty"><ShieldCheck/><h2>No plumber application yet</h2><p>Complete your professional profile before joining the verified network.</p><Link className="button button-primary" to="/plumber/apply">Complete application <ArrowRight size={15}/></Link></div> : profile.verification_status !== "approved" ? <div className="verification-card"><span className="market-status"><Clock3/> Application {profile.verification_status}</span><h2>Your account is not receiving live jobs yet.</h2><p>Plumbo reviews each plumber before job access is enabled. Your application is private until verified.</p><Link to="/plumber/apply">Review your application <ArrowRight size={14}/></Link></div> : <>
        <section className="availability-card"><div><div className="eyebrow">YOUR SERVICE AREA</div><h2>{profile.city} · {profile.service_area}</h2><p>Matching radius: {profile.service_radius_km} km. Precise service base is private from customers.</p></div><button className={`availability-toggle ${profile.availability_status === "online" ? "is-online" : ""}`} onClick={() => void toggleAvailability()} disabled={busy === "availability" || profile.availability_status === "busy"}><Power size={17}/>{profile.availability_status === "online" ? "Go offline" : profile.availability_status === "busy" ? "Busy on a job" : "Go online"}</button></section>
        <section className="service-location-card"><div><MapPin size={18}/><div><strong>Service base and radius</strong><small>Set the location from which nearby customer requests are matched.</small></div></div><div className="service-location-fields"><label>Latitude<input aria-label="Plumber latitude" type="number" step="any" value={location.latitude} onChange={event => setLocation({ ...location, latitude: event.target.value })} placeholder="-1.2864"/></label><label>Longitude<input aria-label="Plumber longitude" type="number" step="any" value={location.longitude} onChange={event => setLocation({ ...location, longitude: event.target.value })} placeholder="36.8172"/></label><label>Radius (km)<input aria-label="Service radius in kilometers" type="number" min="1" max="100" value={radius} onChange={event => setRadius(event.target.value)}/></label><button type="button" className="location-use-button" onClick={getLocation} disabled={busy === "locating"}><LocateFixed size={15}/>{busy === "locating" ? "Locating…" : "Use my location"}</button><button type="button" className="confirm-service" onClick={() => void saveServiceLocation()} disabled={busy === "location"}>Save service area</button></div></section>
        <div className="market-section-title"><div><div className="eyebrow">LIVE DISPATCH</div><h2>Available requests <span>{offers.length}</span></h2><p>Offers expire on the server. Accepting reserves a job immediately.</p></div></div>
        {profile.availability_status !== "online" ? <div className="market-empty compact"><Power/><h3>You’re offline</h3><p>Go online to receive requests routed to your saved service area.</p></div> : offers.length ? <div className="market-bookings">{offers.map(offer => { const seconds = Math.max(0, Math.ceil((new Date(offer.expires_at).getTime() - clock) / 1000)); return <article className="request-offer-card" key={offer.offer_id}><div className="market-card-top"><div><span className="market-status status-offered"><span/>New nearby request</span><h2>{offer.service_type}</h2><p>{offer.urgency === "emergency" ? "Emergency" : "Scheduled"} · {offer.city} · {offer.distance_km.toFixed(1)} km away</p></div><span className="offer-countdown"><Clock3 size={14}/>{seconds}s</span></div><div className="market-booking-details"><span><strong>Requested time</strong>{offer.preferred_date} · {offer.preferred_time}</span><span><strong>Customer location</strong>{offer.city} · within your service radius</span>{offer.estimated_price != null && <span><strong>Offered amount</strong>KES {Number(offer.estimated_price).toLocaleString()}</span>}{offer.details && <span><strong>Issue description</strong>{offer.details}</span>}</div><p className="offer-privacy"><ShieldCheck size={14}/> Customer address and contact details are revealed only after acceptance.</p><div className="market-booking-actions"><button className="cancel-request" disabled={busy === offer.offer_id || seconds === 0} onClick={() => void offerAction(offer,false)}><X size={15}/> Decline</button><button className="confirm-service" disabled={busy === offer.offer_id || seconds === 0} onClick={() => void offerAction(offer,true)}><Check size={15}/> Accept request</button></div></article>; })}</div> : <div className="market-empty compact"><MapPin/><h3>No active offers</h3><p>We’ll show genuine customer requests here when they match your location and specialties.</p></div>}
        <div className="market-section-title active-jobs-title"><div><div className="eyebrow">YOUR COMMITMENTS</div><h2>Active jobs <span>{jobs.length}</span></h2></div></div>
        {jobs.length === 0 ? <p className="active-jobs-empty">Accepted requests will appear here with the customer’s contact and service address.</p> : <div className="market-bookings">{jobs.map(job => <article className="market-booking-card" key={job.id}><div className="market-card-top"><div><span className="market-status"><span/>{job.status.replace("_"," ")}</span><h2>{job.service_type}</h2><p>{job.urgency} · {job.city}</p></div><span className="market-reference">#{job.id.slice(0,8).toUpperCase()}</span></div><div className="market-booking-details"><span><strong>Customer</strong>{job.customer_name} · <a href={`tel:${job.phone}`}>{job.phone}</a></span><span><strong>Service address</strong>{job.address}</span><span><strong>Requested time</strong>{job.preferred_time}</span>{job.details && <span><strong>Issue details</strong>{job.details}</span>}</div>{transitions[job.status] && <button className="confirm-service job-next-action" onClick={() => void updateJob(job,transitions[job.status].next)} disabled={busy === job.id}><Check size={15}/>{transitions[job.status].title}</button>}</article>)}</div>}
      </>}
      <div className="market-help"><ShieldCheck size={17}/><span>Keep your profile and verification details up to date.</span><Link to="/plumber/apply">My professional profile <ArrowRight size={14}/></Link></div>
    </section>
  </main>;
}
