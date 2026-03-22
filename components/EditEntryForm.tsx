'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { moodPalette } from '@/lib/colors';
import { DiaryEntry, MoodColor } from '@/lib/types';

export function EditEntryForm({ entry }: { entry: DiaryEntry }) {
  const router = useRouter();
  const [entryDate, setEntryDate] = useState(entry.entry_date);
  const [moodColor, setMoodColor] = useState<MoodColor>(entry.mood_color);
  const [title, setTitle] = useState(entry.title);
  const [body, setBody] = useState(entry.body);
  const [wantsToDo, setWantsToDo] = useState(entry.wants_to_do ?? '');
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const { error } = await supabase
      .from('diary_entries')
      .update({
        entry_date: entryDate,
        mood_color: moodColor,
        title,
        body,
        wants_to_do: wantsToDo || null,
      })
      .eq('id', entry.id);

    if (error) {
      console.error('更新エラー:', error);
      alert('保存に失敗しました');
      setSaving(false);
      return;
    }

    router.push(`/entry/${entry.id}`);
    router.refresh();
  }

  return (
    <section>
      <div className="pageHeader">
        <h1>編集</h1>
      </div>

      <form className="form" onSubmit={onSubmit}>
        <label>
          <span>日付</span>
          <input
            type="date"
            value={entryDate}
            onChange={(e) => setEntryDate(e.target.value)}
            required
          />
        </label>

        <div>
          <span className="fieldLabel">気分の色</span>
          <div className="palette">
            {moodPalette.map((color) => (
              <button
                type="button"
                key={color.key}
                aria-label={color.label}
                className={moodColor === color.key ? 'swatch selected' : 'swatch'}
                style={{ background: color.hex }}
                onClick={() => setMoodColor(color.key)}
              />
            ))}
          </div>
        </div>

        <label>
          <span>タイトル</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
            required
          />
        </label>

        <label>
          <span>本文</span>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={8}
            required
          />
        </label>

        <label>
          <span>やりたいこと</span>
          <textarea
            value={wantsToDo}
            onChange={(e) => setWantsToDo(e.target.value)}
            rows={3}
          />
        </label>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            className="editButton"
            onClick={() => router.back()}
          >
            キャンセル
          </button>
          <button
            className="primaryButton"
            type="submit"
            disabled={saving}
            style={{ flex: 1 }}
          >
            {saving ? '保存中...' : '保存する'}
          </button>
        </div>
      </form>
    </section>
  );
}
