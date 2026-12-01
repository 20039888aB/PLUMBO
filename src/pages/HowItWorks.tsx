import { ArrowRight, BadgeCheck, CalendarDays, Droplets, MapPinned, MessageCircle, ShieldCheck, Users, Wrench } from "lucide-react";
import { Link } from "react-router-dom";

const steps = [
  { icon: MessageCircle, number: "01", title: "Tell us what is happening", copy: "Share the problem, your location and the best time for a visit through a short request." },
  { icon: BadgeCheck, number: "02", title: "We find the right pro", copy: "Our team reviews your request and matches it with an approved plumber who can help." },
  { icon: CalendarDays, number: "03", title: "Confirm the visit", copy: "A Plumbo team member contacts you to confirm availability, details and any service charges." },
];

export default function HowItWorks() {
  return <main className="inner-page"><header className="area-nav"><Link className="brand" to="/"><span className="brand-mark"><Droplets size={22}/></span><span>plum<span>bo</span><small>KENYA PLUMBING</small></span></Link><nav className="inner-nav"><Link to="/services"><Wrench className="nav-icon" size={15}/>Services</Link><Link to="/how-it-works"><ArrowRight className="nav-icon" size={15}/>How it works</Link><Link to="/directory"><Users className="nav-icon" size={15}/>Directory</Link><Link to="/plumbers/nairobi"><MapPinned className="nav-icon" size={15}/>Areas</Link></nav><Link className="button button-primary" to="/book">Book a plumber <ArrowRight size={16}/></Link></header>
    <section className="inner-hero inner-hero-split"><div><div className="eyebrow">A SIMPLE WAY TO GET HELP</div><h1>From “oh no”<br/>to <em>all sorted.</em></h1><p>Plumbo takes the guesswork out of finding plumbing help. You make one request, and our team handles the next step with you.</p><Link className="button button-primary" to="/book">Start a request <ArrowRight size={16}/></Link></div><div className="process-art"><ShieldCheck size={76}/><strong>Safe in good hands</strong><span>Vetted local professionals<br/>across Kenya</span></div></section>
    <section className="inner-section"><div className="eyebrow">HOW PLUMBO WORKS</div><div className="process-grid">{steps.map(({ icon: Icon, number, title, copy }) => <article className="process-card" key={number}><span className="process-number">{number}</span><Icon size={24}/><h2>{title}</h2><p>{copy}</p></article>)}</div></section>
    <section className="inner-callout"><ShieldCheck size={24}/><div><h2>No surprise appointment promises.</h2><p>Your request is not confirmed until a Plumbo team member contacts you.</p></div><Link className="text-link" to="/feedback">Have a question? <ArrowRight size={15}/></Link></section>
    <footer className="inner-footer"><Link to="/">Plumbo Kenya</Link><span>Good hands. Good homes.</span><Link to="/book">Request service</Link></footer></main>;
}
