import { useState } from "react";
import { ArrowDown, ArrowRight, BadgeCheck, Bath, CalendarDays, Check, ChevronDown, Clock3, Droplets, House, Menu, Phone, ShieldCheck, Sparkles, Star, Wrench, X, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Service = { name: string; description: string; price: string; icon: typeof Droplets };
const services: Service[] = [
  { name: "Leak & pipe repair", description: "Drips, bursts, and everything in between.", price: "From $89", icon: Droplets },
  { name: "Drain cleaning", description: "Get things flowing freely again.", price: "From $79", icon: Bath },
  { name: "Water heater", description: "Repair, replace, or install a new one.", price: "From $119", icon: Zap },
  { name: "Fixture installation", description: "Faucets, toilets, showers, and more.", price: "From $99", icon: Wrench },
];
const today = new Date().toISOString().slice(0, 10);

export default function Index() {
  const [bookOpen, setBookOpen] = useState(false);
  const [chosen, setChosen] = useState("Leak & pipe repair");
  const [urgent, setUrgent] = useState(false);
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function submitBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSending(true); setError("");
    const data = new FormData(event.currentTarget);
    const { error: submitError } = await supabase.from("plumbing_bookings").insert({
      customer_name: data.get("name"), phone: data.get("phone"), email: data.get("email"),
      service_type: chosen, urgency: urgent ? "emergency" : "scheduled", address: data.get("address"),
      preferred_date: data.get("date"), preferred_time: data.get("time"), details: data.get("details") || null,
    });
    setSending(false);
    if (submitError) { setError("We couldn't save your request just now. Please try again or call us at (800) 555-0142."); return; }
    setSuccess(crypto.randomUUID().slice(0, 8).toUpperCase());
  }

  return <main className="site-shell">
    <div className="topline"><span><span className="live-dot"/> Here for you, day or night</span><a href="tel:18005550142"><Phone size={13}/> 1 (800) 555-0142</a></div>
    <header className="nav wrap">
      <a className="brand" href="#home"><span className="brand-mark"><Droplets size={23} strokeWidth={2.4}/></span><span>pipe<span>pal</span><small>HOME SERVICES</small></span></a>
      <nav><a href="#services">Our services</a><a href="#how">How it works</a><a href="#trust">Our promise</a></nav>
      <button className="button button-dark nav-book" onClick={() => { setBookOpen(true); setSuccess(""); }}>Book a plumber <ArrowRight size={16}/></button>
      <a className="mobile-phone" href="tel:18005550142"><Phone size={18}/></a>
    </header>

    <section className="hero wrap" id="home">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-icon"><ShieldCheck size={15}/></span> YOUR HOME, IN GOOD HANDS</div>
        <h1>Good plumbers.<br/>Better <em>peace of mind.</em></h1>
        <p className="hero-intro">The right help, right when you need it. Meet your new go-to team for everything plumbing.</p>
        <div className="hero-actions"><button className="button button-primary" onClick={() => { setBookOpen(true); setSuccess(""); }}>Find my plumber <ArrowRight size={17}/></button><a className="text-link" href="#services">Explore services <ArrowDown size={15}/></a></div>
        <div className="hero-proof"><div className="avatar-stack"><span>J</span><span>M</span><span>A</span><b><Check size={12}/></b></div><div><div className="stars"><Star/><Star/><Star/><Star/><Star/> <strong>4.9/5</strong></div><small>Loved by 12,000+ homeowners</small></div></div>
        <div className="hero-caption"><ShieldCheck size={16}/> Every plumber is employed, vetted & background-checked</div>
      </div>
      <div className="hero-visual">
        <img src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1100&q=85" alt="PipePal plumber ready to help with home repairs"/>
        <div className="photo-shade"/>
        <div className="photo-label"><span className="verified-icon"><BadgeCheck size={18}/></span><div><strong>Meet the people who care</strong><small>Real, local, PipePal-employed pros</small></div></div>
        <div className="floating-card"><span className="floating-check"><Check size={16}/></span><div><strong>On the way</strong><small>Alex is 12 min away</small></div><span className="mini-avatar">A</span></div>
        <div className="visual-note"><Sparkles size={14}/> Your home deserves the good guys.</div>
      </div>
      <div className="hero-bottomline"><span>TRUSTED IN HOMES LIKE YOURS</span><div><span><House/> Homeowners</span><span><House/> Apartment residents</span><span><ShieldCheck/> First-time customers</span></div></div>
    </section>

    <section className="services-section" id="services"><div className="wrap"><div className="section-heading"><div><div className="eyebrow">THE FIX-IT LIST, HANDLED</div><h2>Whatever's leaking,<br className="desktop-break"/> we'll take a look.</h2></div><button className="text-link all-services" onClick={() => { setBookOpen(true); setSuccess(""); }}>See all services <ArrowRight size={16}/></button></div>
      <div className="service-grid">{services.map((s, i) => <button className="service-card" key={s.name} onClick={() => { setChosen(s.name); setBookOpen(true); setSuccess(""); }}><span className={`service-icon icon-${i}`}><s.icon size={23}/></span><span className="service-title">{s.name}</span><span className="service-desc">{s.description}</span><span className="service-footer">{s.price}<span><ArrowRight size={17}/></span></span></button>)}</div>
      <div className="emergency-banner"><div className="emergency-symbol"><Zap size={22} fill="currentColor"/></div><div><strong>Water where it shouldn't be?</strong><p>Our emergency team is ready 24/7. Let's get it under control.</p></div><button className="button button-white" onClick={() => { setUrgent(true); setBookOpen(true); setSuccess(""); }}>Get emergency help <ArrowRight size={16}/></button><span className="emergency-live"><span className="live-dot"/> Taking calls now</span></div>
    </div></section>

    <section className="how-section wrap" id="how"><div className="how-visual"><div className="how-photo"><img src="https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=800&q=80" alt="A PipePal plumber working carefully in a home"/></div><div className="round-stamp"><ShieldCheck size={21}/><span>SAFE IN<br/>OUR HANDS</span></div></div><div className="how-copy"><div className="eyebrow">A BETTER WAY TO GET IT FIXED</div><h2>Help is closer<br/>than you think.</h2><p>No calling around. No wondering who's at your door. Just great people, and a fix that feels right.</p><div className="steps"><div className="step"><span>01</span><div><strong>Tell us what's going on</strong><small>Choose a service and a time that works for you.</small></div></div><div className="step"><span>02</span><div><strong>Meet your verified pro</strong><small>Know who's coming before they arrive.</small></div></div><div className="step"><span>03</span><div><strong>Feel good about the fix</strong><small>We stand behind every job, big or small.</small></div></div></div><button className="button button-primary" onClick={() => { setBookOpen(true); setSuccess(""); }}>Book with confidence <ArrowRight size={16}/></button></div></section>

    <section className="trust-band" id="trust"><div className="wrap trust-content"><div><span className="trust-icon"><ShieldCheck size={23}/></span><div><strong>Good people, not just good reviews.</strong><p>Our plumbers are employees—not strangers from a list.</p></div></div><div className="trust-item"><BadgeCheck/><span>Background checked<br/>before their first visit</span></div><div className="trust-item"><Clock3/><span>Here for you<br/>24 hours, every day</span></div><div className="trust-item"><Star/><span>Rated 4.9 stars<br/>by your neighbors</span></div></div></section>
    <footer className="footer wrap"><a className="brand" href="#home"><span className="brand-mark"><Droplets size={21}/></span><span>pipe<span>pal</span><small>HOME SERVICES</small></span></a><p>Good hands. Good homes. That's PipePal.</p><a href="tel:18005550142"><Phone size={14}/> (800) 555-0142</a><small>© 2025 PipePal Home Services</small></footer>

    {bookOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setBookOpen(false); }}><section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title"><button className="modal-close" onClick={() => setBookOpen(false)} aria-label="Close"><X/></button>{success ? <div className="success-state"><span className="success-mark"><Check size={28}/></span><div className="eyebrow">REQUEST RECEIVED</div><h2>You're in good hands.</h2><p>Your booking request <strong>#{success}</strong> is on its way. Our team will call shortly to confirm the details.</p><div className="success-note"><ShieldCheck/> A real PipePal team member will follow up with you.</div><button className="button button-primary" onClick={() => setBookOpen(false)}>Back to home <ArrowRight size={16}/></button></div> : <><div className="eyebrow"><span className="live-dot"/> {urgent ? "24/7 EMERGENCY RESPONSE" : "BOOK A VERIFIED PRO"}</div><h2 id="booking-title">Let's get it fixed.</h2><p className="modal-intro">Tell us a little about your plumbing needs.</p><div className="urgency-toggle"><button className={urgent ? "selected" : ""} onClick={() => setUrgent(true)}><Zap size={15}/> Emergency, ASAP</button><button className={!urgent ? "selected" : ""} onClick={() => setUrgent(false)}><CalendarDays size={15}/> Schedule a visit</button></div><form onSubmit={submitBooking}><label>What do you need help with?<select value={chosen} onChange={e => setChosen(e.target.value)}><option>Leak & pipe repair</option><option>Drain cleaning</option><option>Water heater</option><option>Fixture installation</option><option>Inspection & maintenance</option><option>Other plumbing issue</option></select><ChevronDown className="select-chevron" size={15}/></label><div className="form-row"><label>Your name<input required name="name" autoComplete="name" placeholder="Jamie Smith"/></label><label>Phone number<input required name="phone" type="tel" autoComplete="tel" placeholder="(555) 000-0000"/></label></div><label>Email address<input required name="email" type="email" autoComplete="email" placeholder="you@example.com"/></label><label>Service address<input required name="address" autoComplete="street-address" placeholder="Street, city, ZIP"/></label><div className="form-row"><label>Preferred date<input required name="date" type="date" min={today}/></label><label>Best time<select name="time"><option>As soon as possible</option><option>Morning (8am–12pm)</option><option>Afternoon (12pm–5pm)</option><option>Evening (5pm–9pm)</option></select></label></div><label>Anything else we should know? <span className="optional">Optional</span><textarea name="details" placeholder="A few details help us come prepared…" rows={2}/></label>{error && <p className="form-error">{error}</p>}<button className="button button-primary submit-button" disabled={sending}>{sending ? "Sending your request…" : urgent ? "Request emergency help" : "Request my booking"}<ArrowRight size={16}/></button><p className="form-foot"><ShieldCheck size={14}/> Your information is private and secure. No payment needed to request.</p></form></>}</section></div>}
  </main>;
}
