import { getThisWeekEvents } from '@/lib/seoul';

export default async function Home() {
  const events = await getThisWeekEvents();

  return (
    <main className="p-6">
      <h1>이번 주 행사 {events.length}개</h1>
      <ul>
        {events.slice(0, 5).map((event) => (
          <li key={event.id}>{event.title} · {event.period}</li>
        ))}
      </ul>
    </main>
  );
}