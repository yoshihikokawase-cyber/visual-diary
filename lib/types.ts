export type MoodColor =
  | 'blush'
  | 'cream'
  | 'mint'
  | 'sky'
  | 'lavender'
  | 'bluegray'
  | 'peach';

export type DiaryEntry = {
  id: string;
  entry_date: string;
  mood_color: MoodColor;
  title: string;
  body: string;
  wants_to_do: string | null;
  created_at: string;
  updated_at: string;
  photos?: DiaryPhoto[];
};

export type DiaryPhoto = {
  id: string;
  entry_id: string;
  image_url: string;
  sort_order: number;
  created_at: string;
};
