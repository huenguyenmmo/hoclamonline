export type SoundCategorySlug =
  | 'all'
  | 'thinh-hanh'
  | 'asmr'
  | 'luot-chuyen-canh'
  | 'hai-huoc-meme'
  | 'kinh-doanh'
  | 'cong-nghe-ui'
  | 'dien-anh-kinh-di'
  | 'thien-nhien-doi-song'
  | 'nhac-nen-loop';

export type SoundFormat = 'MP3' | 'WAV';
export type SoundStatus = 'public' | 'hidden';
export type SoundIntensity = 'nhe-nhang' | 'vua-phai' | 'manh-me';

export interface SoundEffectItem {
  id: string;                 // SFX-001 .. SFX-300
  orderIndex: number;         // 1 .. 300
  name: string;               // Tên tiếng Việt
  englishName: string;        // Tên tiếng Anh
  category: Exclude<SoundCategorySlug, 'all'>;
  categoryLabel: string;
  subcategory: string;        // Tên nhóm trong 20 nhóm
  groupNumber: number;        // 1 .. 20
  description: string;
  tags: string[];             // Từ khóa tìm kiếm (Việt + Anh)
  durationSeconds: number | null; // Null nếu chưa gắn file âm thanh
  audioUrl: string | null;    // URL stream/storage thật hoặc null nếu chưa có file
  storagePath?: string | null;
  format: SoundFormat;
  fileSize?: number;
  mimeType?: string;
  isLoop: boolean;            // Có/không
  license: string;            // Quyền sử dụng
  sourceName?: string;
  downloads: number;
  favorites: number;
  plays: number;
  status: SoundStatus;        // public | hidden
  // Metadata cho AI tìm kiếm thông minh
  mood: string;               // hào-hứng, hồi-hộp, vui-nhộn, thư-giãn, kịch-tính, rùng-rợn, tự-nhiên, chuyên-nghiệp
  contextSetting: string;     // studio, gia-đình, văn-phòng, thiên-nhiên, thành-phố, công-trường, game, kinh-doanh
  soundObject: string;        // cửa, nước, tiền, máy-móc, bàn-phím, kim-loại, gió, chuông, vũ-khí...
  intensity: SoundIntensity;
  videoStyles: string[];      // tiktok, quang-cao, bat-dong-san, ai, youtube, phim-ngan, hoat-hinh, giao-duc
  waveformPeaks: number[];    // 48 giá trị chuẩn hóa [12..100]
  createdAt: string;
  updatedAt: string;
}

export interface SoundGroupInfo {
  groupNumber: number;
  code: string;
  name: string;
  englishName: string;
  category: Exclude<SoundCategorySlug, 'all'>;
  description: string;
}

export interface SoundCollection {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  iconName: string;
  accentColor: string;
  videoStyle: string;
  soundIds: string[];
}

export interface AISearchFilters {
  mood?: string;
  contextSetting?: string;
  soundObject?: string;
  durationRange?: 'all' | 'under1' | '1to3' | '3to5' | 'over5';
  intensity?: string;
  videoStyle?: string;
  readyOnly?: boolean;
}

export interface AISearchMatch {
  sound: SoundEffectItem;
  score: number;
  reasons: string[];
}

export interface AISearchResponse {
  query: string;
  matches: AISearchMatch[];
  suggestedKeywords: string[];
  extractedConcepts: string[];
  hasExactMatch: boolean;
}

export interface ScriptSceneMatch {
  sceneLabel: string;
  sceneContent: string;
  neededSoundsSummary: string;
  suggestedSounds: {
    sound: SoundEffectItem;
    reason: string;
  }[];
}
