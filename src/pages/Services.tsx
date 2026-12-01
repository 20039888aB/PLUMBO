import { ArrowRight, Bath, Droplets, MapPinned, ShieldCheck, Users, Wrench, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const services = [
  { icon: Droplets, title: "Leak & pipe repair", copy: "Stop drips, bursts and hidden leaks before they become bigger problems." },
  { icon: Bath, title: "Drain cleaning", copy: "Restore slow or blocked sinks, showers and drains with a proper clean-out." },
  { icon: Zap, title: "Water heater service", copy: "Repair, replace or install a water heater that works for your home." },
  { icon: Wrench, title: "Fixture installation", copy: "Faucets, toilets, showers and other fixtures installed with care." },
];

export default function Services() {
  return <main className="inner-page">
    <header className="area-nav"><Link className="brand" to="/"><span className="brand-mark"><Droplets size={22}/></span><span>plum<span>bo</span><small>KENYA PLUMBING</small></span></Link><nav className="inner-nav"><Link to="/services"><Wrench className="nav-icon" size={15}/>Services</Link><Link to="/how-it-works"><ArrowRight className="nav-icon" size={15}/>How it works</Link><Link to="/directory"><Users className="nav-icon" size={15}/>Directory</Link><Link to="/plumbers/nairobi"><MapPinned className="nav-icon" size={15}/>Areas</Link></nav><Link className="button button-primary" to="/book">Book a plumber <ArrowRight size={16}/></Link></header>
    <section className="inner-hero"><div className="eyebrow">PLUMBO SERVICES</div><h1>Plumbing help for<br/><em>real life.</em></h1><p>From the small fixes you have been putting off to urgent water damage, Plumbo connects homes and businesses with trusted plumbing professionals across Kenya.</p><Link className="button button-primary" to="/book">Tell us what you need <ArrowRight size={16}/></Link></section>
    <section className="inner-section"><div className="eyebrow">WHAT WE HANDLE</div><div className="service-page-grid">{services.map(({ icon: Icon, title, copy }) => <article className="service-page-card" key={title}><span><Icon size={24}/></span><h2>{title}</h2><p>{copy}</p><Link className="text-link" to="/book">Request this service <ArrowRight size={15}/></Link></article>)}</div></section>
    <section className="inner-callout"><ShieldCheck size={24}/><div><h2>Good work starts with good people.</h2><p>Every plumber listed through Plumbo is reviewed before they appear in our directory.</p></div><Link className="text-link" to="/directory">Meet verified plumbers <ArrowRight size={15}/></Link></section>
    <footer className="inner-footer"><Link to="/">Plumbo Kenya</Link><span>Need a different kind of help?</span><Link to="/feedback">Contact the team</Link></footer>
  </main>;
}
