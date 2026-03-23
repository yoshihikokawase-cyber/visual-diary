import { EntryCard } from '@/components/EntryCard';
import { supabase } from '@/lib/supabase';
import { DiaryEntry, DiaryPhoto } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function getEntries(): Promise<DiaryEntry[]> {
  const { data: entries, error: entriesError } = await supabase
    .from('diary_entries')
    .select('*')
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (entriesError) {
    console.error('[getEntries] diary_entries エラー:', entriesError);
    return [];
  }

  if (!entries?.length) return [];

  const { data: photos, error: photosError } = await supabase
    .from('diary_photos')
    .select('*')
    .in('entry_id', entries.map((e) => e.id))
    .order('sort_order', { ascending: true });

  if (photosError) {
    console.error('[getEntries] diary_photos エラー:', photosError);
  }

  const photosByEntry = (photos ?? []).reduce<Record<string, DiaryPhoto[]>>(
    (acc, photo) => {
      acc[photo.entry_id] ||= [];
      acc[photo.entry_id].push(photo);
      return acc;
    },
    {}
  );

  return entries.map((entry) => ({
    ...entry,
    photos: photosByEntry[entry.id] ?? [],
  })) as DiaryEntry[];
}

export default async function HomePage() {
  const entries = await getEntries();

  return (
    <section>
      <div className="pageHeader">
        <h1>ギャラリー</h1>
        <p>
          {entries.length > 0
            ? `${entries.length}件の記録`
            : '写真と色で、日々を静かに残す。'}
        </p>
      </div>

      {entries.length === 0 ? (
        <div className="emptyState">
          <p>まだ記録がありません。</p>
          <p>右上の ＋ から、はじめての日記を書きましょう。</p>
        </div>
      ) : (
        <div className="grid">
          {entries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </section>
  );
}
