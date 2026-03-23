# Claude Code 実装プロンプト

あなたは上級フルスタックエンジニアです。以下の要件で、Next.js 14 App Router + TypeScript + Supabase を使って、MVPを実装してください。

## プロダクト概要
- アプリ名: Visual Diary
- コンセプト: 日々の気分と瞬間を、色と写真で記録し、1冊の本として残すアプリ
- トーン: シンプル、静か、可愛い、雑貨/文具/アート感、余計な会話UIなし
- 禁止事項: 「今日の気分はどう？」などの語りかけ、AIフィードバック、励まし文、分析文

## 必須機能
1. ギャラリー画面
   - 写真が主役
   - 各カードに写真、色、タイトル、本文抜粋、やりたいことを表示
2. 新規作成画面
   - 日付
   - 気分を色パレットで選択
   - タイトル
   - 本文
   - やりたいこと
   - 写真アップロード 1〜3枚
3. 詳細画面
   - 大きい写真
   - 選択した色
   - タイトル
   - 本文
   - やりたいこと
4. カレンダー画面
   - 日付と色で一覧表示
5. 本画面
   - 月ごとにまとめて表示
   - その月の記録件数がわかる

## 技術要件
- Next.js 14 App Router
- TypeScript
- Supabase Database + Storage
- スマホファースト
- Server Components を基本に使う
- 新規作成だけ Client Component で可

## データ設計
### diary_entries
- id: uuid PK
- entry_date: date
- mood_color: text enum-like
- title: varchar(80)
- body: text
- wants_to_do: text nullable
- created_at: timestamptz
- updated_at: timestamptz

### diary_photos
- id: uuid PK
- entry_id: uuid FK -> diary_entries.id
- image_url: text
- sort_order: int
- created_at: timestamptz

## 色パレット
- blush #F5C7D3
- cream #F4E8C1
- mint #D7EEDF
- sky #D8E7F7
- lavender #E4DDF4
- bluegray #C7D1DB
- peach #F8D7C4

## UI要件
- 白系の背景
- くすみパステル
- 余白多め
- カードUI
- 丸みのある角
- 下部固定タブ: ギャラリー / カレンダー / 本
- 新規作成ボタンは右上
- 本一覧は本棚のような雰囲気

## 実装ルール
- わかりやすいコンポーネント分割
- 型をちゃんと作る
- 画面ごとに責務を分ける
- CSSは globals.css でも modules でもよいが、見た目を整えること
- ダミーデータは使わず Supabase 接続前提で実装
- 画像がない場合も破綻しないUIにする

## 出力してほしいもの
1. ディレクトリ構成
2. 実装ファイル全文
3. Supabase用 SQL
4. `.env.local` の例
5. 実行手順

既存の雰囲気は「日記アプリ」より「静かな作品集」。
読みやすさと美しさを最優先にしてください。
