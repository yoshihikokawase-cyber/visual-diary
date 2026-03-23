'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export function DeleteButton({ entryId }: { entryId: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    console.log('[DeleteButton] delete clicked / entryId:', entryId);

    const ok = window.confirm('この日記を削除しますか？\nこの操作は元に戻せません。');
    console.log('[DeleteButton] confirm result:', ok);
    if (!ok) return;

    setDeleting(true);

    // --- 1. diary_photos（子テーブル）を先に削除 ---
    console.log('[DeleteButton] deleting diary_photos...');
    const { error: photosError } = await supabase
      .from('diary_photos')
      .delete()
      .eq('entry_id', entryId);

    if (photosError) {
      console.error('[DeleteButton] diary_photos 削除エラー:', photosError);
      alert('削除に失敗しました（写真）: ' + photosError.message);
      setDeleting(false);
      return;
    }
    console.log('[DeleteButton] diary_photos deleted');

    // --- 2. diary_entries（親テーブル）を削除 ---
    console.log('[DeleteButton] deleting diary_entries...');
    const { error: entryError } = await supabase
      .from('diary_entries')
      .delete()
      .eq('id', entryId);

    if (entryError) {
      console.error('[DeleteButton] diary_entries 削除エラー:', entryError);
      alert('削除に失敗しました（日記）: ' + entryError.message);
      setDeleting(false);
      return;
    }
    console.log('[DeleteButton] diary_entries deleted');

    // --- 3. 一覧へ戻る ---
    console.log('[DeleteButton] redirecting to home');
    router.push('/');
    router.refresh();
  }

  return (
    <button
      type="button"
      className="dangerButton"
      onClick={handleDelete}
      disabled={deleting}
    >
      {deleting ? '削除中...' : '削除'}
    </button>
  );
}
