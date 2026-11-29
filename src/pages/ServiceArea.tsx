import { useEffect } from "react";
import { ArrowRight, BadgeCheck, Droplets, House, ShieldCheck, Wrench } from "lucide-react";
import { Link, useParams } from "react-router-dom";

const places: Record<string, { name: string; summary: string; neighborhoods: string }> = {
  nairobi: { name: "Nairobi", summary: "Plumbing help for apartments, family homes and businesses across Nairobi. Request repairs, fixture installations, maintenance or urgent help from Plumbo.", neighborhoods: "Westlands, Kilimani, Lavington, Karen, Parklands, Kasarani and surrounding neighborhoods" },
  mombasa: { name: "Mombasa", summary: "Find plumbing help for homes and apartments in Mombasa. Send Plumbo your repair, drainage, water-heater or installation request and preferred visit time.", neighborhoods: "Nyali, Bamburi, Likoni, Kisauni, Tudor, Mtwapa and surrounding neighborhoods" },
  kisumu: { name: "Kisumu", summary: "Request dependable plumbing repairs and installations in Kisumu. Tell Plumbo what needs fixing and when you would like a plumber to visit.", neighborhoods: "Milimani, Kisumu Central, Mamboleo, Manyatta, Nyamasaria and nearby neighborhoods" },
  nakuru: { name: "Nakuru", summary: "Book plumbing repairs, maintenance and installations for your Nakuru home or apartment. Plumbo makes it simple to send a service request online.", neighborhoods: "Nakuru CBD, Section 58, Milimani, Lanet, Naka and nearby neighborhoods" },
  naivasha: { name: "Naivasha", summary: "Need plumbing help in Naivasha? Request a repair, inspection or installation and share your preferred time through Plumbo's online booking form.", neighborhoods: "Naivasha town, Karagita, Mai Mahiu, Kongoni and nearby areas" },
  eldoret: { name: "Eldoret", summary: "Request home plumbing repairs, installations and maintenance in Eldoret. Share your service needs and preferred visit time with Plumbo online.", neighborhoods: "Eldoret town, Elgon View, Kapsoya, Langas, Pioneer and nearby neighborhoods" },
  thika: { name: "Thika", summary: "Plumbo accepts plumbing service requests in Thika for home and apartment repairs, fixture installations and maintenance visits.", neighborhoods: "Thika town, Makongeni, Section 9, Landless and nearby neighborhoods" },
};

export default function ServiceArea() {
  const { city = "" } = useParams();
  const place = places[city.toLowerCase()];

  useEffect(() => {
    if (!place) return;
    const title = `Plumbers in ${place.name}, Kenya | Plumbo`;
    const description = place.summary;
    document.title = title;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); meta.setAttribute("name", "description"); document.head.append(meta); }
    meta.setAttribute("content", description);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.setAttribute("rel", "canonical"); document.head.append(canonical); }
    const url = `https://plumbo.com/plumbers/${city.toLowerCase()}`;
    canonical.setAttribute("href", url);
    for (const [attribute, key, content] of [["property", "og:title", title], ["property", "og:description", description], ["property", "og:url", url], ["property", "og:type", "website"], ["property", "og:site_name", "Plumbo Kenya"], ["name", "twitter:card", "summary"], ["name", "twitter:title", title], ["name", "twitter:description", description]]) {
      let tag = document.querySelector(`meta[${attribute}="${key}"]`) as HTMLMetaElement | null;
      if (!tag) { tag = document.createElement("meta"); tag.setAttribute(attribute, key); document.head.append(tag); }
      tag.content = content;
    }
    const schema = document.createElement("script");
    schema.type = "application/ld+json";
    schema.dataset.plumbo = "structured-data";
    schema.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Service", name: `Plumbing services in ${place.name}`, serviceType: "Plumbing", areaServed: { "@type": "City", name: place.name }, provider: { "@type": "Plumber", name: "Plumbo", url: "https://plumbo.com/" }, url, description });
    document.head.querySelector('[data-plumbo="structured-data"]')?.remove();
    document.head.append(schema);
    return () => schema.remove();
  }, [city, place]);

  if (!place) return <main className="area-page"><h1>Service area not found</h1><Link to="/">Go to Plumbo</Link></main>;
  const bookingLink = `/?booking=1&city=${encodeURIComponent(place.name)}`;
  return <main className="area-page">
    <header className="area-nav"><Link className="brand" to="/"><span className="brand-mark"><Droplets size={22}/></span><span>plum<span>bo</span><small>PLUMBING, SORTED.</small></span></Link><Link className="button button-primary" to={bookingLink}>Request a plumber <ArrowRight size={16}/></Link></header>
    <div className="area-wrap"><nav className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Plumbers in {place.name}</span></nav>
      <section className="area-hero"><div className="eyebrow">PLUMBO · {place.name.toUpperCase()}, KENYA</div><h1>Looking for a plumber in <em>{place.name}?</em></h1><p>{place.summary}</p><Link className="button button-primary" to={bookingLink}>Book plumbing service <ArrowRight size={16}/></Link><div className="area-trust"><span><ShieldCheck/> Employed, vetted plumbers</span><span><BadgeCheck/> Background-checked team</span><span><House/> Homes and apartments</span></div></section>
      <section className="area-services"><div className="eyebrow">HOME PLUMBING SERVICES</div><h2>How can we help?</h2><div className="area-service-grid">{["Leak and pipe repair", "Drain cleaning", "Water-heater repairs and installation", "Faucet, toilet and fixture installation", "Plumbing inspections and maintenance", "Urgent plumbing requests"].map(item => <div key={item}><Wrench size={18}/>{item}</div>)}</div></section>
      <section className="area-copy"><h2>Local plumbing requests, made simpler</h2><p>From a leaking tap to a fixture installation, start by telling us what is happening, where the property is, and which visit time suits you. Plumbo records your request so the team can follow up and confirm the details.</p><p>Plumbo serves {place.name} and nearby communities, including {place.neighborhoods}. Add the precise estate, street or landmark in your booking request so the service team can understand where help is needed.</p><p>For urgent plumbing problems, select the emergency option in the booking form. For planned repairs or upgrades, choose a preferred date and time. A request is not a confirmed appointment until Plumbo contacts you.</p><Link className="text-link" to={bookingLink}>Send a plumbing request in {place.name} <ArrowRight size={16}/></Link></section>
      <section className="area-other"><h2>More cities we serve</h2><div>{Object.entries(places).filter(([slug]) => slug !== city.toLowerCase()).map(([slug, item]) => <Link key={slug} to={`/plumbers/${slug}`}>Plumbers in {item.name} <ArrowRight size={14}/></Link>)}</div></section>
    </div><footer className="area-footer"><Link to="/">Plumbo Kenya</Link><span>Plumbing services, repairs and installations</span></footer>
  </main>;
}
