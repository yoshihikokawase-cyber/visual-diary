import { supabase } from '@/lib/supabase';
import { DiaryEntry, DiaryPhoto } from '@/lib/types';
import { colorMap } from '@/lib/colors';
import { formatDateTime } from '@/lib/utils';
import { EntryActions } from '@/components/EntryActions';

async function getEntry(id: string): Promise<DiaryEntry | null> {
  const { data, error } = await supabase
    .from('diary_entries')
    .select('*, photos:diary_photos(*)')
    .eq('id', id)
    .single();

  if (error) {
    console.error('diary_entries 取得エラー:', error);
    return null;
  }

  return data as DiaryEntry;
}

function PhotoGallery({
  photos,
  title,
  moodColor,
}: {
  photos: DiaryPhoto[];
  title: string;
  moodColor: string;
}) {
  const valid = photos
    .filter((p) => p.image_url)
    .sort((a, b) => a.sort_order - b.sort_order);

  const [first, ...rest] = valid;

  return (
    <div>
      <div className="detailHero" style={{ background: moodColor }}>
        {first && (
          <img src={first.image_url} alt={title} className="detailImage" />
        )}
      </div>
      {rest.length > 0 && (
        <div className="detailPhotoGrid">
          {rest.map((photo) => (
            <img
              key={photo.id}
              src={photo.image_url}
              alt={title}
              className="detailSubImage"
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default async function EntryDetailPage({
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

  const photos = entry.photos ?? [];

  return (
    <article className="detailCard">
      <PhotoGallery
        photos={photos}
        title={entry.title}
        moodColor={colorMap[entry.mood_color]}
      />

      <div className="detailContent">
        <div className="cardMeta">
          <span className="timeTag">{formatDateTime(entry.created_at)}</span>
          <span
            className="colorDot large"
            style={{ background: colorMap[entry.mood_color] }}
          />
        </div>

        <h1>{entry.title}</h1>

        <p className="bodyText">{entry.body}</p>

        {entry.wants_to_do && (
          <section className="subtleBox block" style={{ marginTop: '20px' }}>
            <strong>やりたいこと</strong>
            <p>{entry.wants_to_do}</p>
          </section>
        )}

        <div className="detailTimestamps">
          <span>作成: {formatDateTime(entry.created_at)}</span>
          {entry.updated_at !== entry.created_at && (
            <span>更新: {formatDateTime(entry.updated_at)}</span>
          )}
        </div>

        {/* Client Component: 編集リンク + 削除確認UI を一体管理 */}
        <EntryActions
          entryId={entry.id}
          editHref={`/entry/${entry.id}/edit`}
        />
      </div>
    </article>
  );
}
