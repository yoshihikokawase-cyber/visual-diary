'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { moodPalette } from '@/lib/colors';
import { MoodColor } from '@/lib/types';

export default function NewEntryPage() {
  const router = useRouter();
  const [entryDate, setEntryDate] = useState(new Date().toISOString().slice(0, 10));
  const [moodColor, setMoodColor] = useState<MoodColor>('blush');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [wantsToDo, setWantsToDo] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    // ── 1. diary_entries に保存 ────────────────────────────
    console.log('[1] diary_entries insert 開始');

    const { data: inserted, error: entryError } = await supabase
      .from('diary_entries')
      .insert({
        entry_date: entryDate,
        mood_color: moodColor,
        title,
        body,
        wants_to_do: wantsToDo || null
      })
      .select()
      .single();

    if (entryError || !inserted) {
      console.error('[1] diary_entries insert エラー:', entryError);
      alert(`日記の保存に失敗しました: ${entryError?.message ?? '不明なエラー'}`);
      setSaving(false);
      return;
    }

    console.log('[1] diary_entries insert 成功 id:', inserted.id);

    // ── 2. 写真をアップロード ────────────────────────────
    console.log('[2] 写真枚数:', files?.length ?? 0);

    if (files?.length) {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const ext = file.name.split('.').pop() ?? 'jpg';
        const filePath = `${inserted.id}/${Date.now()}-${i}.${ext}`;

        console.log(`[2-${i + 1}] ── ${i + 1}枚目 処理開始 ──`);
        console.log(`[2-${i + 1}] ファイル名:`, file.name);
        console.log(`[2-${i + 1}] サイズ:`, file.size, 'bytes');
        console.log(`[2-${i + 1}] MIMEタイプ:`, file.type);
        console.log(`[2-${i + 1}] filePath:`, filePath);

        try {
          // upload
          const upload = await supabase.storage.from('diary-photos').upload(filePath, file);

          console.log(`[2-${i + 1}] upload 戻り値:`, upload);

          if (upload.error) {
            console.error(`[2-${i + 1}] 画像アップロード失敗:`, upload.error);
            alert(`画像アップロード失敗: ${file.name}\n${upload.error.message}`);
            continue;
          }

          console.log(`[2-${i + 1}] upload 成功 path:`, upload.data?.path);

          // public URL を取得
          const { data: urlData } = supabase.storage.from('diary-photos').getPublicUrl(filePath);
          console.log(`[2-${i + 1}] publicUrl:`, urlData.publicUrl);

          // diary_photos に保存
          console.log(`[2-${i + 1}] diary_photos insert 開始`);

          const { data: photoInserted, error: photoError } = await supabase
            .from('diary_photos')
            .insert({
              entry_id: inserted.id,
              image_url: urlData.publicUrl,
              sort_order: i
            })
            .select()
            .single();

          if (photoError) {
            console.error(`[2-${i + 1}] 写真情報の保存失敗:`, photoError);
            alert(`写真情報の保存失敗: ${file.name}\n${photoError.message}`);
          } else {
            console.log(`[2-${i + 1}] diary_photos insert 成功:`, photoInserted);
          }
        } catch (err) {
          console.error(`[2-${i + 1}] 予期しないエラー:`, err);
          alert(`予期しないエラーが発生しました: ${file.name}\n${String(err)}`);
        }
      }
    }

    console.log('[3] 保存完了 → ギャラリーへ移動');
    router.push('/');
    router.refresh();
  }

  return (
    <section>
      <div className="pageHeader">
        <h1>新規作成</h1>
      </div>

      <form className="form" onSubmit={onSubmit}>
        <label>
          <span>日付</span>
          <input type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} required />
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
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} required />
        </label>

        <label>
          <span>本文</span>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} required />
        </label>

        <label>
          <span>やりたいこと</span>
          <textarea value={wantsToDo} onChange={(e) => setWantsToDo(e.target.value)} rows={3} />
        </label>

        <label>
          <span>写真（最大3枚）</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              const selected = e.target.files;
              if (selected && selected.length > 3) {
                alert('写真は最大3枚まで選択できます');
                e.target.value = '';
                return;
              }
              setFiles(selected);
            }}
          />
        </label>

        <button className="primaryButton" type="submit" disabled={saving}>
          {saving ? '保存中...' : '保存'}
        </button>
      </form>
    </section>
  );
}
