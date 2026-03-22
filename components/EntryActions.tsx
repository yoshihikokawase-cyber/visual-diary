'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

type Phase = 'idle' | 'confirming' | 'deleting';

type Props = {
  entryId: string;
  editHref: string;
};

export function EntryActions({ entryId, editHref }: Props) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>('idle');

  function openConfirm() {
    console.log('[EntryActions] open delete confirm');
    setPhase('confirming');
  }

  function cancel() {
    setPhase('idle');
  }

  async function executeDelete() {
    console.log('[EntryActions] delete confirmed');
    setPhase('deleting');

    // 1. diary_photos（子テーブル）を先に削除
    console.log('[EntryActions] deleting diary_photos...');
    const { error: photosError } = await supabase
      .from('diary_photos')
      .delete()
      .eq('entry_id', entryId);

    if (photosError) {
      console.error('[EntryActions] diary_photos 削除エラー:', photosError);
      alert('削除に失敗しました（写真）: ' + photosError.message);
      setPhase('idle');
      return;
    }
    console.log('[EntryActions] diary_photos deleted');

    // 2. diary_entries（親テーブル）を削除
    console.log('[EntryActions] deleting diary_entries...');
    const { error: entryError } = await supabase
      .from('diary_entries')
      .delete()
      .eq('id', entryId);

    if (entryError) {
      console.error('[EntryActions] diary_entries 削除エラー:', entryError);
      alert('削除に失敗しました（日記）: ' + entryError.message);
      setPhase('idle');
      return;
    }
    console.log('[EntryActions] diary_entries deleted');

    // 3. 一覧へ戻る
    console.log('[EntryActions] redirecting to home');
    router.push('/');
    router.refresh();
  }

  // ── 確認 / 削除中フェーズ ──────────────────────────────
  if (phase === 'confirming' || phase === 'deleting') {
    return (
      <div className="deleteConfirmBox">
        <p className="deleteConfirmText">この記録を削除しますか？</p>
        <div className="deleteConfirmButtons">
          <button
            type="button"
            className="cancelButton"
            onClick={cancel}
            disabled={phase === 'deleting'}
          >
            キャンセル
          </button>
          <button
            type="button"
            className="dangerButton"
            onClick={executeDelete}
            disabled={phase === 'deleting'}
          >
            {phase === 'deleting' ? '削除中...' : '削除する'}
          </button>
        </div>
      </div>
    );
  }

  // ── 通常フェーズ ────────────────────────────────────────
  return (
    <div className="detailActions">
      <Link href={editHref} className="editButton">
        編集
      </Link>
      <button
        type="button"
        className="dangerButton"
        onClick={openConfirm}
      >
        削除
      </button>
    </div>
  );
}
