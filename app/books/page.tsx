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

function parseYearMonth(ym: string): { year: string; monthLabel: string } {
  const [y, m] = ym.split('-');
  return { year: y, monthLabel: `${parseInt(m)}月` };
}

export default async function BooksPage() {
  const entries = await getEntries();

  const groups: [string, DiaryEntry[]][] = Object.entries(
    entries.reduce<Record<string, DiaryEntry[]>>((acc, entry) => {
      const key = entry.entry_date.slice(0, 7);
      acc[key] ||= [];
      acc[key].push(entry);
      return acc;
    }, {})
  ).sort(([a], [b]) => b.localeCompare(a));

  return (
    <section>
      <div className="pageHeader">
        <h1>本</h1>
        <p>月ごとにまとめた記録。</p>
      </div>

      {groups.length === 0 && (
        <div className="emptyState">
          <p>まだ記録がありません。</p>
          <p>右上の ＋ から、はじめての日記を書きましょう。</p>
        </div>
      )}

      <div className="bookGrid">
        {groups.map(([month, group]) => {
          const { year, monthLabel } = parseYearMonth(month);
          const dominantHex = colorMap[group[0].mood_color];

          // 月に登場したユニークな気分色 → カバー底辺の帯に使用
          const uniqueColors = [
            ...new Set(group.map((e) => colorMap[e.mood_color])),
          ].slice(0, 6);

          return (
            <div key={month} className="bookCover">

              {/* ══ カバーアート（表紙）════════════════════════
                  月タイトルを表紙に配置 = 実際の本のように「書名が表紙にある」
                  ═════════════════════════════════════════════ */}
              <div
                className="bookCoverTop"
                style={{ background: dominantHex }}
              >
                {/* 件数バッジ（右上・控えめに） */}
                <span className="bookCountBadge">{group.length}件</span>

                {/* 月タイトル（表紙の中央下 = 書名ポジション） */}
                <div className="bookCoverTitle">
                  <span className="bookCoverYear">{year}</span>
                  <span className="bookCoverMonth">{monthLabel}</span>
                </div>

                {/* カラー帯（カバー最下部 = しおり/背表紙感） */}
                <div className="bookColorStrip" aria-hidden="true">
                  {uniqueColors.map((color, i) => (
                    <span key={i} style={{ background: color }} />
                  ))}
                </div>
              </div>

              {/* ══ 目次エリア（裏側・内側のイメージ）════════ */}
              <div className="bookCoverBottom">
                <div className="bookTitles">
                  {group.slice(0, 3).map((entry) => (
                    <Link
                      key={entry.id}
                      href={`/entry/${entry.id}`}
                      className="bookTitleLink"
                    >
                      {entry.title}
                    </Link>
                  ))}
                  {group.length > 3 && (
                    <span className="bookMore">
                      + {group.length - 3}件
                    </span>
                  )}
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </section>
  );
}
