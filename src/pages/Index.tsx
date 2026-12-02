import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, BadgeCheck, Bath, CalendarDays, Check, ChevronDown, Clock3, Droplets, House, MapPinned, Phone, ShieldCheck, Sparkles, Star, Users, Wrench, X, Zap } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import AccountMenu from "@/components/AccountMenu";

type Service = { name: string; description: string; price: string; icon: typeof Droplets };
const services: Service[] = [
  { name: "Leak & pipe repair", description: "Drips, bursts, and everything in between.", price: "Request a quote", icon: Droplets },
  { name: "Drain cleaning", description: "Get things flowing freely again.", price: "Request a quote", icon: Bath },
  { name: "Water heater", description: "Repair, replace, or install a new one.", price: "Request a quote", icon: Zap },
  { name: "Fixture installation", description: "Faucets, toilets, showers, and more.", price: "Request a quote", icon: Wrench },
];
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

export default function Index() {
  const navigate = useNavigate();
  const [bookOpen, setBookOpen] = useState(new URLSearchParams(window.location.search).get("booking") === "1");
  const [chosen, setChosen] = useState("Leak & pipe repair");
  const [urgent, setUrgent] = useState(false);
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Plumbo Kenya | Trusted Plumbing Services, Repairs & Emergencies";
    const description = "Book trusted, background-checked plumbers in Nairobi, Mombasa, Kisumu, Nakuru, Naivasha, Eldoret and across Kenya. Request plumbing repairs, installations and emergency help with Plumbo.";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); meta.setAttribute("name", "description"); document.head.append(meta); }
    meta.setAttribute("content", description);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.setAttribute("rel", "canonical"); document.head.append(canonical); }
    canonical.setAttribute("href", "https://plumbo.com/");
    for (const [attribute, key, content] of [["property", "og:title", "Plumbo Kenya | Trusted Plumbing Services"], ["property", "og:description", description], ["property", "og:url", "https://plumbo.com/"], ["property", "og:type", "website"], ["property", "og:site_name", "Plumbo Kenya"], ["name", "twitter:card", "summary_large_image"], ["name", "twitter:title", "Plumbo Kenya | Trusted Plumbing Services"], ["name", "twitter:description", description]]) {
      let tag = document.querySelector(`meta[${attribute}="${key}"]`) as HTMLMetaElement | null;
      if (!tag) { tag = document.createElement("meta"); tag.setAttribute(attribute, key); document.head.append(tag); }
      tag.content = content;
    }
  }, []);

  useEffect(() => { if (bookOpen) navigate("/book"); }, [bookOpen, navigate]);

  async function submitBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const bookingId = crypto.randomUUID();
    try {
      const { error: submitError } = await supabase.from("plumbing_bookings").insert({
        id: bookingId,
        customer_name: String(data.get("name")).trim(),
        phone: String(data.get("phone")).trim(),
        email: String(data.get("email")).trim(),
        service_type: chosen,
        urgency: urgent ? "emergency" : "scheduled",
        address: String(data.get("address")).trim(),
        city: String(data.get("city")).trim(),
        preferred_date: data.get("date"),
        preferred_time: data.get("time"),
        details: String(data.get("details") || "").trim() || null,
      });
      if (submitError) throw submitError;
      setSuccess(bookingId.slice(0, 8).toUpperCase());
    } catch {
      setError("We couldn't save your request just now. Please try again in a moment.");
    } finally {
      setSending(false);
    }
  }

  return <main className="site-shell">
    <div className="topline"><span><span className="live-dot"/> Here for you, day or night</span><button onClick={() => { setBookOpen(true); setSuccess(""); }}>Need help now? Request emergency service <ArrowRight size={13}/></button></div>
    <header className="nav wrap">
      <Link className="brand" to="/"><span className="brand-mark"><Droplets size={23} strokeWidth={2.4}/></span><span>plum<span>bo</span><small>KENYA PLUMBING</small></span></Link>
      <nav><Link to="/services"><Wrench className="nav-icon" size={15}/>Our services</Link><Link to="/how-it-works"><ArrowRight className="nav-icon" size={15}/>How it works</Link><Link to="/directory"><Users className="nav-icon" size={15}/>Verified plumbers</Link><Link to="/plumbers/nairobi"><MapPinned className="nav-icon" size={15}/>Service areas</Link></nav>
      <div className="nav-account"><AccountMenu/><Link className="button button-dark nav-book" to="/book">Book a plumber <ArrowRight size={16}/></Link></div>
      <button className="mobile-phone" aria-label="Book a plumber" onClick={() => { setBookOpen(true); setSuccess(""); }}><Phone size={18}/></button>
    </header>

    <section className="hero wrap" id="home">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-icon"><ShieldCheck size={15}/></span> YOUR HOME, IN GOOD HANDS</div>
        <h1>Good plumbers.<br/><em>Across Kenya.</em></h1>
        <p className="hero-intro">Find trusted plumbing repairs, installations and emergency help in Nairobi, Mombasa, Kisumu and across Kenya.</p>
        <div className="hero-actions"><button className="button button-primary" onClick={() => { setBookOpen(true); setSuccess(""); }}>Find my plumber <ArrowRight size={17}/></button><a className="text-link" href="#services">Explore services <ArrowDown size={15}/></a></div>
        <div className="hero-proof"><span className="proof-shield"><ShieldCheck size={18}/></span><div><strong className="proof-title">A little more peace of mind</strong><small>Vetted, background-checked plumbers</small></div></div>
        <div className="hero-caption"><ShieldCheck size={16}/> Every plumber is employed, vetted & background-checked</div>
      </div>
      <div className="hero-visual">
        <img src="/plumbo-hero.svg" alt="Illustration of a verified Plumbo plumber repairing a kitchen sink"/>
        <div className="photo-shade"/>
        <div className="photo-label"><span className="verified-icon"><BadgeCheck size={18}/></span><div><strong>Meet the people who care</strong><small>Real, local, Plumbo-employed pros</small></div></div>
        <div className="floating-card"><span className="floating-check"><BadgeCheck size={16}/></span><div><strong>Every pro is verified</strong><small>Employed & background-checked</small></div></div>
        <div className="visual-note"><Sparkles size={14}/> Your home deserves the good guys.</div>
      </div>
      <div className="hero-bottomline"><span>TRUSTED IN HOMES LIKE YOURS</span><div><span><House/> Homeowners</span><span><House/> Apartment residents</span><span><ShieldCheck/> First-time customers</span></div></div>
    </section>

    <section className="services-section" id="services"><div className="wrap"><div className="section-heading"><div><div className="eyebrow">THE FIX-IT LIST, HANDLED</div><h2>Whatever's leaking,<br className="desktop-break"/> we'll take a look.</h2></div><button className="text-link all-services" onClick={() => { setBookOpen(true); setSuccess(""); }}>See all services <ArrowRight size={16}/></button></div>
      <div className="service-grid">{services.map((s, i) => <button className="service-card" key={s.name} onClick={() => { setChosen(s.name); setBookOpen(true); setSuccess(""); }}><span className={`service-icon icon-${i}`}><s.icon size={23}/></span><span className="service-title">{s.name}</span><span className="service-desc">{s.description}</span><span className="service-footer">{s.price}<span><ArrowRight size={17}/></span></span></button>)}</div>
      <div className="emergency-banner"><div className="emergency-symbol"><Zap size={22} fill="currentColor"/></div><div><strong>Water where it shouldn't be?</strong><p>Our emergency team is ready 24/7. Let's get it under control.</p></div><button className="button button-white" onClick={() => { setUrgent(true); setBookOpen(true); setSuccess(""); }}>Get emergency help <ArrowRight size={16}/></button><span className="emergency-live"><span className="live-dot"/> Taking calls now</span></div>
    </div></section>

    <section className="how-section wrap" id="how"><div className="how-visual"><div className="how-photo"><img src="/plumbo-home.svg" alt="Illustration of a plumber carefully repairing a home sink"/></div><div className="round-stamp"><ShieldCheck size={21}/><span>SAFE IN<br/>OUR HANDS</span></div></div><div className="how-copy"><div className="eyebrow">A BETTER WAY TO GET IT FIXED</div><h2>Help is closer<br/>than you think.</h2><p>No calling around. No wondering who's at your door. Just great people, and a fix that feels right.</p><div className="steps"><div className="step"><span>01</span><div><strong>Tell us what's going on</strong><small>Choose a service and a time that works for you.</small></div></div><div className="step"><span>02</span><div><strong>Meet your verified pro</strong><small>Know who's coming before they arrive.</small></div></div><div className="step"><span>03</span><div><strong>Feel good about the fix</strong><small>We stand behind every job, big or small.</small></div></div></div><button className="button button-primary" onClick={() => { setBookOpen(true); setSuccess(""); }}>Book with confidence <ArrowRight size={16}/></button></div></section>

    <section className="trust-band" id="trust"><div className="wrap trust-content"><div><span className="trust-icon"><ShieldCheck size={23}/></span><div><strong>Good people you can feel safe welcoming in.</strong><p>Plumbo plumbers are employed, vetted, and background-checked.</p></div></div><div className="trust-item"><BadgeCheck/><span>Background checked<br/>before their first visit</span></div><div className="trust-item"><Clock3/><span>Emergency requests<br/>accepted around the clock</span></div><div className="trust-item"><Star/><span>Clear service requests<br/>with no upfront payment</span></div></div></section>
    <footer className="footer wrap"><a className="brand" href="#home"><span className="brand-mark"><Droplets size={21}/></span><span>plum<span>bo</span><small>KENYA PLUMBING</small></span></a><p>Good hands. Good homes. That's Plumbo.</p><a href="/directory">Meet verified plumbers</a><a href="/feedback">Send feedback</a><button onClick={() => { setBookOpen(true); setSuccess(""); }}>Request service <ArrowRight size={14}/></button><small>© {new Date().getFullYear()} Plumbo Kenya</small></footer>

    {bookOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setBookOpen(false); }}><section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title"><button className="modal-close" onClick={() => setBookOpen(false)} aria-label="Close"><X/></button>{success ? <div className="success-state"><span className="success-mark"><Check size={28}/></span><div className="eyebrow">REQUEST SAVED</div><h2>Thanks for choosing Plumbo.</h2><p>Your request reference is <strong>#{success}</strong>. The Plumbo team will use your contact details to confirm availability and any service charges. Your appointment is not confirmed until we contact you.</p><div className="success-note"><ShieldCheck/> Keep this reference for your records.</div><button className="button button-primary" onClick={() => setBookOpen(false)}>Back to home <ArrowRight size={16}/></button></div> : <><div className="eyebrow"><span className="live-dot"/> {urgent ? "EMERGENCY REQUEST" : "BOOK A VERIFIED PRO"}</div><h2 id="booking-title">Let's get it fixed.</h2><p className="modal-intro">Tell us a little about your plumbing needs.</p><div className="urgency-toggle"><button className={urgent ? "selected" : ""} onClick={() => setUrgent(true)}><Zap size={15}/> Emergency, ASAP</button><button className={!urgent ? "selected" : ""} onClick={() => setUrgent(false)}><CalendarDays size={15}/> Schedule a visit</button></div><form onSubmit={submitBooking}><label>What do you need help with?<select value={chosen} onChange={e => setChosen(e.target.value)}><option>Leak & pipe repair</option><option>Drain cleaning</option><option>Water heater</option><option>Fixture installation</option><option>Inspection & maintenance</option><option>Other plumbing issue</option></select><ChevronDown className="select-chevron" size={15}/></label><div className="form-row"><label>Your name<input required name="name" autoComplete="name" placeholder="Your full name"/></label><label>Kenyan phone number<input required name="phone" type="tel" autoComplete="tel" placeholder="+254 7XX XXX XXX"/></label></div><label>Email address<input required name="email" type="email" autoComplete="email" placeholder="you@example.com"/></label><label>City or town<input required name="city" autoComplete="address-level2" placeholder="e.g. Nairobi, Kisumu" defaultValue={new URLSearchParams(window.location.search).get("city") ?? ""}/></label><label>Service address<input required name="address" autoComplete="street-address" placeholder="Estate, street and nearby landmark"/></label><div className="form-row"><label>Preferred date<input required name="date" type="date" min={today}/></label><label>Best time<select name="time"><option>As soon as possible</option><option>Morning (8am–12pm EAT)</option><option>Afternoon (12pm–5pm EAT)</option><option>Evening (5pm–9pm EAT)</option></select></label></div><label>Anything else we should know? <span className="optional">Optional</span><textarea name="details" placeholder="A few details help us come prepared…" rows={2}/></label>{error && <p className="form-error">{error}</p>}<button className="button button-primary submit-button" disabled={sending}>{sending ? "Saving your request…" : urgent ? "Submit emergency request" : "Submit booking request"}<ArrowRight size={16}/></button><p className="form-foot"><ShieldCheck size={14}/> Your contact details are used to respond to this request. No payment required to submit.</p></form></>}</section></div>}
  </main>;
}
