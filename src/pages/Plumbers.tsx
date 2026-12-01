import { useEffect, useState } from "react";
import { BadgeCheck, Droplets, MapPin, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

type Plumber = { id: string; city: string; service_area: string; specialties: string[]; years_experience: number; bio: string };

const plumberImages = [
  "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=900&q=85",
];

export default function Plumbers() {
  const [items, setItems] = useState<Plumber[]>([]);
  useEffect(() => {
    supabase.from("plumber_profiles").select("id, city, service_area, specialties, years_experience, bio").eq("verification_status", "approved").order("created_at", { ascending: false }).then(({ data }) => setItems(data ?? []));
  }, []);

  return <main className="directory-page"><header className="feedback-nav"><Link className="brand" to="/"><span className="brand-mark"><Droplets size={22}/></span><span>plum<span>bo</span><small>VERIFIED PLUMBERS</small></span></Link><Link to="/" className="text-link">Back home</Link></header><section className="directory-hero"><div className="eyebrow"><ShieldCheck size={15}/> VERIFIED PLUMBER DIRECTORY</div><h1>Meet the people<br/><em>you can trust.</em></h1><p>Only approved Plumbo plumber profiles appear here. Choose a service team by city and specialty, then send a request.</p></section><section className="directory-grid">{items.length === 0 ? <div className="empty-directory"><BadgeCheck size={26}/><h2>More verified pros are joining soon.</h2><p>Submit a booking request and our team will help match you with an approved plumber.</p><Link className="button button-primary" to="/book">Request a plumber</Link></div> : items.map((item, index) => <article className="plumber-card" key={item.id}><img className="plumber-photo" src={plumberImages[index % plumberImages.length]} alt={`Plumbo plumber serving ${item.city}`} loading="lazy"/><div className="plumber-card-content"><span className="verified-badge"><BadgeCheck size={15}/> Verified Plumbo pro</span><h2>{item.city}</h2><p className="plumber-meta"><MapPin size={14}/> {item.service_area} · {item.years_experience} years experience</p><p>{item.bio}</p><div className="specialty-list">{item.specialties.map(s => <span key={s}>{s}</span>)}</div><Link className="text-link" to={`/book?city=${encodeURIComponent(item.city)}`}>Request this type of help</Link></div></article>)}</section></main>;
}
