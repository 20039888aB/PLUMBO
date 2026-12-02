import { FormEvent, useCallback, useEffect, useState } from "react";
import { ArrowRight, Check, Clock3, Droplets, MapPin, MessageCircle, ShieldCheck, Star, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import AccountMenu from "@/components/AccountMenu";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentProfile } from "@/lib/auth";

type Booking = { id: string; service_type: string; urgency: string; address: string; city: string; details: string | null; preferred_date: string; preferred_time: string; status: string; created_at: string; latitude: number | null; longitude: number | null; assigned_plumber_id: string | null };
type Plumber = { full_name: string; phone: string; years_experience: number; bio: string | null; specialties: string[]; city: string; service_area: string };
type TimelineEvent = { id: number; booking_id: string; status: string; created_at: string };
const label: Record<string, string> = { searching_for_plumber: "Finding a plumber", offered: "Plumbers notified", accepted: "Plumber accepted", en_route: "On the way", arrived: "Arrived", service_in_progress: "Service in progress", awaiting_customer_confirmation: "Confirm completion", completed: "Completed", cancelled: "Cancelled", expired: "No plumber available", disputed: "Under review" };

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [plumbers, setPlumbers] = useState<Record<string, Plumber>>({});
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [messages, setMessages] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) return;
    const { data, error: loadError } = await supabase.from("plumbing_bookings").select("*").eq("customer_id", userId).order("created_at", { ascending: false });
    if (loadError) { setError(loadError.message); setLoading(false); return; }
    const rows = (data ?? []) as Booking[];
    setBookings(rows);
    if (rows.length) {
      const ids = rows.map(row => row.id);
      const [{ data: history }, { data: priorReviews }] = await Promise.all([
        supabase.from("plumbing_booking_events").select("id, booking_id, status, created_at").in("booking_id", ids).order("created_at", { ascending: true }),
        supabase.from("feedback").select("booking_id, rating").eq("user_id", userId).eq("category", "review").in("booking_id", ids),
      ]);
      setEvents((history ?? []) as TimelineEvent[]);
      const ratingByBooking: Record<string, number> = {};
      for (const review of priorReviews ?? []) if (review.booking_id) ratingByBooking[review.booking_id] = review.rating;
      setRatings(ratingByBooking);
      setReviewed(Object.keys(ratingByBooking));
      const assigned = rows.filter(row => row.assigned_plumber_id && row.status !== "cancelled");
      const details = await Promise.all(assigned.map(async row => {
        const { data: info } = await supabase.rpc("get_assigned_plumber_details", { p_booking_id: row.id });
        return [row.id, info?.[0] as Plumber | undefined] as const;
      }));
      setPlumbers(Object.fromEntries(details.filter((item): item is readonly [string, Plumber] => Boolean(item[1]))));
    } else { setEvents([]); setPlumbers({}); setReviewed([]); setRatings({}); }
    setLoading(false);
  }, [userId]);

  useEffect(() => { getCurrentProfile().then(({ user, profile }) => { if (!user) navigate("/auth/sign-in", { state: { from: "/dashboard" } }); else if (profile?.account_type === "plumber") navigate("/plumber/dashboard"); else setUserId(user.id); }); }, [navigate]);
  useEffect(() => {
    if (!userId) return;
    void load();
    const channel = supabase.channel(`customer-bookings-${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "plumbing_bookings", filter: `customer_id=eq.${userId}` }, () => { void load(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "user_notifications", filter: `user_id=eq.${userId}` }, () => { void load(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [userId, load]);

  async function transition(id: string, status: string) {
    setBusyId(id); setError("");
    const { error: updateError } = await supabase.rpc("transition_plumbing_booking", { p_booking_id: id, p_status: status });
    if (updateError) setError(updateError.message); else await load();
    setBusyId("");
  }

  async function submitReview(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault(); setBusyId(id); setError("");
    const rating = Number(ratings[id] ?? 5);
    const { error: reviewError } = await supabase.rpc("submit_booking_review", { p_booking_id: id, p_rating: rating, p_message: messages[id] ?? "" });
    if (reviewError) setError(reviewError.message); else { setReviewed(prev => [...prev, id]); setMessages(prev => ({ ...prev, [id]: "" })); }
    setBusyId("");
  }

  return <main className="market-dashboard">
    <header className="market-header"><Link to="/" className="brand"><span className="brand-mark"><Droplets size={22}/></span><span>plum<span>bo</span><small>CUSTOMER DASHBOARD</small></span></Link><div><Link to="/book" className="market-new-request">New request <ArrowRight size={15}/></Link><AccountMenu/></div></header>
    <section className="market-content"><div className="market-heading"><div><div className="eyebrow">YOUR PLUMBO ACCOUNT</div><h1>Service requests</h1><p>Track your plumber, follow booking updates and manage past visits.</p></div><Link to="/book" className="button button-primary">Request a plumber <ArrowRight size={16}/></Link></div>
      {error && <p className="market-error" role="alert">{error}</p>}{loading ? <div className="market-empty"><Clock3/><p>Loading your requests…</p></div> : bookings.length === 0 ? <div className="market-empty"><Droplets/><h2>No requests yet</h2><p>When you book a plumber, live status updates will appear here.</p><Link to="/book" className="button button-primary">Find a plumber <ArrowRight size={15}/></Link></div> : <div className="market-bookings">{bookings.map(booking => { const plumber = plumbers[booking.id]; const map = booking.latitude != null && booking.longitude != null ? `https://www.openstreetmap.org/?mlat=${booking.latitude}&mlon=${booking.longitude}#map=16/${booking.latitude}/${booking.longitude}` : ""; const bookingEvents = events.filter(item => item.booking_id === booking.id); return <article className="market-booking-card" key={booking.id}>
        <div className="market-card-top"><div><span className={`market-status status-${booking.status}`}><span/>{label[booking.status] ?? booking.status}</span><h2>{booking.service_type}</h2><p>{booking.urgency === "emergency" ? "Emergency request" : "Scheduled service"} · {booking.city} · {new Date(`${booking.preferred_date}T00:00:00`).toLocaleDateString()}</p></div><span className="market-reference">#{booking.id.slice(0, 8).toUpperCase()}</span></div>
        {booking.status === "searching_for_plumber" && <div className="market-callout"><Clock3 size={17}/><div><strong>Searching for a nearby plumber</strong><small>Matching happens in the background. We’ll update this request when a plumber is found.</small></div></div>}
        {booking.status === "offered" && <div className="market-callout"><ShieldCheck size={17}/><div><strong>Nearby plumbers have been notified</strong><small>Your precise address stays private until a plumber accepts.</small></div></div>}
        {plumber && <div className="assigned-plumber"><span className="assigned-avatar"><ShieldCheck size={20}/></span><div className="assigned-info"><strong>{plumber.full_name}</strong><small>Verified plumber · {plumber.years_experience} years experience</small><small>{plumber.specialties?.join(" · ") || plumber.service_area}</small></div><a className="assigned-phone" href={`tel:${plumber.phone}`}>Call plumber</a></div>}
        {booking.assigned_plumber_id && booking.latitude != null && map && <a className="customer-location-link" href={map} target="_blank" rel="noreferrer"><MapPin size={15}/> View service location on OpenStreetMap <ArrowRight size={14}/></a>}
        <div className="market-booking-details"><span><strong>Address</strong>{booking.address}</span><span><strong>Requested time</strong>{booking.preferred_time}</span>{booking.details && <span><strong>Issue details</strong>{booking.details}</span>}</div>
        {bookingEvents.length > 0 && <details className="booking-timeline"><summary>Booking activity ({bookingEvents.length})</summary><ol>{bookingEvents.map(event => <li key={event.id}><span className="timeline-dot"/><div><strong>{label[event.status] ?? event.status}</strong><small>{new Date(event.created_at).toLocaleString()}</small></div></li>)}</ol></details>}
        <div className="market-booking-actions">{["searching_for_plumber","offered","accepted"].includes(booking.status) && <button className="cancel-request" disabled={busyId === booking.id} onClick={() => void transition(booking.id,"cancelled")}><X size={15}/> Cancel request</button>}{booking.status === "awaiting_customer_confirmation" && <button className="confirm-service" disabled={busyId === booking.id} onClick={() => void transition(booking.id,"completed")}><Check size={15}/> Confirm service complete</button>}{booking.status === "completed" && !reviewed.includes(booking.id) && <form className="booking-review-form" onSubmit={event => void submitReview(event, booking.id)}><label>Rate your plumber<select value={ratings[booking.id] ?? 5} onChange={event => setRatings(prev => ({ ...prev, [booking.id]: Number(event.target.value) }))}><option value="5">★★★★★ · Excellent</option><option value="4">★★★★ · Good</option><option value="3">★★★ · Okay</option><option value="2">★★ · Needs work</option><option value="1">★ · Poor</option></select></label><label>Review<textarea required minLength={5} maxLength={2000} value={messages[booking.id] ?? ""} onChange={event => setMessages(prev => ({ ...prev, [booking.id]: event.target.value }))} placeholder="Share your experience…"/></label><button className="confirm-service" disabled={busyId === booking.id}><Star size={14}/> Submit review</button></form>}{reviewed.includes(booking.id) && <p className="review-submitted"><Check size={15}/> Thanks for reviewing your plumber.</p>}</div>
      </article>; })}</div>}
      <div className="market-help"><MessageCircle size={17}/><span>Need help with a service request?</span><Link to="/feedback">Contact Plumbo support <ArrowRight size={14}/></Link></div>
    </section>
  </main>;
}
