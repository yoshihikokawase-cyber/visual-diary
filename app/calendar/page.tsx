import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { DiaryEntry } from '@/lib/types';
import { colorMap } from '@/lib/colors';

export const dynamic = 'force-dynamic';

async function getEntries(): Promise<DiaryEntry[]> {
  const { data } = await supabase
    .from('diary_entries')
    .select('*')
    .order('entry_date', { ascending: false });

  return (data ?? []) as DiaryEntry[];
}

export default async function CalendarPage() {
  const entries = await getEntries();

  return (
    <section>
      <div className="pageHeader">
        <h1>カレンダー</h1>
      </div>
      <div className="calendarList">
        {entries.map((entry) => (
          <Link key={entry.id} href={`/entry/${entry.id}`} className="calendarRow">
            <span>{entry.entry_date}</span>
            <span className="colorDot large" style={{ background: colorMap[entry.mood_color] }} />
            <span>{entry.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
