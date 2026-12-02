import { FormEvent, useEffect, useState } from "react";
import { ArrowRight, CalendarDays, Check, Droplets, LocateFixed, MapPin, ShieldCheck, Users, Wrench, Zap } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import AccountMenu from "@/components/AccountMenu";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentProfile } from "@/lib/auth";

const services = ["Leak & pipe repair", "Drain cleaning", "Water heater", "Fixture installation", "Inspection & maintenance", "Other plumbing issue"];
const today = new Date().toISOString().slice(0, 10);

export default function Booking() {
  const [params] = useSearchParams();
  const [service, setService] = useState(services.includes(params.get("service") ?? "") ? params.get("service")! : services[0]);
  const [urgent, setUrgent] = useState(false);
  const [sending, setSending] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [error, setError] = useState("");
  const [locationError, setLocationError] = useState("");
  const [locating, setLocating] = useState(false);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  useEffect(() => { document.title = "Request a Plumber | Plumbo Kenya"; }, []);

  function useCurrentLocation() {
    setLocationError("");
    if (!navigator.geolocation) { setLocationError("Location services are not supported by this browser."); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(position => {
      setLatitude(String(position.coords.latitude));
      setLongitude(String(position.coords.longitude));
      setLocating(false);
    }, () => { setLocationError("Location access was unavailable. Allow access or enter the coordinates manually."); setLocating(false); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLocationError("");
    const { user, profile } = await getCurrentProfile();
    if (!user) { setError("Sign in to create a live plumber request."); return; }
    if (profile?.account_type !== "customer") { setError("A customer account is required to request a plumber."); return; }
    const lat = Number(latitude); const lng = Number(longitude);
    if (!latitude || !longitude || !Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) { setLocationError("Choose a valid service location before requesting a plumber."); return; }
    setSending(true);
    const data = new FormData(event.currentTarget);
    const { data: id, error: submitError } = await supabase.rpc("create_plumbing_request", {
      p_phone: String(data.get("phone")).trim(), p_service_type: service, p_urgency: urgent ? "emergency" : "scheduled",
      p_address: String(data.get("address")).trim(), p_city: String(data.get("city")).trim(),
      p_preferred_date: String(data.get("date")), p_preferred_time: String(data.get("time")),
      p_details: String(data.get("details") ?? "").trim(), p_latitude: lat, p_longitude: lng,
    });
    if (submitError) setError(submitError.message); else setBookingId(String(id));
    setSending(false);
  }

  const mapUrl = latitude && longitude && Number.isFinite(Number(latitude)) && Number.isFinite(Number(longitude))
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${Number(longitude) - 0.01}%2C${Number(latitude) - 0.01}%2C${Number(longitude) + 0.01}%2C${Number(latitude) + 0.01}&layer=mapnik&marker=${latitude}%2C${longitude}` : "";

  return <main className="site-shell booking-page">
    <div className="topline"><span><span className="live-dot"/> Find trusted plumbing help</span><Link to="/services">Explore services <ArrowRight size={13}/></Link></div>
    <header className="nav wrap"><Link className="brand" to="/"><span className="brand-mark"><Droplets size={22}/></span><span>plum<span>bo</span><small>KENYA PLUMBING</small></span></Link><nav><Link to="/services"><Wrench className="nav-icon" size={15}/>Our services</Link><Link to="/how-it-works"><ArrowRight className="nav-icon" size={15}/>How it works</Link><Link to="/directory"><Users className="nav-icon" size={15}/>Verified plumbers</Link></nav><div className="nav-account"><AccountMenu/><Link className="button button-dark nav-book" to="/">Back home <ArrowRight size={16}/></Link></div></header>
    <section className="booking-layout"><div className="booking-intro"><div className="eyebrow"><ShieldCheck size={15}/> LIVE PLUMBER MATCHING</div><h1>Let's get it<br/><em>fixed.</em></h1><p>Describe your plumbing issue and select a service location. Nearby, verified plumbers who are online will receive your request.</p><div className="booking-promise"><ShieldCheck size={18}/><span><strong>Your precise location stays private</strong><small>Street and contact details are available to the plumber only after acceptance.</small></span></div><div className="booking-promise"><MapPin size={18}/><span><strong>Matched by service radius</strong><small>Only verified plumbers online in your area receive the request.</small></span></div></div>{bookingId ? <section className="booking-confirmation"><span className="success-mark"><Check size={28}/></span><div className="eyebrow">REQUEST SENT</div><h2>We’re finding your plumber.</h2><p>Your request has been saved. Track the real booking status and plumber updates from your dashboard.</p><Link className="button button-primary" to={`/dashboard?booking=${bookingId}`}>Track request <ArrowRight size={16}/></Link></section> : <form className="standalone-form" onSubmit={submit}>
      <div className="urgency-toggle"><button type="button" className={urgent ? "selected" : ""} onClick={() => setUrgent(true)}><Zap size={15}/> Emergency, ASAP</button><button type="button" className={!urgent ? "selected" : ""} onClick={() => setUrgent(false)}><CalendarDays size={15}/> Schedule a visit</button></div>
      <label>What do you need help with?<select value={service} onChange={event => setService(event.target.value)}>{services.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Kenyan phone number<input required name="phone" type="tel" autoComplete="tel" placeholder="+254 7XX XXX XXX"/></label>
      <label>City or town<input required name="city" defaultValue={params.get("city") ?? ""} placeholder="e.g. Nairobi, Kisumu"/></label>
      <label>Service address<input required name="address" placeholder="Estate, street and nearby landmark"/></label>
      <div className="location-request"><div className="location-request-head"><div><strong>Pin your service location</strong><small>Used to find nearby plumbers. Precise address details remain private before acceptance.</small></div><button type="button" className="location-use-button" onClick={useCurrentLocation} disabled={locating}><LocateFixed size={16}/>{locating ? "Finding…" : "Use my location"}</button></div><div className="form-row"><label>Latitude<input aria-label="Latitude" type="number" step="any" value={latitude} onChange={event => setLatitude(event.target.value)} placeholder="-1.2864" required/></label><label>Longitude<input aria-label="Longitude" type="number" step="any" value={longitude} onChange={event => setLongitude(event.target.value)} placeholder="36.8172" required/></label></div>{mapUrl && <iframe className="request-map" title="Selected plumbing service location" src={mapUrl} loading="lazy" referrerPolicy="no-referrer"/>}{locationError && <p className="form-error" role="alert">{locationError}</p>}</div>
      <div className="form-row"><label>Preferred date<input required name="date" type="date" min={today}/></label><label>Best time<select name="time"><option>As soon as possible</option><option>Morning (8am–12pm EAT)</option><option>Afternoon (12pm–5pm EAT)</option><option>Evening (5pm–9pm EAT)</option></select></label></div>
      <label>Describe the plumbing issue<textarea name="details" rows={3} maxLength={2000} placeholder="A few details help the right plumber prepare…"/></label>
      {error && <p className="form-error" role="alert">{error} {error.includes("Sign in") && <Link to="/auth/sign-in" state={{ from: "/book" }}>Sign in</Link>}</p>}
      <button className="button button-primary submit-button" disabled={sending}>{sending ? "Finding available plumbers…" : urgent ? "Request emergency help" : "Find a nearby plumber"}<ArrowRight size={16}/></button><p className="form-foot"><ShieldCheck size={14}/> No charge to submit. Confirm the service and price directly with your plumber.</p>
    </form>}</section>
    <section className="trust-band booking-trust"><div className="wrap trust-content"><div><span className="trust-icon"><ShieldCheck size={23}/></span><div><strong>Good people you can feel safe welcoming in.</strong><p>Plumbo plumbers are employed, vetted, and background-checked.</p></div></div><div className="trust-item"><ShieldCheck/><span>Verified plumbers<br/>only</span></div><div className="trust-item"><Check/><span>No upfront payment<br/>to request</span></div></div></section>
    <footer className="footer wrap"><Link className="brand" to="/"><span className="brand-mark"><Droplets size={21}/></span><span>plum<span>bo</span><small>KENYA PLUMBING</small></span></Link><p>Good hands. Good homes. That's Plumbo.</p><Link to="/feedback">Send feedback</Link><Link to="/directory">Meet verified plumbers</Link><small>© {new Date().getFullYear()} Plumbo Kenya</small></footer>
  </main>;
}
