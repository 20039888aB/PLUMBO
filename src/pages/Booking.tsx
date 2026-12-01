import { FormEvent, useState } from "react";
import { ArrowRight, CalendarDays, Check, Droplets, MapPinned, ShieldCheck, Users, Wrench, Zap } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const services = ["Leak & pipe repair", "Drain cleaning", "Water heater", "Fixture installation", "Inspection & maintenance", "Other plumbing issue"];
const today = new Date().toISOString().slice(0, 10);

export default function Booking() {
  const [params] = useSearchParams();
  const [service, setService] = useState("Leak & pipe repair");
  const [urgent, setUrgent] = useState(false);
  const [sending, setSending] = useState(false);
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const id = crypto.randomUUID();
    const { error: submitError } = await supabase.from("plumbing_bookings").insert({
      id,
      customer_name: String(data.get("name")).trim(),
      phone: String(data.get("phone")).trim(),
      email: String(data.get("email")).trim(),
      service_type: service,
      urgency: urgent ? "emergency" : "scheduled",
      address: String(data.get("address")).trim(),
      city: String(data.get("city")).trim(),
      preferred_date: data.get("date"),
      preferred_time: data.get("time"),
      details: String(data.get("details") || "").trim() || null,
    });
    if (submitError) setError("We couldn't save your request just now. Please try again in a moment.");
    else setReference(id.slice(0, 8).toUpperCase());
    setSending(false);
  }

  return <main className="site-shell booking-page">
    <div className="topline"><span><span className="live-dot"/> Here for you, day or night</span><Link to="/book">Need help now? Request emergency service <ArrowRight size={13}/></Link></div>
    <header className="nav wrap"><Link className="brand" to="/"><span className="brand-mark"><Droplets size={22}/></span><span>plum<span>bo</span><small>KENYA PLUMBING</small></span></Link><nav><Link to="/services"><Wrench className="nav-icon" size={15}/>Our services</Link><Link to="/how-it-works"><ArrowRight className="nav-icon" size={15}/>How it works</Link><Link to="/directory"><Users className="nav-icon" size={15}/>Verified plumbers</Link><Link to="/plumbers/nairobi"><MapPinned className="nav-icon" size={15}/>Service areas</Link></nav><Link className="button button-dark nav-book" to="/">Back home <ArrowRight size={16}/></Link></header>
    <section className="booking-layout"><div className="booking-intro"><div className="eyebrow"><ShieldCheck size={15}/> REQUEST A VERIFIED PRO</div><h1>Let's get it<br/><em>fixed.</em></h1><p>Tell us what is happening and when you need help. A Plumbo team member will contact you to confirm availability and any service charges.</p><div className="booking-promise"><ShieldCheck size={18}/><span><strong>No payment required</strong><small>Your request is only confirmed after we contact you.</small></span></div></div>{reference ? <section className="booking-confirmation"><span className="success-mark"><Check size={28}/></span><div className="eyebrow">REQUEST RECEIVED</div><h2>You're in good hands.</h2><p>Your request reference is <strong>#{reference}</strong>. Keep it for your records while our team reviews the details and gets back to you.</p><Link className="button button-primary" to="/">Back to Plumbo <ArrowRight size={16}/></Link></section> : <form className="standalone-form" onSubmit={submit}><div className="urgency-toggle"><button type="button" className={urgent ? "selected" : ""} onClick={() => setUrgent(true)}><Zap size={15}/> Emergency, ASAP</button><button type="button" className={!urgent ? "selected" : ""} onClick={() => setUrgent(false)}><CalendarDays size={15}/> Schedule a visit</button></div><label>What do you need help with?<select value={service} onChange={event => setService(event.target.value)}>{services.map(item => <option key={item}>{item}</option>)}</select></label><div className="form-row"><label>Your name<input required name="name" autoComplete="name" placeholder="Your full name"/></label><label>Kenyan phone number<input required name="phone" type="tel" autoComplete="tel" placeholder="+254 7XX XXX XXX"/></label></div><label>Email address<input required name="email" type="email" autoComplete="email" placeholder="you@example.com"/></label><label>City or town<input required name="city" defaultValue={params.get("city") ?? ""} placeholder="e.g. Nairobi, Kisumu"/></label><label>Service address<input required name="address" placeholder="Estate, street and nearby landmark"/></label><div className="form-row"><label>Preferred date<input required name="date" type="date" min={today}/></label><label>Best time<select name="time"><option>As soon as possible</option><option>Morning (8am–12pm EAT)</option><option>Afternoon (12pm–5pm EAT)</option><option>Evening (5pm–9pm EAT)</option></select></label></div><label>Anything else we should know? <span className="optional">Optional</span><textarea name="details" rows={3} placeholder="A few details help us come prepared…"/></label>{error && <p className="form-error">{error}</p>}<button className="button button-primary submit-button" disabled={sending}>{sending ? "Sending your request…" : urgent ? "Submit emergency request" : "Submit booking request"}<ArrowRight size={16}/></button><p className="form-foot"><ShieldCheck size={14}/> Your details are used only to respond to this request.</p></form>}</section>
    <section className="trust-band booking-trust"><div className="wrap trust-content"><div><span className="trust-icon"><ShieldCheck size={23}/></span><div><strong>Good people you can feel safe welcoming in.</strong><p>Plumbo plumbers are employed, vetted, and background-checked.</p></div></div><div className="trust-item"><ShieldCheck/><span>No payment<br/>required to request</span></div><div className="trust-item"><Check/><span>Your request is<br/>confirmed by our team</span></div></div></section>
    <footer className="footer wrap"><Link className="brand" to="/"><span className="brand-mark"><Droplets size={21}/></span><span>plum<span>bo</span><small>KENYA PLUMBING</small></span></Link><p>Good hands. Good homes. That's Plumbo.</p><Link to="/feedback">Send feedback</Link><Link to="/directory">Meet verified plumbers</Link><small>© {new Date().getFullYear()} Plumbo Kenya</small></footer>
  </main>;
}
