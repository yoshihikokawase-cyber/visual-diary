import { supabase } from '@/lib/supabase';
import { DiaryEntry } from '@/lib/types';
import { EditEntryForm } from '@/components/EditEntryForm';

async function getEntry(id: string): Promise<DiaryEntry | null> {
  const { data, error } = await supabase
    .from('diary_entries')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return null;
  return data as DiaryEntry;
}

export default async function EditEntryPage({
  params,
}: {
  params: { id: string };
}) {
  const entry = await getEntry(params.id);

  if (!entry) {
    return (
      <div style={{ padding: '40px', color: 'var(--muted)' }}>
        見つかりませんでした。
      </div>
    );
  }

  return <EditEntryForm entry={entry} />;
}
