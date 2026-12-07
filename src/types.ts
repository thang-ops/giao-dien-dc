export type StoryFormat = 'truyen_chu' | 'truyen_tranh';

export type StoryGenre =
  | 'Tiên Hiệp / Huyền Huyễn'
  | 'Ngôn Tình / Lãng Mạn'
  | 'Hành Động / Phiêu Lưu'
  | 'Đô Thị / Đời Thường'
  | 'Trinh Thám / Kinh Dị'
  | 'Khoa Huyễn / Hệ Thống'
  | 'Lịch Sử / Kiếm Hiệp'
  | 'Hài Hước / Đời Vui';

export type TranslationLanguage =
  | 'English'
  | 'Tiếng Việt'
  | '中文'
  | '한국어'
  | '日本語'
  | 'Español'
  | 'Français';

export type TabKey = 'kham_pha' | 'tu_sach' | 'sang_tac' | 'vi' | 'ho_so';

export interface ComicPanel {
  caption: string;
  sceneType: 'mountain' | 'duel' | 'pavilion' | 'lantern';
  dialogue: string;
}

export interface StoryChapter {
  id: string;
  number: number;
  title: string;
  inkCost: number; // 0 = free
  mintedCount: number;
  maxMintSupply: number;
  publishedAt: string;
  isDraft?: boolean;
  isAiTranslated?: boolean;
  paragraphs?: string[];
  translations?: Partial<Record<TranslationLanguage, { title: string; paragraphs: string[] }>>;
  panels?: ComicPanel[];
}

export interface StoryComment {
  id: string;
  storyId: string;
  author: string;
  roleTag?: string;
  content: string;
  timestamp: string;
  likes: number;
}

export interface Story {
  id: string;
  title: string;
  author: string;
  authorWallet: string;
  authorBio?: string;
  format: StoryFormat;
  genre: StoryGenre;
  languages: TranslationLanguage[];
  summary: string;
  stakedInk: number;
  reads: number;
  apyPercent: number;
  status: 'Đang ra' | 'Hoàn thành';
  coverVariant:
    | 'crimson_peak'
    | 'bamboo_moon'
    | 'jade_sword'
    | 'lotus_scroll'
    | 'ink_phoenix'
    | 'azure_sea';
  sealText: string;
  originHash?: string;
  originType?: 'original' | 'web2';
  isDraft?: boolean;
  customCoverUrl?: string;
  freeChaptersCount?: number;
  royaltyPercent?: number;
  chapters: StoryChapter[];
}

export interface TransactionRecord {
  id: string;
  type:
    | 'faucet'
    | 'stake'
    | 'unstake'
    | 'unlock'
    | 'tip'
    | 'publish'
    | 'pi_deposit'
    | 'pi_withdraw'
    | 'vault_lock'
    | 'reward'
    | 'translation';
  label: string;
  amountInk: number;
  amountPi?: number;
  status?: 'Hoàn tất' | 'Escrow' | 'Đang chờ 30 ngày';
  sourceCategory?: 'unlock_invite' | 'tip_pi' | 'deposit_review_report' | 'stake_90d';
  ledgerStatus?:
    | 'available'
    | 'locked_90d'
    | 'pending_review'
    | 'refunded'
    | 'revoked'
    | 'completed'
    | 'staking';
  subtitle?: string;
  impactText?: string;
  lockedDeltaInk?: number;
  timestamp: string;
  txHash: string;
  note?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export interface TranslationJob {
  id: string;
  storyId: string;
  storyTitle: string;
  chapterNumber: number;
  chapterTitle: string;
  sourceLang: TranslationLanguage;
  targetLang: TranslationLanguage;
  bountyInk: number;
  wordCount: number;
  status: 'Mở nhận' | 'Đang dịch' | 'Chờ duyệt' | 'Đã nghiệm thu';
  sourceExcerpt: string;
  draftTranslation?: string;
  translatorName?: string;
  aiAssisted?: boolean;
}

export type CertTrack = 'language_exam' | 'translator' | 'reviewer' | 'moderator';

export interface CertRecord {
  track: CertTrack;
  title: string;
  certified: boolean;
  score?: number;
  issuedAt?: string;
  certCode?: string;
  language?: string;
  rankName?: string;
}

export interface ExamQuestion {
  id: string;
  track: CertTrack;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ViolationReport {
  id: string;
  storyTitle: string;
  targetType: 'Truyện' | 'Bản dịch' | 'Bình luận';
  category: 'Đạo văn / Sao chép' | 'Dịch máy kém chất lượng' | 'Nội dung vi phạm' | 'Gian lận Stake';
  reporter: string;
  reason: string;
  status: 'Chờ thẩm định' | 'Đã xử lý' | 'Bác bỏ';
  votesForPenalty: number;
  votesAgainst: number;
  penaltyInk: number;
  createdAt: string;
}

export interface AppSettings {
  uiLanguage: 'Tiếng Việt' | 'English' | '中文' | '日本語' | '한국어';
  preferredReadingLanguages: TranslationLanguage[];
  showAiTranslationWarning: boolean;
  comicMode: 'vertical' | 'paged';
  autoUnlockFreeChapters: boolean;
  novelTheme: 'light' | 'sepia' | 'dark';
  novelFontSize: number;
  novelLineHeight: 'normal' | 'wide' | 'extra_wide';
  comicAntiCopyWatermark: boolean;
  notificationsEnabled: boolean;
}
