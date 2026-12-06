export type StoryFormat = 'truyen_chu' | 'truyen_tranh';

export type StoryGenre =
  | 'Tiên Hiệp / Huyền Huyễn'
  | 'Ngôn Tình / Lãng Mạn'
  | 'Hành Động / Phiêu Lưu';

export type TranslationLanguage =
  | 'English'
  | 'Tiếng Việt'
  | '中文'
  | '한국어'
  | '日本語'
  | 'Español'
  | 'Français';

export type TabKey = 'kham_pha' | 'tu_sach' | 'sang_tac' | 'vi' | 'ho_so';

export interface StoryChapter {
  id: string;
  number: number;
  title: string;
  inkCost: number; // 0 = free
  mintedCount: number;
  maxMintSupply: number;
  publishedAt: string;
  paragraphs?: string[];
  translations?: Partial<Record<TranslationLanguage, { title: string; paragraphs: string[] }>>;
  panels?: {
    caption: string;
    sceneType: 'mountain' | 'duel' | 'pavilion' | 'lantern';
    dialogue: string;
  }[];
}

export interface Story {
  id: string;
  title: string;
  author: string;
  authorWallet: string;
  format: StoryFormat;
  genre: StoryGenre;
  languages: TranslationLanguage[];
  summary: string;
  stakedInk: number;
  reads: number;
  apyPercent: number;
  status: 'Đang ra' | 'Hoàn thành';
  coverVariant: 'crimson_peak' | 'bamboo_moon' | 'jade_sword' | 'lotus_scroll' | 'ink_phoenix' | 'azure_sea';
  sealText: string;
  chapters: StoryChapter[];
}

export interface TransactionRecord {
  id: string;
  type: 'faucet' | 'stake' | 'unstake' | 'unlock' | 'tip' | 'publish';
  label: string;
  amountInk: number;
  timestamp: string;
  txHash: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
}
