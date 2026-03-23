import Link from 'next/link';
import { DiaryEntry } from '@/lib/types';
import { colorMap } from '@/lib/colors';
import { formatDateTime } from '@/lib/utils';

export function EntryCard({ entry }: { entry: DiaryEntry }) {
  const photo = entry.photos?.find((p) => p.image_url)?.image_url;
  const hex = colorMap[entry.mood_color];

  // グラデーション背景: 写真なし時の気分色プレースホルダ
  // → 透明度を変えた2ストップで奥行き感を表現
  const placeholderBg = `linear-gradient(160deg, ${hex}ff 0%, ${hex}99 100%)`;

  return (
    <Link href={`/entry/${entry.id}`} className="card">
      {/* ── 画像エリア ───────────────────────────────── */}
      <div
        className="cardImageWrap"
        style={{ background: placeholderBg }}
      >
        {photo && (
          <img src={photo} alt={entry.title} className="cardImage" />
        )}
      </div>

      {/* ── テキストエリア ───────────────────────────── */}
      <div className="cardBody">
        {/* 日時 + 気分色ドット */}
        <div className="cardMeta">
          <span className="timeTag">{formatDateTime(entry.created_at)}</span>
          <span
            className="colorDot"
            style={{ background: hex }}
            aria-hidden="true"
          />
        </div>

        {/* タイトル（最大2行） */}
        <h3>{entry.title}</h3>

        {/* 本文抜粋（最大2行） */}
        <p className="cardExcerpt">{entry.body}</p>

        {/* やりたいこと（あれば） */}
        {entry.wants_to_do && (
          <div className="subtleBox">
            <strong>やりたいこと</strong>
            <span>{entry.wants_to_do}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
