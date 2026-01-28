import EventCard from "@/components/EventCard"
import ExploreBtn from "@/components/ExploreBtn"
import type { IEvent } from "@/database"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const Home = async () => {
  let events = [];

  try {
    const response = await fetch(`${BASE_URL}/api/events`);
    if (response.ok) {
      const data = await response.json();
      events = data.events ?? [];
    }
  } catch (error) {
    console.error('Failed to fetch events:', error);
  }

  return (
    <section>
      <h1 className="text-center">The Hub For Every Dev Event You Shouldn't Miss</h1>
      <p className="text-center mt-5">Conferences, Hackathons, Meetups, Webinars, all in one place</p>

      <ExploreBtn />

      <div className="mt-20 space-y-7">

        <h3>Featured Events</h3>
        <ul className="events">
          {events && events.length > 0 && events.map((event: IEvent) => (
            <li key={event.title}>
              <EventCard {...event} />
            </li>
          ))}
        </ul>
      </div>
    </section>

  )
}

export default Home