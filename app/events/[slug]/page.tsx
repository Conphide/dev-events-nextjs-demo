import { notFound } from "next/navigation";
import Image from "next/image";
import BookEvent from "@/components/BookEvent"

const EventDetailItem = ({ icon, alt, label }: { icon: string; alt: string; label: string; }) => (
  <div className="flex flex-row gap-2 items-center">
    <Image src={icon} alt={alt} width={17} height={17} />
    <p>{label}</p>
  </div>
)

function safeJsonParse<T>(s: string | undefined, fallback: T): T {
  if (!s) return fallback;
  try {
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
}

const EventAgenda = ({ agendaItems }: { agendaItems: string[]; }) => (
  <div className="agenda">
    <h2>Agenda</h2>

    <ul>
      {agendaItems.map((item) => (
        <li key={item}>
          {item}
        </li>
      ))}
    </ul>
  </div>
)

const EventTags = ({ tags }: { tags: string[] }) => (
  <div className="flex flex-row flex-wrap gap-1.5">
    {tags.map((tag) =>
      <div className="pill" key={tag}>{tag}</div>
    )}
  </div>
)

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const EventDetailsPage = async ({ params }: { params: Promise<{ slug: string }> }) => {

  const { slug } = await params;

  let success = false;
  let event = null;

  try {
    const request = await fetch(`${BASE_URL}/api/events/${slug}`);
    if (!request.ok) return notFound();
    const data = await request.json();
    success = data.success;
    event = data.data;
  } catch (error) {
    console.error('Failed to fetch event:', error);
    return notFound();
  }

  if (!success || !event) return notFound();

  return (
    <section id="event">
      <div className="header">
        <h1>Event Description</h1>
        <p>{event.description}</p>
      </div>

      <div className="details">
        { }
        <div className="content">
          <Image className="banner" src={event.image} alt="Event Banner" height={800} width={800} />

          <section className="flex-col-gap-2">
            <h2>Overview</h2>
            <p>{event.overview}</p>
          </section>

          <section className="flex-col-gap-2">
            <h2>Details</h2>
            <EventDetailItem icon="/icons/calendar.svg" alt=" calendar" label={event.date} />
            <EventDetailItem icon="/icons/clock.svg" alt=" clock" label={event.time} />
            <EventDetailItem icon="/icons/pin.svg" alt=" pin" label={event.location} />
            <EventDetailItem icon="/icons/mode.svg" alt=" mode" label={event.mode.charAt(0).toUpperCase() + event.mode.slice(1)} />
            <EventDetailItem icon="/icons/audience.svg" alt=" audience" label={event.audience} />
          </section>

          <EventAgenda agendaItems={safeJsonParse<string[]>(event.agenda?.[0], [])} />

          <section className="flex-col-gap-2">
            <h2>About the Organizer</h2>
            <p>{event.organizer}</p>
          </section>

          <EventTags tags={safeJsonParse<string[]>(event.tags?.[0], [])} />
        </div>

        { }
        <aside className="booking">
          <div className="signup-card">
            <h2>Book Your Spot</h2>
            <p className="text-sm">Book Your Spot!</p>

            <BookEvent />
          </div>
        </aside>
      </div>
    </section>
  )
}

export default EventDetailsPage