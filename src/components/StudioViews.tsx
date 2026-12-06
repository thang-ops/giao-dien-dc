import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Feather,
  Info,
  Plus,
  Send,
} from 'lucide-react';
import {
  CertRecord,
  Story,
  StoryChapter,
  StoryFormat,
  StoryGenre,
  TranslationJob,
  TranslationLanguage,
  ViolationReport,
} from '../types';
import {
  DarkInkCard,
  GoldenBrushButton,
  InkBrushButton,
  ParchmentModalShell,
  ParchmentScrollBox,
  ScreenHeader,
  SealStampBadge,
  SegmentedInkTrack,
  SoftCreamCard,
  StoryCoverArt,
  SumiBrushButton,
  VermilionSealButton,
} from './ParchmentUI';

const STUDIO_GENRES: StoryGenre[] = [
  'Tiên Hiệp / Huyền Huyễn',
  'Ngôn Tình / Lãng Mạn',
  'Hành Động / Phiêu Lưu',
  'Đô Thị / Đời Thường',
  'Trinh Thám / Kinh Dị',
  'Khoa Huyễn / Hệ Thống',
  'Lịch Sử / Kiếm Hiệp',
  'Hài Hước / Đời Vui',
];

const COVER_PRESETS: {
  key: 'misty_port' | 'violet_night' | 'ember' | 'old_paper';
  label: string;
  variant: Story['coverVariant'];
  kanji: string;
  gradient: string;
}[] = [
  {
    key: 'misty_port',
    label: 'Bến sương',
    variant: 'azure_sea',
    kanji: '潮',
    gradient: 'from-[#3f5052] via-[#2c3b3d] to-[#1e282a]',
  },
  {
    key: 'violet_night',
    label: 'Đêm tím',
    variant: 'bamboo_moon',
    kanji: '夜',
    gradient: 'from-[#422f52] via-[#2e1f3b] to-[#1d1326]',
  },
  {
    key: 'ember',
    label: 'Tàn lửa',
    variant: 'crimson_peak',
    kanji: '焰',
    gradient: 'from-[#6f2a20] via-[#4f1c15] to-[#31100b]',
  },
  {
    key: 'old_paper',
    label: 'Giấy cũ',
    variant: 'lotus_scroll',
    kanji: '墨',
    gradient: 'from-[#a38353] via-[#83663d] to-[#604928]',
  },
];

const ORIGIN_LANGUAGE_OPTIONS: {
  value: TranslationLanguage;
  code: string;
  sub: string;
}[] = [
  { value: 'Tiếng Việt', code: 'VI', sub: 'Tiếng Việt · Vietnamese · VI' },
  { value: 'English', code: 'EN', sub: 'English · English · EN' },
  { value: '中文', code: 'ZH', sub: '中文 · Chinese · ZH' },
  { value: '한국어', code: 'KO', sub: '한국어 · Korean · KO' },
  { value: '日本語', code: 'JA', sub: '日本語 · Japanese · JA' },
  { value: 'Español', code: 'ES', sub: 'Español · Spanish · ES' },
  { value: 'Français', code: 'FR', sub: 'Français · French · FR' },
];

interface StudioViewsProps {
  username: string | null;
  inkBalance: number;
  stories: Story[];
  certs: CertRecord[];
  translationJobs: TranslationJob[];
  myReports: ViolationReport[];
  onPublishStory: (newStory: Story) => void;
  onUpdateStory: (storyId: string, patch: Partial<Story>) => void;
  onAddChapter: (storyId: string, chapter: StoryChapter) => void;
  onUpdateChapter: (storyId: string, chapterId: string, patch: Partial<StoryChapter>) => void;
  onCreateTranslationJob: (
    storyId: string,
    storyTitle: string,
    sourceLang: TranslationLanguage,
    targetLang: TranslationLanguage,
    bountyInk: number,
    chapterTitle: string,
    sourceExcerpt: string
  ) => void;
  onClaimTranslationJob: (jobId: string) => void;
  onSubmitTranslationJob: (jobId: string, translatedText: string, aiAssisted: boolean) => void;
  onApproveTranslationJob: (jobId: string) => void;
  onOpenTranslatorExam: () => void;
  onSubmitNewReport: (
    storyTitle: string,
    targetType: ViolationReport['targetType'],
    category: ViolationReport['category'],
    reason: string
  ) => boolean;
  initialSubModeHint?: 'default' | 'translator_center' | 'works';
  onConsumeSubModeHint?: () => void;
}

type StudioSubMode =
  | { type: 'hub'; tab: 'overview' | 'works' | 'translations' | 'nft' }
  | { type: 'publish' }
  | { type: 'write_chapter'; storyId: string }
  | { type: 'edit_story'; storyId: string }
  | { type: 'author_translation' }
  | { type: 'translator_center' };

const calcSuggestedUnlockInk = (wordCount: number, format: StoryFormat): number => {
  if (format === 'truyen_tranh') return Math.max(10, Math.min(35, Math.round(wordCount / 25)));
  if (wordCount < 150) return 0;
  return Math.max(5, Math.min(25, Math.round(wordCount / 120)));
};

export const StudioViews: React.FC<StudioViewsProps> = ({
  username,
  inkBalance,
  stories,
  certs,
  translationJobs,
  myReports,
  onPublishStory,
  onUpdateStory,
  onAddChapter,
  onUpdateChapter,
  onCreateTranslationJob,
  onClaimTranslationJob,
  onSubmitTranslationJob,
  onApproveTranslationJob,
  onOpenTranslatorExam,
  onSubmitNewReport,
  initialSubModeHint,
  onConsumeSubModeHint,
}) => {
  const [mode, setMode] = useState<StudioSubMode>(() => {
    if (initialSubModeHint === 'translator_center') return { type: 'translator_center' };
    if (initialSubModeHint === 'works') return { type: 'hub', tab: 'works' };
    return { type: 'hub', tab: 'overview' };
  });

  useEffect(() => {
    if (initialSubModeHint && initialSubModeHint !== 'default') {
      if (initialSubModeHint === 'translator_center') {
        setMode({ type: 'translator_center' });
      } else if (initialSubModeHint === 'works') {
        setMode({ type: 'hub', tab: 'works' });
      }
      onConsumeSubModeHint?.();
    }
  }, [initialSubModeHint, onConsumeSubModeHint]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showEscrowDetail, setShowEscrowDetail] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Report Form
  const [repStory, setRepStory] = useState('');
  const [repType, setRepType] = useState<ViolationReport['targetType']>('Truyện');
  const [repCat, setRepCat] = useState<ViolationReport['category']>('Đạo văn / Sao chép');
  const [repReason, setRepReason] = useState('');

  // Publish Story Form States (MPublishStoryView)
  const [title, setTitle] = useState('');
  const [format, setFormat] = useState<StoryFormat>('truyen_chu');
  const [genre, setGenre] = useState<StoryGenre>('Tiên Hiệp / Huyền Huyễn');
  const [coverPreset, setCoverPreset] = useState<
    'misty_port' | 'violet_night' | 'ember' | 'old_paper'
  >('misty_port');
  const [coverUrlInput, setCoverUrlInput] = useState('');
  const [originType, setOriginType] = useState<'original' | 'web2'>('original');
  const [language, setLanguage] = useState<TranslationLanguage>('Tiếng Việt');
  const [showOriginLangModal, setShowOriginLangModal] = useState(false);
  const [summary, setSummary] = useState('');
  const [chapterTitle, setChapterTitle] = useState('Chương 1: Mở đầu');
  const [chapterBody, setChapterBody] = useState('');
  const [freeChaptersCount, setFreeChaptersCount] = useState(3);
  const [inkCost, setInkCost] = useState('8');
  const [confirmRulesChecked, setConfirmRulesChecked] = useState(false);

  // Works Filter States (Tác phẩm tab)
  const [worksSearch, setWorksSearch] = useState('');
  const [worksFormatFilter, setWorksFormatFilter] = useState<'all' | StoryFormat>('all');
  const [worksGenreFilter, setWorksGenreFilter] = useState<'all' | StoryGenre>('all');
  const [worksOriginFilter, setWorksOriginFilter] = useState<'all' | 'original' | 'web2'>('all');

  // Write Chapter Screen States (MWriteChapterView)
  const [newChTitle, setNewChTitle] = useState('');
  const [newChBody, setNewChBody] = useState('');
  const [newChCost, setNewChCost] = useState('10');
  const [newChSupply, setNewChSupply] = useState('300');

  // Edit Story States (MEditStoryView + EditChapterSection)
  const [editingChapter, setEditingChapter] = useState<StoryChapter | null>(null);
  const [editSummary, setEditSummary] = useState('');
  const [editStatus, setEditStatus] = useState<'Đang ra' | 'Hoàn thành'>('Đang ra');
  const [editChTitle, setEditChTitle] = useState('');
  const [editChBody, setEditChBody] = useState('');
  const [editChCost, setEditChCost] = useState('0');

  // Author Translation Sub-screen States (Dịch thuật sáng tác)
  const [authorTransTab, setAuthorTransTab] = useState<
    'my_posts' | 'applicants' | 'reports' | 'stats'
  >('my_posts');
  const [authorTransStoryFilter, setAuthorTransStoryFilter] = useState<string>('all');
  const [showHowAuthorTransModal, setShowHowAuthorTransModal] = useState(false);
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [newJobStoryId, setNewJobStoryId] = useState('');
  const [newJobTargetLang, setNewJobTargetLang] = useState<TranslationLanguage>('English');
  const [newJobBounty, setNewJobBounty] = useState('45');
  const [newJobChapterTitle, setNewJobChapterTitle] = useState('Chương 1');
  const [newJobExcerpt, setNewJobExcerpt] = useState('');

  // Translator Center Sub-screen States (Trung tâm dịch thuật)
  const [transCenterTab, setTransCenterTab] = useState<'recruit' | 'assigned' | 'stats'>('recruit');
  const [transFilterMode, setTransFilterMode] = useState<'all' | 'eligible'>('all');
  const [transSearchQuery, setTransSearchQuery] = useState('');
  const [transFormatFilter, setTransFormatFilter] = useState<'all' | StoryFormat>('all');
  const [showHowTransCenterModal, setShowHowTransCenterModal] = useState(false);
  const [workingJobId, setWorkingJobId] = useState<string | null>(null);
  const [draftWorkText, setDraftWorkText] = useState('');
  const [aiAssistedWork, setAiAssistedWork] = useState(false);

  // NFT Mint Modal (kept for detail view if needed)
  const [nftInspectStory, setNftInspectStory] = useState<Story | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3500);
  };

  const myStories = stories.filter(
    (s) => s.id.startsWith('custom-') || (username && s.author === username)
  );
  const myDraftCount = myStories.filter((s) => s.isDraft).length;
  const myTotalReads = myStories.reduce((sum, s) => sum + s.reads, 0);
  const myUnlockInk = myStories.reduce(
    (sum, s) =>
      sum + s.chapters.reduce((cs, ch) => cs + ch.inkCost * Math.max(0, ch.mintedCount - 1), 0),
    0
  );
  const myUnlockPiApprox = myUnlockInk === 0 ? '0' : (myUnlockInk / 100).toFixed(2);
  const escrowDepositInk = myStories.filter((s) => !s.isDraft).length * 1000;

  const filteredMyStories = myStories.filter((s) => {
    if (worksFormatFilter !== 'all' && s.format !== worksFormatFilter) return false;
    if (worksGenreFilter !== 'all' && s.genre !== worksGenreFilter) return false;
    const storyOrigin = s.originType || 'original';
    if (worksOriginFilter !== 'all' && storyOrigin !== worksOriginFilter) return false;
    if (worksSearch.trim() && !s.title.toLowerCase().includes(worksSearch.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  const handlePublishSubmit = (asDraft: boolean) => {
    const trimmedTitle = title.trim();
    const trimmedSummary = summary.trim();
    const trimmedBody = chapterBody.trim();

    if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
      notify('Tên truyện cần từ 3 đến 120 ký tự.');
      return;
    }
    if (!asDraft && trimmedSummary.length < 50) {
      notify('Tóm tắt nội dung cần tối thiểu 50 ký tự.');
      return;
    }
    if (!asDraft && trimmedBody.length < 80) {
      notify('Nội dung chương đầu cần tối thiểu 80 ký tự.');
      return;
    }
    if (!asDraft && !confirmRulesChecked) {
      notify('Vui lòng xác nhận quyền đăng, nguồn gốc đã khai báo và quy tắc ký quỹ 365 ngày.');
      return;
    }
    if (!asDraft && inkBalance < 1000) {
      notify(
        `Thiếu ${(1000 - inkBalance).toLocaleString('en-US')} INK để đủ ký quỹ 1.000 INK. Bạn có thể nhận INK ở Ví hoặc lưu bản nháp.`
      );
      return;
    }

    const activePreset = COVER_PRESETS.find((c) => c.key === coverPreset) || COVER_PRESETS[0];
    const id = `custom-${Date.now()}`;
    const ch1Cost = freeChaptersCount >= 1 ? 0 : Math.max(0, Number(inkCost) || 0);
    const bodyParagraphs = trimmedBody
      ? trimmedBody
          .split('\n')
          .map((p) => p.trim())
          .filter(Boolean)
      : ['Bản nháp chương đầu đang được biên tập.'];

    const newStory: Story = {
      id,
      title: trimmedTitle,
      author: username || 'Tác giả Pi Testnet',
      authorWallet: username ? `pi_${username.toLowerCase()}...testnet` : 'pi_test1q...anon',
      format,
      genre,
      languages: [language],
      summary: trimmedSummary || 'Bản nháp tác phẩm mới trên InkBay.',
      stakedInk: asDraft ? 0 : 1000,
      reads: asDraft ? 0 : 1,
      apyPercent: 12.5,
      status: 'Đang ra',
      coverVariant: activePreset.variant,
      sealText: trimmedTitle.charAt(0).toUpperCase(),
      originType,
      isDraft: asDraft,
      customCoverUrl: coverUrlInput.trim() || undefined,
      freeChaptersCount,
      royaltyPercent: 10,
      originHash: `ink_sha256_${Math.random().toString(16).slice(2, 10)}`,
      chapters: [
        {
          id: `${id}-ch1`,
          number: 1,
          title: chapterTitle.trim() || 'Chương 1: Mở đầu',
          inkCost: ch1Cost,
          mintedCount: 1,
          maxMintSupply: 500,
          publishedAt: 'Hôm nay',
          paragraphs: format === 'truyen_chu' ? bodyParagraphs : undefined,
          panels:
            format === 'truyen_tranh'
              ? [
                  {
                    caption: 'Khung 1 · Trang 1080px',
                    sceneType: 'mountain',
                    dialogue: bodyParagraphs.join(' '),
                  },
                ]
              : undefined,
        },
      ],
    };

    onPublishStory(newStory);
    setTitle('');
    setSummary('');
    setChapterBody('');
    setCoverUrlInput('');
    setConfirmRulesChecked(false);
    setMode({ type: 'hub', tab: 'works' });
    notify(
      asDraft
        ? `Đã lưu bản nháp "${newStory.title}".`
        : `Đã xuất bản & ký quỹ 1.000 INK cho "${newStory.title}"!`
    );
  };

  /* SUB-SCREEN: MPublishStoryView (Matches 5 Reference Screenshots) */
  if (mode.type === 'publish') {
    const activePreset = COVER_PRESETS.find((c) => c.key === coverPreset) || COVER_PRESETS[0];
    const originLangMeta =
      ORIGIN_LANGUAGE_OPTIONS.find((l) => l.value === language) || ORIGIN_LANGUAGE_OPTIONS[0];
    const chWordCount = chapterBody.trim() ? chapterBody.trim().split(/\s+/).length : 0;
    const chCharCount = chapterBody.length;
    const parsedUnlockCost = Math.max(0, Number(inkCost) || 0);
    const unlockDateLabel = new Date(Date.now() + 90 * 86400000).toLocaleDateString('vi-VN');

    const nextValidationMsg = (() => {
      if (title.trim().length < 3 || title.trim().length > 120) {
        return 'Tên truyện cần từ 3 đến 120 ký tự.';
      }
      if (summary.trim().length < 50) {
        return 'Tóm tắt nội dung cần tối thiểu 50 ký tự.';
      }
      if (chapterBody.trim().length < 80) {
        return 'Nội dung chương đầu cần tối thiểu 80 ký tự.';
      }
      if (!confirmRulesChecked) {
        return 'Vui lòng đánh dấu xác nhận quyền đăng, nguồn gốc và quy tắc ký quỹ 365 ngày.';
      }
      return null;
    })();

    const missingInk = Math.max(0, 1000 - inkBalance);

    return (
      <div className="relative z-10 mx-auto w-full max-w-4xl space-y-4 px-4 pt-2 pb-28 sm:px-8">
        <button
          type="button"
          onClick={() => setMode({ type: 'hub', tab: 'works' })}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#4e463c] hover:text-[#1e1b18] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại Tác phẩm</span>
        </button>

        {/* Top Dark Hero Card */}
        <DarkInkCard className="space-y-2">
          <span className="inline-block rounded bg-[#3b342b] px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.07em] text-[#cbb692] uppercase">
            ĐĂNG TRUYỆN MỚI
          </span>
          <h1 className="font-serif-literary text-[22px] font-semibold text-[#f5ebd6] sm:text-[24px]">
            Phát hành truyện &amp; đặt giá
          </h1>
          <p className="text-[13px] text-[#c7bca9]">
            Đăng chương hoặc trang ảnh, đặt số chương miễn phí và giá mở khóa.
          </p>
          <p className="text-[13px] text-[#b4a895]">Ký quỹ 1.000 INK · 90 ngày</p>
        </DarkInkCard>

        {toastMsg && (
          <ParchmentScrollBox className="p-3 text-[13.5px] font-medium text-[#8e1711]">
            {toastMsg}
          </ParchmentScrollBox>
        )}

        {/* 01 Định dạng tác phẩm */}
        <ParchmentScrollBox className="space-y-3 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#a41d17] text-[11px] font-bold text-[#faf4e8]">
                01
              </span>
              <h2 className="font-serif-literary text-[17px] font-medium text-[#1e1b18]">
                Định dạng tác phẩm
              </h2>
            </div>
            <span className="text-[11px] font-semibold tracking-[0.06em] text-[#9c1811] uppercase">
              BẮT BUỘC
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ParchmentScrollBox
              onClick={() => setFormat('truyen_chu')}
              className={`p-3.5 transition-all ${
                format === 'truyen_chu' ? 'bg-[#b76e3f]/30' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-serif-literary text-[15.5px] font-semibold text-[#1e1b18]">
                    Truyện chữ
                  </p>
                  <p className="mt-1 text-[12.5px] leading-snug text-[#4e463c]">
                    Soạn chương, chọn số chương miễn phí &amp; giá mở chương
                  </p>
                </div>
                {format === 'truyen_chu' && (
                  <Check className="h-4 w-4 shrink-0 text-[#8e1711]" />
                )}
              </div>
            </ParchmentScrollBox>

            <ParchmentScrollBox
              onClick={() => setFormat('truyen_tranh')}
              className={`p-3.5 transition-all ${
                format === 'truyen_tranh' ? 'bg-[#b76e3f]/30' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-serif-literary text-[15.5px] font-semibold text-[#1e1b18]">
                    Truyện tranh
                  </p>
                  <p className="mt-1 text-[12.5px] leading-snug text-[#4e463c]">
                    Trang ảnh chuẩn 1080px, chọn chương miễn phí &amp; giá mở chương
                  </p>
                </div>
                {format === 'truyen_tranh' && (
                  <Check className="h-4 w-4 shrink-0 text-[#8e1711]" />
                )}
              </div>
            </ParchmentScrollBox>
          </div>

          <p className="border-l-2 border-[#6e604b] pl-3 text-[12.5px] text-[#4e463c]">
            Định dạng được khóa cứng ngay sau khi xuất bản thành công.
          </p>
        </ParchmentScrollBox>

        {/* 02 Thông tin chung & thể loại */}
        <ParchmentScrollBox className="space-y-4 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#a41d17] text-[11px] font-bold text-[#faf4e8]">
                02
              </span>
              <h2 className="font-serif-literary text-[17px] font-medium text-[#1e1b18]">
                Thông tin chung &amp; thể loại
              </h2>
            </div>
            <span className="text-[11px] font-semibold tracking-[0.06em] text-[#9c1811] uppercase">
              MINH BẠCH
            </span>
          </div>

          {/* Inner Cover Box */}
          <ParchmentScrollBox className="space-y-3 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13.5px] font-medium text-[#1e1b18]">Ảnh bìa truyện</span>
              <span className="rounded bg-[#eadcc2] px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.05em] text-[#5e5446]">
                CHUẨN 2:3
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* 2:3 Cover Preview */}
              <div
                className={`relative flex aspect-[2/3] w-20 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-[#2a241e] bg-gradient-to-b ${activePreset.gradient} shadow-sm`}
              >
                {coverUrlInput.trim() ? (
                  <img
                    src={coverUrlInput.trim()}
                    alt="Xem trước ảnh bìa"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-serif-literary text-[22px] text-[#e8dfd0]/85">
                    {activePreset.kanji}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-[12px] font-medium text-[#5e5446]">Bìa mẫu</p>
                <div className="flex flex-wrap gap-2">
                  {COVER_PRESETS.map((preset, idx) => (
                    <InkBrushButton
                      key={preset.key}
                      variant="lang"
                      shapeSeed={idx}
                      active={coverPreset === preset.key && !coverUrlInput.trim()}
                      onClick={() => {
                        setCoverPreset(preset.key);
                        setCoverUrlInput('');
                      }}
                    >
                      {preset.label}
                    </InkBrushButton>
                  ))}
                </div>

                <div className="flex items-center gap-2.5">
                  <input
                    type="text"
                    value={coverUrlInput}
                    onChange={(e) => setCoverUrlInput(e.target.value)}
                    placeholder="Dán URL https://... hoặc chọn ảnh từ máy"
                    aria-label="URL ảnh bìa truyện"
                    className="w-full rounded-full border border-[#cbb793] bg-[#f7f0e2] px-3.5 py-1.5 text-[13px] text-[#1e1b18] placeholder-[#6d6253] focus:outline-none focus:ring-2 focus:ring-[#a41d17]"
                  />
                  <label className="shrink-0 text-[13px] font-medium text-[#1e1b18] hover:text-[#8e1711] cursor-pointer">
                    <span>Chọn ảnh</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setCoverUrlInput(reader.result);
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </div>

                <p className="text-[11.5px] text-[#4e463c]">
                  {coverUrlInput.trim()
                    ? 'Ảnh bìa tùy chỉnh · tỉ lệ khuyến nghị 2:3, tối thiểu 400×600 px.'
                    : `Bìa mẫu · ${activePreset.label} · bắt buộc tỉ lệ 2:3, tối thiểu 400×600 px.`}
                </p>
              </div>
            </div>
          </ParchmentScrollBox>

          {/* TÊN TRUYỆN · 3–120 KÝ TỰ */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold tracking-[0.06em] text-[#6d5939] uppercase">
              TÊN TRUYỆN · 3–120 KÝ TỰ
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Ngọn Đèn Bên Cửa Sông"
              className="w-full rounded-xl border border-[#cbb793] bg-[#f7f0e2] px-4 py-2.5 text-[14px] text-[#1e1b18] placeholder-[#6d6253] focus:outline-none focus:ring-2 focus:ring-[#a41d17]"
            />
          </div>

          {/* TÓM TẮT NỘI DUNG · TỐI THIỂU 50 KÝ TỰ */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold tracking-[0.06em] text-[#6d5939] uppercase">
              TÓM TẮT NỘI DUNG · TỐI THIỂU 50 KÝ TỰ
            </label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Tóm tắt ngắn gọn để độc giả hiểu câu chuyện trước khi mở chương..."
              className="w-full rounded-xl border border-[#cbb793] bg-[#f7f0e2] px-4 py-2.5 text-[14px] text-[#1e1b18] placeholder-[#6d6253] focus:outline-none focus:ring-2 focus:ring-[#a41d17]"
            />
            <p className="text-[12px] font-semibold text-[#7c5c22]">
              {summary.trim().length} ký tự ·{' '}
              {summary.trim().length < 50
                ? `còn thiếu ${50 - summary.trim().length}`
                : 'đạt yêu cầu'}
            </p>
          </div>

          {/* THỂ LOẠI CHÍNH · 8 THỂ LOẠI CHUẨN */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold tracking-[0.06em] text-[#6d5939] uppercase">
              THỂ LOẠI CHÍNH · 8 THỂ LOẠI CHUẨN
            </p>
            <div className="flex flex-wrap gap-2">
              {STUDIO_GENRES.map((g, idx) => (
                <InkBrushButton
                  key={g}
                  variant="lang"
                  shapeSeed={idx % 3}
                  active={genre === g}
                  onClick={() => setGenre(g)}
                >
                  {g}
                </InkBrushButton>
              ))}
            </div>
          </div>
        </ParchmentScrollBox>

        {/* Card: NGÔN NGỮ GỐC CỦA TRUYỆN */}
        <ParchmentScrollBox className="space-y-3 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.06em] text-[#6d5939] uppercase">
              NGÔN NGỮ GỐC CỦA TRUYỆN
            </span>
            <span className="rounded bg-[#f0e7d4] px-2 py-0.5 text-[11px] font-semibold text-[#1e1b18]">
              • {originLangMeta.code}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-serif-literary text-[15.5px] font-semibold text-[#1e1b18]">
                {originLangMeta.value}
              </p>
              <p className="text-[12px] text-[#5e5446]">{originLangMeta.sub}</p>
            </div>
            <InkBrushButton active onClick={() => setShowOriginLangModal(true)}>
              Chọn ngôn ngữ
            </InkBrushButton>
          </div>

          <p className="border-l-2 border-[#6e604b] pl-3 text-[12px] leading-relaxed text-[#4e463c]">
            Ngôn ngữ gốc quyết định chiều dịch của tin tuyển dịch giả (ví dụ ZH → VI). Đổi ngôn ngữ
            giao diện ở Hồ sơ không làm thay đổi ngôn ngữ gốc của tác phẩm.
          </p>
        </ParchmentScrollBox>

        {/* 03 Nguồn gốc tác phẩm */}
        <ParchmentScrollBox className="space-y-3 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#a41d17] text-[11px] font-bold text-[#faf4e8]">
                03
              </span>
              <h2 className="font-serif-literary text-[17px] font-medium text-[#1e1b18]">
                Nguồn gốc tác phẩm
              </h2>
            </div>
            <span className="text-[11px] font-semibold tracking-[0.06em] text-[#9c1811] uppercase">
              CÔNG KHAI
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <InkBrushButton
              variant="lang"
              shapeSeed={0}
              active={originType === 'original'}
              onClick={() => setOriginType('original')}
            >
              Tự sáng tác
            </InkBrushButton>
            <InkBrushButton
              variant="lang"
              shapeSeed={1}
              active={originType === 'web2'}
              onClick={() => setOriginType('web2')}
            >
              Lấy nguồn từ Web2
            </InkBrushButton>
          </div>

          <ParchmentScrollBox className="px-3.5 py-2.5">
            <p className="border-l-2 border-[#355269] pl-2.5 text-[12.5px] text-[#2c2620]">
              {originType === 'original'
                ? 'Nhãn Tự sáng tác: mở đầy đủ luồng tố cáo bản quyền/sao chép và vi phạm quy chuẩn nội dung.'
                : 'Nhãn Lấy nguồn từ Web2: cần khai báo nguồn tham chiếu và tuân thủ quy chuẩn cộng đồng.'}
            </p>
          </ParchmentScrollBox>
        </ParchmentScrollBox>

        {/* 04 Phát hành chương & giá mở khóa */}
        <ParchmentScrollBox className="space-y-3.5 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#a41d17] text-[11px] font-bold text-[#faf4e8]">
                04
              </span>
              <h2 className="font-serif-literary text-[17px] font-medium text-[#1e1b18]">
                Phát hành chương &amp; giá mở khóa
              </h2>
            </div>
            <span className="text-[11px] font-semibold tracking-[0.06em] text-[#9c1811] uppercase">
              {format === 'truyen_chu' ? 'TRUYỆN CHỮ' : 'TRUYỆN TRANH'}
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold tracking-[0.06em] text-[#6d5939] uppercase">
              TIÊU ĐỀ CHƯƠNG ĐẦU
            </label>
            <input
              type="text"
              value={chapterTitle}
              onChange={(e) => setChapterTitle(e.target.value)}
              placeholder="Chương 1: Mở đầu"
              className="w-full rounded-xl border border-[#cbb793] bg-[#f7f0e2] px-4 py-2 text-[14px] text-[#1e1b18] focus:outline-none focus:ring-2 focus:ring-[#a41d17]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold tracking-[0.06em] text-[#6d5939] uppercase">
              {format === 'truyen_chu'
                ? 'NỘI DUNG CHƯƠNG · TỐI THIỂU 80 KÝ TỰ'
                : 'KỊCH BẢN / MÔ TẢ TRANG ẢNH 1080PX · TỐI THIỂU 80 KÝ TỰ'}
            </label>
            <textarea
              rows={5}
              value={chapterBody}
              onChange={(e) => setChapterBody(e.target.value)}
              placeholder={
                format === 'truyen_chu'
                  ? 'Viết hoặc dán nội dung chương đầu...'
                  : 'Nhập mô tả khung tranh hoặc lời thoại cho chương đầu...'
              }
              className="font-serif-literary w-full rounded-xl border border-[#cbb793] bg-[#f7f0e2] px-4 py-2.5 text-[14.5px] leading-relaxed text-[#1e1b18] placeholder-[#6d6253] focus:outline-none focus:ring-2 focus:ring-[#a41d17]"
            />
            <p className="text-[12px] text-[#5e5446]">
              {chWordCount} từ · {chCharCount} ký tự
            </p>
          </div>

          <div className="border-t border-[#8b7348]/35" />

          {/* SỐ CHƯƠNG MIỄN PHÍ ĐẦU TRUYỆN */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold tracking-[0.06em] text-[#6d5939] uppercase">
              SỐ CHƯƠNG MIỄN PHÍ ĐẦU TRUYỆN
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {[0, 3, 5, 10].map((num, idx) => (
                <InkBrushButton
                  key={num}
                  variant="lang"
                  shapeSeed={idx % 3}
                  active={freeChaptersCount === num}
                  onClick={() => setFreeChaptersCount(num)}
                >
                  {num} chương
                </InkBrushButton>
              ))}
              <input
                type="number"
                min="0"
                value={freeChaptersCount}
                onChange={(e) => setFreeChaptersCount(Math.max(0, Number(e.target.value) || 0))}
                aria-label="Số chương miễn phí tùy chỉnh"
                className="font-mono-web3 w-20 rounded-xl border border-[#cbb793] bg-[#f7f0e2] px-3 py-1.5 text-[14px] text-[#1e1b18] focus:outline-none focus:ring-2 focus:ring-[#a41d17]"
              />
              <span className="text-[13px] text-[#4e463c]">chương</span>
            </div>
          </div>

          {/* GIÁ MỞ CHƯƠNG · INK */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold tracking-[0.06em] text-[#6d5939] uppercase">
              GIÁ MỞ CHƯƠNG · INK
            </p>
            <div className="flex items-center gap-2.5">
              <input
                type="number"
                min="0"
                value={inkCost}
                onChange={(e) => setInkCost(e.target.value)}
                aria-label="Giá mở chương INK"
                className="font-mono-web3 w-24 rounded-xl border border-[#cbb793] bg-[#f7f0e2] px-3.5 py-2 text-[14px] text-[#1e1b18] focus:outline-none focus:ring-2 focus:ring-[#a41d17]"
              />
              <span className="text-[13px] text-[#4e463c]">INK / chương</span>
            </div>
            <p className="text-[12.5px] leading-relaxed text-[#4e463c]">
              {freeChaptersCount > 0
                ? `Chương 1–${freeChaptersCount} miễn phí; từ chương ${freeChaptersCount + 1} mở với ${parsedUnlockCost} INK. Tip dùng ngay; doanh thu mở khóa bản dịch khóa 90 ngày.`
                : `Mở khóa từng chương với ${parsedUnlockCost} INK ngay từ chương 1. Tip dùng ngay; doanh thu mở khóa bản dịch khóa 90 ngày.`}
            </p>
          </div>

          <p className="border-l-2 border-[#6e604b] pl-3 text-[12px] leading-relaxed text-[#4e463c]">
            Chương đã phát hành hiển thị ngay trên trang truyện. Độc giả đọc miễn phí đúng số chương
            đầu; từ chương tiếp theo trả INK để mở khóa.
          </p>
        </ParchmentScrollBox>

        {/* 05 Xác nhận & ký quỹ 365 ngày */}
        <ParchmentScrollBox className="space-y-3.5 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#a41d17] text-[11px] font-bold text-[#faf4e8]">
                05
              </span>
              <h2 className="font-serif-literary text-[17px] font-medium text-[#1e1b18]">
                Xác nhận &amp; ký quỹ 365 ngày
              </h2>
            </div>
            <span className="text-[11px] font-semibold tracking-[0.06em] text-[#9c1811] uppercase">
              BƯỚC CUỐI
            </span>
          </div>

          {/* Summary Table */}
          <ParchmentScrollBox className="space-y-1.5 p-3.5 text-[13px]">
            {[
              ['Định dạng', format === 'truyen_chu' ? 'Truyện chữ' : 'Truyện tranh'],
              [
                'Ảnh bìa',
                coverUrlInput.trim() ? 'Ảnh bìa tùy chỉnh' : `Bìa mẫu · ${activePreset.label}`,
              ],
              ['Chuẩn bìa', '2:3 · tối thiểu 400×600 px'],
              ['Thể loại', genre],
              ['Nguồn gốc', originType === 'original' ? 'Tự sáng tác' : 'Lấy nguồn từ Web2'],
              ['Ký quỹ', '1.000 INK · 90 ngày'],
              ['Số chương miễn phí', `${freeChaptersCount} chương`],
              ['Giá mở chương', `${parsedUnlockCost} INK`],
              ['Chương đầu', chapterTitle.trim() || 'Chương 1: Mở đầu'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-3">
                <span className="text-[#5e5446]">{k}</span>
                <span className="text-right font-medium text-[#1e1b18]">{v}</span>
              </div>
            ))}
          </ParchmentScrollBox>

          {/* Escrow Return Notice */}
          <ParchmentScrollBox className="px-3.5 py-2">
            <p className="flex items-center gap-2 text-[12.5px] text-[#2c2620]">
              <Info className="h-3.5 w-3.5 shrink-0 text-[#355269]" />
              <span>
                Ký quỹ 1.000 INK trong 90 ngày. Sạch vi phạm → hoàn đủ 1.000 INK vào{' '}
                {unlockDateLabel}.
              </span>
            </p>
          </ParchmentScrollBox>

          {/* Balance Warning */}
          {missingInk > 0 && (
            <p className="text-[12.5px] font-semibold text-[#8a5d1c]">
              Thiếu {missingInk.toLocaleString('en-US')} INK để đủ ký quỹ.{' '}
              {username
                ? 'Nhận INK miễn phí tại mục Ví hoặc lưu bản nháp trước.'
                : 'Cổng nạp Pi chưa được kết nối; số dư sẽ không tự tăng.'}
            </p>
          )}

          {/* Confirmation Checkbox */}
          <label className="flex items-start gap-2.5 text-[13px] text-[#1e1b18] cursor-pointer">
            <input
              type="checkbox"
              checked={confirmRulesChecked}
              onChange={(e) => setConfirmRulesChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#8e1711] cursor-pointer"
            />
            <span>Tôi xác nhận quyền đăng, nguồn gốc đã khai báo và quy tắc ký quỹ 365 ngày.</span>
          </label>

          {/* Validation Status Bar */}
          {nextValidationMsg && (
            <ParchmentScrollBox className="px-3.5 py-2">
              <p className="flex items-center gap-2 text-[12.5px] font-medium text-[#2c2620]">
                <span className="font-bold text-[#8e1711]">!</span>
                <span>{nextValidationMsg}</span>
              </p>
            </ParchmentScrollBox>
          )}

          <p className="text-[12.5px] text-[#4e463c]">
            Xuất bản sẽ bật huy hiệu Tác giả và khóa quyền bỏ phiếu kiểm duyệt của bạn.
          </p>

          <div className="space-y-2">
            <VermilionSealButton
              onClick={() => handlePublishSubmit(false)}
              className="w-full"
            >
              Xuất bản &amp; Ký quỹ 1.000 INK (90 ngày)
            </VermilionSealButton>

            <button
              type="button"
              onClick={() => handlePublishSubmit(true)}
              className="w-full py-1.5 text-center text-[12.5px] font-medium text-[#4e463c] underline hover:text-[#1e1b18] cursor-pointer"
            >
              Hoặc lưu bản nháp trước (chưa cần ký quỹ 1.000 INK)
            </button>
          </div>
        </ParchmentScrollBox>

        {/* Bottom Policy Footnote */}
        <p className="border-l-2 border-[#6e604b] pl-3 text-[12px] leading-relaxed text-[#4e463c]">
          Sau khi xuất bản, định dạng bị khóa cứng. Bài test dịch nằm ở mục Đăng tin tuyển dịch giả.
          Tác giả có thể đi dịch truyện của tác giả khác nếu có Chứng chỉ Dịch giả ACTIVE, nhưng
          không bao giờ được tự làm dịch giả cho chính tác phẩm này.
        </p>

        {/* Origin Language Picker Modal */}
        {showOriginLangModal && (
          <ParchmentModalShell
            title="Chọn ngôn ngữ gốc của truyện"
            subtitle="Xác định ngôn ngữ nguồn cho tin tuyển dịch giả"
            onClose={() => setShowOriginLangModal(false)}
            maxWidthClass="max-w-md"
          >
            <div className="space-y-2">
              {ORIGIN_LANGUAGE_OPTIONS.map((opt) => (
                <ParchmentScrollBox
                  key={opt.value}
                  onClick={() => {
                    setLanguage(opt.value);
                    setShowOriginLangModal(false);
                  }}
                  className="flex items-center justify-between p-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono-web3 flex h-7 w-7 items-center justify-center rounded border border-[#8e8475] bg-[#f7efde] text-[11px] font-bold">
                      {opt.code}
                    </span>
                    <div>
                      <p className="font-serif-literary text-[14.5px] font-semibold text-[#1e1b18]">
                        {opt.value}
                      </p>
                      <p className="text-[11.5px] text-[#5e5446]">{opt.sub}</p>
                    </div>
                  </div>
                  {language === opt.value && <SealStampBadge text="Đang chọn" />}
                </ParchmentScrollBox>
              ))}
            </div>
          </ParchmentModalShell>
        )}
      </div>
    );
  }

  /* SUB-SCREEN: MWriteChapterView */
  if (mode.type === 'write_chapter') {
    const targetStory = stories.find((s) => s.id === mode.storyId);
    if (!targetStory) {
      setMode({ type: 'hub', tab: 'works' });
      return null;
    }
    const wordCount = newChBody.trim() ? newChBody.trim().split(/\s+/).length : 0;
    const suggested = calcSuggestedUnlockInk(wordCount, targetStory.format);
    const nextNum = targetStory.chapters.length + 1;

    const handlePublishChapter = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newChTitle.trim() || newChBody.trim().length < 20) {
        notify('Tiêu đề không được trống và nội dung chương cần tối thiểu 20 ký tự.');
        return;
      }
      const ch: StoryChapter = {
        id: `${targetStory.id}-ch-${Date.now()}`,
        number: nextNum,
        title: newChTitle.trim(),
        inkCost: Math.max(0, Number(newChCost) || 0),
        mintedCount: 1,
        maxMintSupply: Math.max(50, Number(newChSupply) || 300),
        publishedAt: 'Vừa xong',
        paragraphs:
          targetStory.format === 'truyen_chu'
            ? newChBody
                .split('\n')
                .map((p) => p.trim())
                .filter(Boolean)
            : undefined,
        panels:
          targetStory.format === 'truyen_tranh'
            ? [
                {
                  caption: `Khung 1 · Chương ${nextNum}`,
                  sceneType: 'duel',
                  dialogue: newChBody.trim(),
                },
              ]
            : undefined,
      };
      onAddChapter(targetStory.id, ch);
      setNewChTitle('');
      setNewChBody('');
      setMode({ type: 'hub', tab: 'works' });
      notify(`Đã đăng ${ch.title} cho "${targetStory.title}"!`);
    };

    return (
      <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-2 pb-28 sm:px-8">
        <ScreenHeader
          title={`Viết Chương ${nextNum} · ${targetStory.title}`}
          subtitle="Gợi ý giá mở khóa tự động theo dung lượng"
          onBack={() => setMode({ type: 'hub', tab: 'works' })}
        />

        {toastMsg && (
          <ParchmentScrollBox className="p-3 text-[13.5px] font-medium text-[#8e1711]">
            {toastMsg}
          </ParchmentScrollBox>
        )}

        <ParchmentScrollBox className="p-4 sm:p-6">
          <form onSubmit={handlePublishChapter} className="space-y-4">
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Tiêu đề chương
              </label>
              <input
                type="text"
                value={newChTitle}
                onChange={(e) => setNewChTitle(e.target.value)}
                placeholder={`Ví dụ: Chương ${nextNum}: Đạp Mây Vượt Biển`}
                className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14px] text-[#1e1b18]"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-[13px]">
                <label className="font-semibold text-[#1e1b18]">
                  {targetStory.format === 'truyen_tranh'
                    ? 'Lời thoại / Kịch bản khung tranh'
                    : 'Nội dung chương truyện'}
                </label>
                <span className="font-mono-web3 text-[12px] text-[#5e5446]">
                  {wordCount} từ · Gợi ý: {suggested} INK
                </span>
              </div>
              <textarea
                rows={8}
                value={newChBody}
                onChange={(e) => setNewChBody(e.target.value)}
                placeholder="Nhập nội dung chương mới tại đây..."
                className="font-serif-literary w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2.5 text-[15px] leading-relaxed text-[#1e1b18]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[13px] font-semibold text-[#1e1b18]">
                    Phí mở khóa (INK)
                  </label>
                  <button
                    type="button"
                    onClick={() => setNewChCost(String(suggested))}
                    className="text-[12px] font-semibold text-[#8e1711] underline cursor-pointer"
                  >
                    Dùng gợi ý ({suggested} INK)
                  </button>
                </div>
                <input
                  type="number"
                  min="0"
                  value={newChCost}
                  onChange={(e) => setNewChCost(e.target.value)}
                  className="font-mono-web3 w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14px] text-[#1e1b18]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                  Giới hạn ấn bản NFT chương
                </label>
                <input
                  type="number"
                  min="50"
                  value={newChSupply}
                  onChange={(e) => setNewChSupply(e.target.value)}
                  className="font-mono-web3 w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14px] text-[#1e1b18]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <SumiBrushButton onClick={() => setMode({ type: 'hub', tab: 'works' })}>
                Hủy
              </SumiBrushButton>
              <VermilionSealButton type="submit">
                <Feather className="h-4 w-4" />
                <span>Xuất bản Chương {nextNum}</span>
              </VermilionSealButton>
            </div>
          </form>
        </ParchmentScrollBox>
      </div>
    );
  }

  /* SUB-SCREEN: MEditStoryView + EditChapterSection */
  if (mode.type === 'edit_story') {
    const targetStory = stories.find((s) => s.id === mode.storyId);
    if (!targetStory) {
      setMode({ type: 'hub', tab: 'works' });
      return null;
    }

    return (
      <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-2 pb-28 sm:px-8">
        <ScreenHeader
          title={`Chỉnh sửa: ${targetStory.title}`}
          subtitle="Cập nhật thông tin tác phẩm & từng chương đã đăng"
          onBack={() => setMode({ type: 'hub', tab: 'works' })}
        />

        {toastMsg && (
          <ParchmentScrollBox className="p-3 text-[13.5px] font-medium text-[#2d5a3b]">
            {toastMsg}
          </ParchmentScrollBox>
        )}

        <ParchmentScrollBox className="space-y-4 p-4 sm:p-5">
          <div>
            <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
              Trạng thái phát hành
            </label>
            <div className="flex gap-2">
              <InkBrushButton
                active={editStatus === 'Đang ra'}
                onClick={() => setEditStatus('Đang ra')}
              >
                Đang ra
              </InkBrushButton>
              <InkBrushButton
                active={editStatus === 'Hoàn thành'}
                onClick={() => setEditStatus('Hoàn thành')}
              >
                Hoàn thành
              </InkBrushButton>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
              Tóm tắt tác phẩm
            </label>
            <textarea
              rows={3}
              value={editSummary}
              onChange={(e) => setEditSummary(e.target.value)}
              className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14px] text-[#1e1b18]"
            />
          </div>

          <div className="flex justify-end">
            <VermilionSealButton
              onClick={() => {
                onUpdateStory(targetStory.id, {
                  summary: editSummary.trim() || targetStory.summary,
                  status: editStatus,
                });
                notify('Đã lưu cập nhật tác phẩm lên sổ cái.');
              }}
            >
              Lưu thay đổi truyện
            </VermilionSealButton>
          </div>
        </ParchmentScrollBox>

        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-literary text-[18px] font-bold text-[#1e1b18]">
              Danh sách chương ({targetStory.chapters.length})
            </h2>
            <SumiBrushButton
              onClick={() => {
                setNewChTitle(`Chương ${targetStory.chapters.length + 1}: `);
                setNewChBody('');
                setMode({ type: 'write_chapter', storyId: targetStory.id });
              }}
            >
              <Plus className="h-4 w-4" />
              <span>Thêm chương mới</span>
            </SumiBrushButton>
          </div>

          {targetStory.chapters.map((ch) => (
            <ParchmentScrollBox
              key={ch.id}
              className="flex items-center justify-between gap-3 p-3.5"
            >
              <div className="min-w-0">
                <p className="font-serif-literary truncate text-[15px] font-semibold text-[#1e1b18]">
                  {ch.title}
                </p>
                <p className="text-[12px] text-[#4e463c]">
                  Giá: {ch.inkCost} INK · Đã đúc {ch.mintedCount}/{ch.maxMintSupply}
                </p>
              </div>
              <SumiBrushButton
                onClick={() => {
                  setEditingChapter(ch);
                  setEditChTitle(ch.title);
                  setEditChBody(
                    ch.paragraphs?.join('\n\n') ||
                      ch.panels?.map((p) => p.dialogue).join('\n') ||
                      ''
                  );
                  setEditChCost(String(ch.inkCost));
                }}
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Sửa chương</span>
              </SumiBrushButton>
            </ParchmentScrollBox>
          ))}
        </section>

        {editingChapter && (
          <ParchmentModalShell
            title={`Chỉnh sửa: ${editingChapter.title}`}
            onClose={() => setEditingChapter(null)}
          >
            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                  Tiêu đề chương
                </label>
                <input
                  type="text"
                  value={editChTitle}
                  onChange={(e) => setEditChTitle(e.target.value)}
                  className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14px] text-[#1e1b18]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                  Nội dung
                </label>
                <textarea
                  rows={6}
                  value={editChBody}
                  onChange={(e) => setEditChBody(e.target.value)}
                  className="font-serif-literary w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14.5px] leading-relaxed text-[#1e1b18]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                  Phí mở khóa (INK)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editChCost}
                  onChange={(e) => setEditChCost(e.target.value)}
                  className="font-mono-web3 w-32 rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14px] text-[#1e1b18]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <SumiBrushButton onClick={() => setEditingChapter(null)}>Hủy</SumiBrushButton>
                <VermilionSealButton
                  onClick={() => {
                    onUpdateChapter(targetStory.id, editingChapter.id, {
                      title: editChTitle.trim() || editingChapter.title,
                      inkCost: Math.max(0, Number(editChCost) || 0),
                      paragraphs:
                        targetStory.format === 'truyen_chu'
                          ? editChBody
                              .split('\n')
                              .map((p) => p.trim())
                              .filter(Boolean)
                          : editingChapter.paragraphs,
                    });
                    setEditingChapter(null);
                    notify('Đã cập nhật nội dung chương.');
                  }}
                >
                  Lưu chương
                </VermilionSealButton>
              </div>
            </div>
          </ParchmentModalShell>
        )}
      </div>
    );
  }

  /* SUB-SCREEN: Dịch thuật sáng tác (Matches Screenshot 2) */
  if (mode.type === 'author_translation') {
    const myStoryIds = new Set(myStories.map((s) => s.id));
    const authorCreatedJobs = translationJobs.filter(
      (j) => myStoryIds.has(j.storyId) || j.id.startsWith('job-')
    );
    const filteredAuthorJobs =
      authorTransStoryFilter === 'all'
        ? authorCreatedJobs
        : authorCreatedJobs.filter((j) => j.storyId === authorTransStoryFilter);

    const applicantJobs = translationJobs.filter(
      (j) => j.status === 'Chờ duyệt' || j.status === 'Đang dịch'
    );

    return (
      <div className="relative z-10 mx-auto w-full max-w-4xl space-y-4 px-4 pt-2 pb-28 sm:px-8">
        <button
          type="button"
          onClick={() => setMode({ type: 'hub', tab: 'translations' })}
          className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#2c2620] hover:text-[#8e1711] cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Quay lại</span>
        </button>

        <div className="flex flex-wrap items-start justify-between gap-2">
          <h1 className="font-serif-literary text-[25px] font-medium tracking-tight text-[#1c1916]">
            Dịch thuật sáng tác
          </h1>
          <InkBrushButton
            variant="lang"
            active={false}
            onClick={() => setShowHowAuthorTransModal(true)}
          >
            Cách hoạt động
          </InkBrushButton>
        </div>

        <SegmentedInkTrack
          tabs={[
            { key: 'my_posts', label: 'Tin của tôi' },
            { key: 'applicants', label: 'Ứng viên' },
            { key: 'reports', label: 'Tố cáo' },
            { key: 'stats', label: 'Thống kê' },
          ]}
          activeKey={authorTransTab}
          onChange={(k) => setAuthorTransTab(k as typeof authorTransTab)}
        />

        {toastMsg && (
          <ParchmentScrollBox className="p-3 text-[13.5px] font-medium text-[#8e1711]">
            {toastMsg}
          </ParchmentScrollBox>
        )}

        {authorTransTab === 'my_posts' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif-literary text-[19px] font-medium text-[#1c1916]">
                  Tin tuyển theo ngôn ngữ
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#5e5446]">
                  Mỗi ngôn ngữ một tin mở · tỷ lệ chia khóa theo hợp đồng
                </p>
              </div>
              <InkBrushButton
                variant="lang"
                active
                onClick={() => {
                  setNewJobStoryId(myStories[0]?.id || stories[0]?.id || '');
                  setShowNewJobModal(true);
                }}
              >
                Đăng tin mới
              </InkBrushButton>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[12.5px] text-[#5e5446]">Bộ lọc theo bộ truyện</label>
              <select
                value={authorTransStoryFilter}
                onChange={(e) => setAuthorTransStoryFilter(e.target.value)}
                className="w-full rounded-xl border border-[#cbb793] bg-[#f7f0e2] px-4 py-2.5 text-[14px] text-[#1e1b18] focus:outline-none focus:ring-2 focus:ring-[#a41d17]"
              >
                <option value="all">Tất cả bộ truyện</option>
                {(myStories.length > 0 ? myStories : stories).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            {filteredAuthorJobs.length === 0 ? (
              <ParchmentScrollBox className="space-y-1 p-4">
                <p className="font-medium text-[14px] text-[#1e1b18]">Chưa có tin tuyển nào</p>
                <p className="text-[13px] text-[#4e463c]">
                  Bấm Đăng tin mới để tuyển dịch giả cho tác phẩm của bạn.
                </p>
              </ParchmentScrollBox>
            ) : (
              <div className="space-y-3">
                {filteredAuthorJobs.map((job) => (
                  <ParchmentScrollBox key={job.id} className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-serif-literary text-[15.5px] font-semibold text-[#1e1b18]">
                        {job.storyTitle} · {job.chapterTitle}
                      </p>
                      <SealStampBadge text={job.status} />
                    </div>
                    <p className="text-[12.5px] text-[#4e463c]">
                      {job.sourceLang} → <strong>{job.targetLang}</strong> · Thưởng{' '}
                      <span className="font-mono-web3 font-semibold text-[#8e1711]">
                        {job.bountyInk} INK
                      </span>
                    </p>
                  </ParchmentScrollBox>
                ))}
              </div>
            )}
          </div>
        )}

        {authorTransTab === 'applicants' && (
          <div className="space-y-3">
            {applicantJobs.length === 0 ? (
              <ParchmentScrollBox className="p-4 text-[13.5px] text-[#4e463c]">
                Chưa có dịch giả ứng tuyển hoặc bản dịch chờ nghiệm thu.
              </ParchmentScrollBox>
            ) : (
              applicantJobs.map((job) => (
                <ParchmentScrollBox key={job.id} className="space-y-2.5 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-serif-literary text-[15.5px] font-bold text-[#1e1b18]">
                        {job.storyTitle} · {job.chapterTitle}
                      </p>
                      <p className="text-[12.5px] text-[#4e463c]">
                        {job.sourceLang} → {job.targetLang} · Dịch giả:{' '}
                        {job.translatorName || 'Cộng đồng'}
                      </p>
                    </div>
                    <SealStampBadge text={job.status} />
                  </div>
                  {job.draftTranslation && (
                    <div className="rounded border border-[#2a241e]/20 bg-[#fbf7ee]/85 p-3 text-[13px] text-[#2c2620]">
                      <p className="font-serif-literary leading-relaxed">{job.draftTranslation}</p>
                    </div>
                  )}
                  {job.status === 'Chờ duyệt' && (
                    <div className="flex justify-end">
                      <VermilionSealButton
                        onClick={() => {
                          onApproveTranslationJob(job.id);
                          notify(`Đã nghiệm thu bản dịch ${job.targetLang}!`);
                        }}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Nghiệm thu &amp; Giải ngân</span>
                      </VermilionSealButton>
                    </div>
                  )}
                </ParchmentScrollBox>
              ))
            )}
          </div>
        )}

        {authorTransTab === 'reports' && (
          <div className="space-y-3">
            <ParchmentScrollBox className="space-y-1.5 p-4">
              <p className="font-medium text-[14.5px] text-[#1e1b18]">
                Tố cáo bản dịch kém chất lượng / dịch máy lậu
              </p>
              <p className="text-[13px] text-[#4e463c]">
                {myReports.filter((r) => r.targetType === 'Bản dịch').length === 0
                  ? 'Chưa ghi nhận tố cáo bản dịch nào từ tác phẩm của bạn.'
                  : `${myReports.filter((r) => r.targetType === 'Bản dịch').length} hồ sơ tố cáo bản dịch đang theo dõi.`}
              </p>
            </ParchmentScrollBox>
          </div>
        )}

        {authorTransTab === 'stats' && (
          <div className="grid grid-cols-3 gap-2.5">
            <ParchmentScrollBox className="p-3.5">
              <p className="text-[11px] font-semibold text-[#6d5939] uppercase">TIN ĐANG MỞ</p>
              <p className="font-mono-web3 mt-1 text-[20px] font-semibold text-[#1e1b18]">
                {authorCreatedJobs.filter((j) => j.status === 'Mở nhận').length}
              </p>
            </ParchmentScrollBox>
            <ParchmentScrollBox className="p-3.5">
              <p className="text-[11px] font-semibold text-[#6d5939] uppercase">ĐÃ NGHIỆM THU</p>
              <p className="font-mono-web3 mt-1 text-[20px] font-semibold text-[#1e1b18]">
                {translationJobs.filter((j) => j.status === 'Đã nghiệm thu').length}
              </p>
            </ParchmentScrollBox>
            <ParchmentScrollBox className="p-3.5">
              <p className="text-[11px] font-semibold text-[#6d5939] uppercase">TỔNG THƯỞNG INK</p>
              <p className="font-mono-web3 mt-1 text-[20px] font-semibold text-[#8e1711]">
                {translationJobs
                  .filter((j) => j.status === 'Đã nghiệm thu')
                  .reduce((a, b) => a + b.bountyInk, 0)}{' '}
                INK
              </p>
            </ParchmentScrollBox>
          </div>
        )}

        {/* Modal: Cách hoạt động (Dịch thuật sáng tác) */}
        {showHowAuthorTransModal && (
          <ParchmentModalShell
            title="Cách hoạt động · Dịch thuật sáng tác"
            subtitle="Tuyển dịch giả và chia sẻ doanh thu mở khóa chương"
            onClose={() => setShowHowAuthorTransModal(false)}
            maxWidthClass="max-w-md"
          >
            <div className="space-y-3 text-[13.5px] leading-relaxed text-[#2c2620]">
              <ParchmentScrollBox className="p-3.5">
                1. Mỗi ngôn ngữ đích chỉ mở một tin tuyển đang hoạt động cho mỗi bộ truyện để đảm
                bảo nhất quán văn phong.
              </ParchmentScrollBox>
              <ParchmentScrollBox className="p-3.5">
                2. Chỉ những dịch giả đã vượt qua kỳ thi và sở hữu Chứng chỉ Dịch giả ACTIVE đúng
                chiều ngôn ngữ mới có thể nhận dịch.
              </ParchmentScrollBox>
              <ParchmentScrollBox className="p-3.5">
                3. Khi nghiệm thu bản dịch đạt chuẩn, hệ thống giải ngân thưởng INK từ Escrow và
                mở khóa ngôn ngữ mới trên trang Khám phá.
              </ParchmentScrollBox>
            </div>
          </ParchmentModalShell>
        )}

        {/* Modal: Đăng tin tuyển dịch giả */}
        {showNewJobModal && (
          <ParchmentModalShell
            title="Đăng tin tuyển dịch giả"
            subtitle="Mở tin tuyển theo ngôn ngữ đích cho tác phẩm của bạn"
            onClose={() => setShowNewJobModal(false)}
            maxWidthClass="max-w-md"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const picked =
                  stories.find((s) => s.id === newJobStoryId) || myStories[0] || stories[0];
                if (!picked) {
                  notify('Vui lòng xuất bản ít nhất 1 truyện trước khi đăng tin tuyển.');
                  setShowNewJobModal(false);
                  return;
                }
                const sourceLang = picked.languages[0] || 'Tiếng Việt';
                onCreateTranslationJob(
                  picked.id,
                  picked.title,
                  sourceLang,
                  newJobTargetLang,
                  Math.max(10, Number(newJobBounty) || 40),
                  newJobChapterTitle.trim() || 'Chương 1',
                  newJobExcerpt.trim() || picked.summary
                );
                setShowNewJobModal(false);
                setNewJobExcerpt('');
                notify(`Đã đăng tin tuyển dịch ${sourceLang} → ${newJobTargetLang}!`);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[#1e1b18]">
                  Chọn bộ truyện
                </label>
                <select
                  value={newJobStoryId}
                  onChange={(e) => setNewJobStoryId(e.target.value)}
                  className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px]"
                >
                  {(myStories.length > 0 ? myStories : stories).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[#1e1b18]">
                    Ngôn ngữ đích
                  </label>
                  <select
                    value={newJobTargetLang}
                    onChange={(e) => setNewJobTargetLang(e.target.value as TranslationLanguage)}
                    className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-2.5 py-2 text-[13px]"
                  >
                    {ORIGIN_LANGUAGE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.value}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[#1e1b18]">
                    Thưởng (INK)
                  </label>
                  <input
                    type="number"
                    min="10"
                    value={newJobBounty}
                    onChange={(e) => setNewJobBounty(e.target.value)}
                    className="font-mono-web3 w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[#1e1b18]">
                  Tên chương thử thách
                </label>
                <input
                  type="text"
                  value={newJobChapterTitle}
                  onChange={(e) => setNewJobChapterTitle(e.target.value)}
                  className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[#1e1b18]">
                  Đoạn trích kiểm tra năng lực
                </label>
                <textarea
                  rows={3}
                  value={newJobExcerpt}
                  onChange={(e) => setNewJobExcerpt(e.target.value)}
                  placeholder="Dán đoạn trích ngắn từ chương để dịch giả thử sức..."
                  className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13px]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <SumiBrushButton onClick={() => setShowNewJobModal(false)}>Hủy</SumiBrushButton>
                <VermilionSealButton type="submit">Đăng tin tuyển</VermilionSealButton>
              </div>
            </form>
          </ParchmentModalShell>
        )}
      </div>
    );
  }

  /* SUB-SCREEN: Trung tâm dịch thuật (Matches Screenshot 3) */
  if (mode.type === 'translator_center') {
    const translatorCert = certs.find((c) => c.track === 'translator');
    const isCertActive = Boolean(translatorCert?.certified);

    const openJobs = translationJobs.filter((j) => j.status === 'Mở nhận');
    const assignedJobs = translationJobs.filter(
      (j) => j.status === 'Đang dịch' || j.status === 'Chờ duyệt'
    );

    const filteredOpenJobs = openJobs.filter((job) => {
      const parentStory = stories.find((s) => s.id === job.storyId);
      const storyFormat: StoryFormat = parentStory?.format || 'truyen_chu';
      if (transFormatFilter !== 'all' && storyFormat !== transFormatFilter) return false;
      if (transFilterMode === 'eligible' && !isCertActive) return false;
      if (transSearchQuery.trim()) {
        const q = transSearchQuery.trim().toLowerCase();
        const hit =
          job.storyTitle.toLowerCase().includes(q) ||
          job.chapterTitle.toLowerCase().includes(q) ||
          (parentStory?.author.toLowerCase().includes(q) ?? false) ||
          (parentStory?.genre.toLowerCase().includes(q) ?? false);
        if (!hit) return false;
      }
      return true;
    });

    const activeWorkJob = translationJobs.find((j) => j.id === workingJobId);

    return (
      <div className="relative z-10 mx-auto w-full max-w-4xl space-y-4 px-4 pt-2 pb-28 sm:px-8">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMode({ type: 'hub', tab: 'translations' })}
            className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#2c2620] hover:text-[#8e1711] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Quay lại</span>
          </button>

          <InkBrushButton
            variant="lang"
            active={false}
            onClick={() => setShowHowTransCenterModal(true)}
          >
            Cách hoạt động
          </InkBrushButton>
        </div>

        <h1 className="font-serif-literary text-[25px] font-medium tracking-tight text-[#1c1916]">
          Trung tâm dịch thuật
        </h1>

        <SegmentedInkTrack
          tabs={[
            { key: 'recruit', label: 'Tuyển dụng' },
            { key: 'assigned', label: 'Phụ trách' },
            { key: 'stats', label: 'Thống kê' },
          ]}
          activeKey={transCenterTab}
          onChange={(k) => setTransCenterTab(k as typeof transCenterTab)}
        />

        {toastMsg && (
          <ParchmentScrollBox className="p-3 text-[13.5px] font-medium text-[#8e1711]">
            {toastMsg}
          </ParchmentScrollBox>
        )}

        {transCenterTab === 'recruit' && (
          <div className="space-y-4">
            {/* Certificate Notice Card */}
            <ParchmentScrollBox className="space-y-3 p-4">
              {!isCertActive ? (
                <>
                  <p className="font-medium text-[14px] text-[#1e1b18]">
                    Bạn chưa có chứng chỉ dịch giả nào.
                  </p>
                  <p className="text-[13px] leading-relaxed text-[#2c2620]">
                    Mọi tin tuyển bên dưới vẫn hiển thị để bạn xem; chỉ tin khớp đúng chiều Chứng
                    chỉ Dịch giả ACTIVE mới nhận được. Thi chứng chỉ miễn phí.
                  </p>
                  <VermilionSealButton onClick={onOpenTranslatorExam} className="w-full">
                    Thi Chứng chỉ Dịch giả
                  </VermilionSealButton>
                </>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-[14px] text-[#1e1b18]">
                      Chứng chỉ Dịch giả ACTIVE · {translatorCert?.certCode}
                    </p>
                    <p className="text-[12.5px] text-[#4e463c]">
                      Cặp ngôn ngữ được cấp phép: {translatorCert?.language || 'Đa ngôn ngữ'}
                    </p>
                  </div>
                  <SealStampBadge text="ACTIVE" />
                </div>
              )}
            </ParchmentScrollBox>

            {/* Filter Card: TÌM & LỌC TIN TUYỂN DỤNG */}
            <ParchmentScrollBox className="space-y-3 p-4">
              <p className="text-[11.5px] font-semibold tracking-[0.06em] text-[#9c1811] uppercase">
                TÌM &amp; LỌC TIN TUYỂN DỤNG
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTransFilterMode('all')}
                  className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                    transFilterMode === 'all'
                      ? 'bg-[#a41d17] text-[#faf4e8]'
                      : 'border border-[#b9a37d] bg-[#e5d2b0] text-[#2c2620]'
                  }`}
                >
                  Tất cả tin
                </button>
                <button
                  type="button"
                  onClick={() => setTransFilterMode('eligible')}
                  className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                    transFilterMode === 'eligible'
                      ? 'bg-[#a41d17] text-[#faf4e8]'
                      : 'border border-[#b9a37d] bg-[#e5d2b0] text-[#2c2620]'
                  }`}
                >
                  Có thể nhận
                </button>
              </div>

              <input
                type="text"
                value={transSearchQuery}
                onChange={(e) => setTransSearchQuery(e.target.value)}
                placeholder="Tìm truyện, tác giả, thể loại..."
                aria-label="Tìm truyện, tác giả, thể loại"
                className="w-full rounded-full border border-[#cbb793] bg-[#f7f0e2] px-4 py-2 text-[14px] text-[#1e1b18] placeholder-[#6d6253] focus:outline-none focus:ring-2 focus:ring-[#a41d17]"
              />

              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: 'all', label: 'Tất cả' },
                    { key: 'truyen_chu', label: 'Truyện chữ' },
                    { key: 'truyen_tranh', label: 'Truyện tranh' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTransFormatFilter(item.key)}
                    className={`rounded-full px-3 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                      transFormatFilter === item.key
                        ? 'bg-[#a41d17] text-[#faf4e8]'
                        : 'border border-[#b9a37d] bg-[#dfc79c]/80 text-[#2c2620]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <p className="text-[12.5px] leading-relaxed text-[#2c2620]">
                Hiển thị mọi tin tuyển đang mở của mọi tác giả; tin chưa khớp đúng chiều chứng chỉ
                Dịch giả ACTIVE sẽ hiện lý do và không cho nhận nhiệm vụ.
              </p>
            </ParchmentScrollBox>

            {/* Open Jobs Section */}
            <div className="space-y-2.5">
              <p className="text-[11.5px] font-semibold tracking-[0.06em] text-[#9c1811] uppercase">
                TIN TUYỂN ĐANG MỞ
              </p>

              {filteredOpenJobs.length === 0 ? (
                <ParchmentScrollBox className="p-3.5 text-[13px] text-[#2c2620]">
                  Không có tin tuyển nào khớp từ khóa, ngôn ngữ và định dạng đang lọc.
                </ParchmentScrollBox>
              ) : (
                <div className="space-y-2.5">
                  {filteredOpenJobs.map((job) => (
                    <ParchmentScrollBox key={job.id} className="space-y-2.5 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-serif-literary text-[15.5px] font-bold text-[#1e1b18]">
                            {job.storyTitle} · {job.chapterTitle}
                          </h3>
                          <p className="text-[12.5px] text-[#4e463c]">
                            {job.sourceLang} → <strong>{job.targetLang}</strong> ·{' '}
                            {job.wordCount} từ · Thưởng{' '}
                            <span className="font-mono-web3 font-semibold text-[#8e1711]">
                              {job.bountyInk} INK
                            </span>
                          </p>
                        </div>
                        <SealStampBadge text={job.status} />
                      </div>

                      <p className="rounded border border-[#2a241e]/15 bg-[#fbf7ee]/75 p-2.5 font-serif-literary text-[13px] italic text-[#2c2620]">
                        &ldquo;{job.sourceExcerpt}&rdquo;
                      </p>

                      {!isCertActive ? (
                        <p className="text-[12px] font-medium text-[#8e1711]">
                          Chưa thể nhận: cần Chứng chỉ Dịch giả ACTIVE chiều {job.sourceLang} →{' '}
                          {job.targetLang}.
                        </p>
                      ) : (
                        <div className="flex justify-end">
                          <VermilionSealButton
                            onClick={() => {
                              onClaimTranslationJob(job.id);
                              setTransCenterTab('assigned');
                              notify(`Đã nhận dịch ${job.storyTitle} (${job.targetLang}).`);
                            }}
                          >
                            Nhận dịch chương này
                          </VermilionSealButton>
                        </div>
                      )}
                    </ParchmentScrollBox>
                  ))}
                </div>
              )}

              <p className="text-[12.5px] text-[#5e5446]">
                {filteredOpenJobs.length} tin hiển thị
              </p>
            </div>
          </div>
        )}

        {transCenterTab === 'assigned' && (
          <div className="space-y-3">
            {assignedJobs.length === 0 ? (
              <ParchmentScrollBox className="p-4 text-[13.5px] text-[#4e463c]">
                Bạn chưa nhận gói dịch nào. Hãy chọn một tin phù hợp ở mục Tuyển dụng.
              </ParchmentScrollBox>
            ) : (
              assignedJobs.map((job) => (
                <ParchmentScrollBox key={job.id} className="space-y-2.5 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-serif-literary text-[15.5px] font-bold text-[#1e1b18]">
                      {job.storyTitle} · {job.chapterTitle} ({job.sourceLang} → {job.targetLang})
                    </p>
                    <SealStampBadge text={job.status} />
                  </div>
                  {job.status === 'Đang dịch' && (
                    <div className="flex justify-end">
                      <VermilionSealButton
                        onClick={() => {
                          setWorkingJobId(job.id);
                          setDraftWorkText(job.draftTranslation || '');
                        }}
                      >
                        <Edit3 className="h-4 w-4" />
                        <span>Mở bàn dịch &amp; Nộp bài</span>
                      </VermilionSealButton>
                    </div>
                  )}
                </ParchmentScrollBox>
              ))
            )}
          </div>
        )}

        {transCenterTab === 'stats' && (
          <div className="grid grid-cols-3 gap-2.5">
            <ParchmentScrollBox className="p-3.5">
              <p className="text-[11px] font-semibold text-[#6d5939] uppercase">TIN ĐANG MỞ</p>
              <p className="font-mono-web3 mt-1 text-[20px] font-semibold text-[#1e1b18]">
                {openJobs.length}
              </p>
            </ParchmentScrollBox>
            <ParchmentScrollBox className="p-3.5">
              <p className="text-[11px] font-semibold text-[#6d5939] uppercase">ĐANG PHỤ TRÁCH</p>
              <p className="font-mono-web3 mt-1 text-[20px] font-semibold text-[#1e1b18]">
                {assignedJobs.length}
              </p>
            </ParchmentScrollBox>
            <ParchmentScrollBox className="p-3.5">
              <p className="text-[11px] font-semibold text-[#6d5939] uppercase">ĐÃ NGHIỆM THU</p>
              <p className="font-mono-web3 mt-1 text-[20px] font-semibold text-[#2d5a3b]">
                {translationJobs.filter((j) => j.status === 'Đã nghiệm thu').length}
              </p>
            </ParchmentScrollBox>
          </div>
        )}

        {/* Modal: Cách hoạt động (Trung tâm dịch thuật) */}
        {showHowTransCenterModal && (
          <ParchmentModalShell
            title="Cách hoạt động · Trung tâm dịch thuật"
            subtitle="Điều kiện nhận dịch và chi trả thưởng INK"
            onClose={() => setShowHowTransCenterModal(false)}
            maxWidthClass="max-w-md"
          >
            <div className="space-y-3 text-[13.5px] leading-relaxed text-[#2c2620]">
              <ParchmentScrollBox className="p-3.5">
                • Cần vượt qua bài thi Chứng chỉ Dịch giả miễn phí để kích hoạt trạng thái ACTIVE.
              </ParchmentScrollBox>
              <ParchmentScrollBox className="p-3.5">
                • Tác giả không thể tự nhận dịch cho chính tác phẩm của mình để bảo đảm kiểm duyệt
                độc lập.
              </ParchmentScrollBox>
            </div>
          </ParchmentModalShell>
        )}

        {/* Modal: Nộp bản dịch */}
        {activeWorkJob && (
          <ParchmentModalShell
            title={`Nộp bản dịch · ${activeWorkJob.storyTitle}`}
            subtitle={`${activeWorkJob.sourceLang} → ${activeWorkJob.targetLang}`}
            onClose={() => setWorkingJobId(null)}
          >
            <div className="space-y-3.5">
              <ParchmentScrollBox className="p-3 text-[13px]">
                <p className="font-serif-literary italic text-[#2c2620]">
                  {activeWorkJob.sourceExcerpt}
                </p>
              </ParchmentScrollBox>
              <textarea
                rows={5}
                value={draftWorkText}
                onChange={(e) => setDraftWorkText(e.target.value)}
                placeholder="Nhập bản dịch hoàn chỉnh tại đây..."
                className="font-serif-literary w-full rounded border border-[#2a241e] bg-[#fbf7ee] p-3 text-[14.5px]"
              />
              <label className="flex items-center gap-2 text-[13px] text-[#2c2620] cursor-pointer">
                <input
                  type="checkbox"
                  checked={aiAssistedWork}
                  onChange={(e) => setAiAssistedWork(e.target.checked)}
                  className="accent-[#a41d17]"
                />
                <span>Công khai có sử dụng AI hỗ trợ hậu kỳ</span>
              </label>
              <div className="flex justify-end gap-2">
                <SumiBrushButton onClick={() => setWorkingJobId(null)}>Hủy</SumiBrushButton>
                <VermilionSealButton
                  onClick={() => {
                    if (draftWorkText.trim().length < 20) return;
                    onSubmitTranslationJob(activeWorkJob.id, draftWorkText.trim(), aiAssistedWork);
                    setWorkingJobId(null);
                    notify('Đã nộp bản dịch để tác giả nghiệm thu!');
                  }}
                >
                  <Send className="h-4 w-4" />
                  <span>Gửi nghiệm thu</span>
                </VermilionSealButton>
              </div>
            </div>
          </ParchmentModalShell>
        )}
      </div>
    );
  }

  /* =========================
     MAIN MStudioView HUB (Matches Screenshot 2)
     ========================= */
  const activeTab = mode.tab;

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl space-y-4 px-4 pt-2 pb-28 sm:px-8">
      {/* Page Title */}
      <h1 className="font-serif-literary text-[26px] font-bold tracking-tight text-[#1c1916]">
        Sáng tác
      </h1>

      {/* Continuous Dry-Brush Track Tabs: Tổng quan | Tác phẩm | Dịch thuật | NFT */}
      <SegmentedInkTrack
        tabs={[
          { key: 'overview', label: 'Tổng quan' },
          { key: 'works', label: 'Tác phẩm' },
          { key: 'translations', label: 'Dịch thuật' },
          { key: 'nft', label: 'NFT' },
        ]}
        activeKey={activeTab}
        onChange={(k) => setMode({ type: 'hub', tab: k as typeof activeTab })}
      />

      {toastMsg && (
        <ParchmentScrollBox className="p-3 text-[13.5px] font-medium text-[#8e1711]">
          {toastMsg}
        </ParchmentScrollBox>
      )}

      {/* TAB 1: Tổng quan (Matches Screenshot 2 exact cards & hierarchy) */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Dark Charcoal Hero Card: KÝ QUỸ TÁC PHẨM · 365 NGÀY */}
          <DarkInkCard className="space-y-3">
            <div>
              <p className="text-[11px] font-medium tracking-[0.07em] text-[#cbb692]">
                KÝ QUỸ TÁC PHẨM · 365 NGÀY
              </p>
              <p className="font-mono-web3 mt-1.5 text-[28px] font-semibold text-[#f3dec0]">
                {escrowDepositInk.toLocaleString('en-US')} INK
              </p>
              <p className="mt-0.5 text-[13px] text-[#b4a895]">
                Tổng số INK đang ký quỹ
              </p>
            </div>
            <GoldenBrushButton onClick={() => setShowEscrowDetail(true)}>
              Xem chi tiết
            </GoldenBrushButton>
          </DarkInkCard>

          {/* Tố cáo của tôi Section */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <h2 className="font-serif-literary text-[19px] font-semibold text-[#1c1916]">
                  Tố cáo của tôi
                </h2>
                <span className="rounded-md bg-[#dfb9a6]/80 px-2 py-0.5 text-[11.5px] font-semibold text-[#9c1811]">
                  {myReports.length} vụ
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowReportModal(true)}
                className="text-[13.5px] font-medium text-[#24201c] transition-colors hover:text-[#8e1711] cursor-pointer"
              >
                Gửi tố cáo mới · 20 INK
              </button>
            </div>

            {myReports.length === 0 ? (
              <ParchmentScrollBox className="space-y-1 p-4">
                <p className="font-medium text-[14px] text-[#1e1b18]">
                  Bạn chưa gửi tố cáo nào
                </p>
                <p className="text-[13px] leading-relaxed text-[#4e463c]">
                  Mỗi tố cáo cần cọc 20 INK và bằng chứng đối chiếu. Tố cáo đúng được hoàn 20 INK
                  và chia 20% từ cọc tác phẩm vi phạm.
                </p>
              </ParchmentScrollBox>
            ) : (
              <div className="space-y-2.5">
                {myReports.map((rep) => (
                  <ParchmentScrollBox key={rep.id} className="space-y-1.5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-serif-literary text-[15px] font-bold text-[#1e1b18]">
                        {rep.storyTitle}
                      </p>
                      <SealStampBadge text={rep.status} />
                    </div>
                    <p className="text-[12.5px] text-[#4e463c]">
                      {rep.category} · Cọc 20 INK · {rep.createdAt}
                    </p>
                    <p className="text-[13px] text-[#2c2620]">{rep.reason}</p>
                  </ParchmentScrollBox>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: Tác phẩm (Matches 2 Reference Screenshots) */}
      {activeTab === 'works' && (
        <div className="space-y-4">
          {/* 1. Three KPI Parchment Cards */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <ParchmentScrollBox className="flex flex-col justify-between p-3 sm:p-4">
              <p className="text-[10px] font-semibold tracking-[0.04em] text-[#6d5939] uppercase sm:text-[11px]">
                TỔNG SỐ TÁC PHẨM
              </p>
              <p className="font-mono-web3 mt-1 text-[18px] font-semibold text-[#1e1b18] sm:text-[21px]">
                {myStories.length}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#4e463c] sm:text-[12px]">
                {myDraftCount} bản nháp · mọi định dạng
              </p>
            </ParchmentScrollBox>

            <ParchmentScrollBox className="flex flex-col justify-between p-3 sm:p-4">
              <p className="text-[10px] font-semibold tracking-[0.04em] text-[#6d5939] uppercase sm:text-[11px]">
                TỔNG LƯỢT ĐỌC
              </p>
              <p className="font-mono-web3 mt-1 text-[18px] font-semibold text-[#1e1b18] sm:text-[21px]">
                {myTotalReads.toLocaleString('en-US')}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#4e463c] sm:text-[12px]">
                gộp mọi bộ truyện
              </p>
            </ParchmentScrollBox>

            <ParchmentScrollBox className="flex flex-col justify-between p-3 sm:p-4">
              <p className="text-[10px] font-semibold tracking-[0.04em] text-[#6d5939] uppercase sm:text-[11px]">
                INK MỞ KHÓA CHƯƠNG
              </p>
              <p className="font-mono-web3 mt-1 text-[18px] font-semibold text-[#1e1b18] sm:text-[21px]">
                {myUnlockInk.toLocaleString('en-US')} INK
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#4e463c] sm:text-[12px]">
                ≈ {myUnlockPiApprox} Pi · độc giả đã trả, mọi bộ truyện
              </p>
            </ParchmentScrollBox>
          </div>

          {/* 2. Full-Width Vermilion CTA */}
          <VermilionSealButton
            onClick={() => setMode({ type: 'publish' })}
            className="w-full"
          >
            <Plus className="h-4 w-4" />
            <span>Đăng truyện mới</span>
          </VermilionSealButton>

          {/* 3. Tìm & lọc tác phẩm Card */}
          <ParchmentScrollBox className="space-y-3 p-4 sm:p-5">
            <div>
              <h2 className="font-serif-literary text-[19px] font-medium text-[#1e1b18]">
                Tìm &amp; lọc tác phẩm
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#5e5446]">
                Định dạng · 8 thể loại chuẩn · nguồn gốc
              </p>
            </div>

            <input
              type="text"
              value={worksSearch}
              onChange={(e) => setWorksSearch(e.target.value)}
              placeholder="Tìm theo tên truyện"
              aria-label="Tìm theo tên truyện"
              className="w-full rounded-full border border-[#cbb793] bg-[#f7f0e2] px-4 py-2 text-[14px] text-[#1e1b18] placeholder-[#6d6253] focus:outline-none focus:ring-2 focus:ring-[#a41d17]"
            />

            {/* Định dạng */}
            <div className="space-y-1.5">
              <p className="text-[12px] font-medium text-[#5e5446]">Định dạng</p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: 'all', label: 'Tất cả' },
                    { key: 'truyen_chu', label: 'NOVEL' },
                    { key: 'truyen_tranh', label: 'COMIC' },
                  ] as const
                ).map((item, idx) => (
                  <InkBrushButton
                    key={item.key}
                    variant="lang"
                    shapeSeed={idx}
                    active={worksFormatFilter === item.key}
                    onClick={() => setWorksFormatFilter(item.key)}
                  >
                    {item.label}
                  </InkBrushButton>
                ))}
              </div>
            </div>

            {/* Thể loại chuẩn (8 thể loại) */}
            <div className="space-y-1.5">
              <p className="text-[12px] font-medium text-[#5e5446]">Thể loại chuẩn</p>
              <div className="flex flex-wrap gap-2">
                <InkBrushButton
                  variant="lang"
                  shapeSeed={0}
                  active={worksGenreFilter === 'all'}
                  onClick={() => setWorksGenreFilter('all')}
                >
                  Tất cả thể loại
                </InkBrushButton>
                {STUDIO_GENRES.map((g, idx) => (
                  <InkBrushButton
                    key={g}
                    variant="lang"
                    shapeSeed={(idx + 1) % 3}
                    active={worksGenreFilter === g}
                    onClick={() => setWorksGenreFilter(g)}
                  >
                    {g}
                  </InkBrushButton>
                ))}
              </div>
            </div>

            {/* Nguồn gốc */}
            <div className="space-y-1.5">
              <p className="text-[12px] font-medium text-[#5e5446]">Nguồn gốc</p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: 'all', label: 'Tất cả nguồn' },
                    { key: 'original', label: 'Tự sáng tác' },
                    { key: 'web2', label: 'Nguồn Web2' },
                  ] as const
                ).map((item, idx) => (
                  <InkBrushButton
                    key={item.key}
                    variant="lang"
                    shapeSeed={idx}
                    active={worksOriginFilter === item.key}
                    onClick={() => setWorksOriginFilter(item.key)}
                  >
                    {item.label}
                  </InkBrushButton>
                ))}
              </div>
            </div>
          </ParchmentScrollBox>

          {/* 4. Count Header */}
          <p className="text-[13px] font-medium text-[#2c2620]">
            Hiển thị {filteredMyStories.length}/{myStories.length} tác phẩm
          </p>

          {/* 5. Empty State or Author Stories List */}
          {filteredMyStories.length === 0 ? (
            <SoftCreamCard className="space-y-3 p-4 sm:p-5">
              <h3 className="font-serif-literary text-[17px] font-medium text-[#1e1b18]">
                {myStories.length === 0
                  ? 'Chưa có tác phẩm nào'
                  : 'Không có tác phẩm khớp bộ lọc'}
              </h3>
              <p className="text-[13px] leading-relaxed text-[#4e463c]">
                {myStories.length === 0
                  ? 'Đăng bản nháp hoặc xuất bản tác phẩm đầu tiên trong không gian tác giả. Huy hiệu Tác giả tự kích hoạt khi có tác phẩm đã đăng.'
                  : 'Thử điều chỉnh từ khóa hoặc xóa bộ lọc để xem toàn bộ tác phẩm của bạn.'}
              </p>
              <div className="flex flex-wrap gap-2">
                <InkBrushButton active onClick={() => setMode({ type: 'publish' })}>
                  Đăng truyện mới
                </InkBrushButton>
                {myStories.length > 0 && (
                  <InkBrushButton
                    active={false}
                    onClick={() => {
                      setWorksSearch('');
                      setWorksFormatFilter('all');
                      setWorksGenreFilter('all');
                      setWorksOriginFilter('all');
                    }}
                  >
                    Xóa bộ lọc
                  </InkBrushButton>
                )}
              </div>
            </SoftCreamCard>
          ) : (
            <div className="space-y-3">
              {filteredMyStories.map((story) => (
                <ParchmentScrollBox key={story.id} className="p-4">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3.5">
                      <div className="w-14 shrink-0">
                        <StoryCoverArt
                          variant={story.coverVariant}
                          sealText={story.sealText}
                          title={story.title}
                          format={story.format}
                          customCoverUrl={story.customCoverUrl}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif-literary truncate text-[17px] font-bold text-[#1e1b18]">
                            {story.title}
                          </h3>
                          <SealStampBadge text={story.isDraft ? 'Bản nháp' : story.status} />
                        </div>
                        <p className="mt-0.5 text-[12.5px] text-[#4e463c]">
                          {story.format === 'truyen_tranh' ? 'COMIC' : 'NOVEL'} · {story.genre} ·{' '}
                          {story.originType === 'web2' ? 'Nguồn Web2' : 'Tự sáng tác'}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#5e5446]">
                          {story.chapters.length} chương · {story.reads.toLocaleString('en-US')} lượt
                          đọc
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <SumiBrushButton
                        onClick={() => {
                          setEditSummary(story.summary);
                          setEditStatus(story.status);
                          setMode({ type: 'edit_story', storyId: story.id });
                        }}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Sửa truyện</span>
                      </SumiBrushButton>
                      <VermilionSealButton
                        onClick={() => {
                          setNewChTitle(`Chương ${story.chapters.length + 1}: `);
                          setNewChBody('');
                          setMode({ type: 'write_chapter', storyId: story.id });
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Viết chương</span>
                      </VermilionSealButton>
                    </div>
                  </div>
                </ParchmentScrollBox>
              ))}
            </div>
          )}

          {/* 6. Policy Footer Note */}
          <p className="text-[12.5px] leading-relaxed text-[#4e463c]">
            Thống kê đọc đúng theo tài khoản đang xem. Mỗi tác phẩm mới ký quỹ 1.000 INK trong 365
            ngày. Xóa truyện hoàn đủ 100% cọc tố cáo cho từng người và không mở khóa sớm ký quỹ —
            không in thêm INK.
          </p>
        </div>
      )}

      {/* TAB 3: Dịch thuật (Matches Role Entry Screenshot) */}
      {activeTab === 'translations' && (
        <div className="space-y-4">
          <div>
            <h2 className="font-serif-literary text-[21px] font-medium text-[#1c1916]">
              Dịch thuật
            </h2>
            <p className="mt-0.5 text-[13px] text-[#5e5446]">
              Chọn vai trò để mở màn hình dịch thuật tương ứng.
            </p>
          </div>

          <div className="space-y-3">
            <ParchmentScrollBox
              onClick={() => setMode({ type: 'author_translation' })}
              className="flex items-center justify-between p-4"
            >
              <span className="font-serif-literary text-[16px] font-medium text-[#1e1b18]">
                Dành cho tác giả
              </span>
              <ChevronRight className="h-4.5 w-4.5 shrink-0 text-[#8e1711]" />
            </ParchmentScrollBox>

            <ParchmentScrollBox
              onClick={() => setMode({ type: 'translator_center' })}
              className="flex items-center justify-between p-4"
            >
              <span className="font-serif-literary text-[16px] font-medium text-[#1e1b18]">
                Dành cho dịch giả và độc giả
              </span>
              <ChevronRight className="h-4.5 w-4.5 shrink-0 text-[#8e1711]" />
            </ParchmentScrollBox>
          </div>
        </div>
      )}

      {/* TAB 4: NFT (Matches NFT Tác Phẩm Screenshot) */}
      {activeTab === 'nft' && (
        <div className="pt-2">
          <DarkInkCard className="px-6 py-10 text-center">
            <span className="inline-block rounded-md bg-[#d8ba7d] px-3 py-1 text-[12px] font-semibold text-[#1e1b18]">
              Đang phát triển
            </span>
            <h2 className="font-serif-literary mt-3.5 text-[26px] font-medium text-[#f5ebd6]">
              NFT Tác Phẩm
            </h2>
            <p className="mt-2 text-[13.5px] text-[#e7dcc5]">
              Tính năng đang trong giai đoạn phát triển...
            </p>
            <div className="mx-auto my-4 max-w-lg border-t border-white/15" />
            <p className="mx-auto max-w-lg text-[12.5px] leading-relaxed text-[#b4a895]">
              Công cụ phát hành và quản lý vật phẩm số gắn liền với tác phẩm đang được hoàn thiện.
              Hiện chưa mở giao dịch hay phát sinh INK thưởng.
            </p>
          </DarkInkCard>
        </div>
      )}

      {/* Modal: Chi tiết Ký quỹ 365 ngày */}
      {showEscrowDetail && (
        <ParchmentModalShell
          title="Chi tiết Ký quỹ Tác phẩm (365 ngày)"
          subtitle={`Tổng đang ký quỹ: ${escrowDepositInk} INK`}
          onClose={() => setShowEscrowDetail(false)}
          maxWidthClass="max-w-md"
        >
          <div className="space-y-3 text-[13.5px] text-[#2c2620]">
            <ParchmentScrollBox className="p-4">
              <p className="leading-relaxed">
                Khi xuất bản tác phẩm mới trên InkBay, tác giả ký quỹ bảo chứng bản quyền trong chu
                kỳ <strong>365 ngày</strong> để bảo vệ độc giả trước nạn đạo văn và nhận ưu tiên hiển
                thị.
              </p>
            </ParchmentScrollBox>
            {myStories.length === 0 ? (
              <p className="text-[#5e5446]">Hiện chưa có khoản ký quỹ tác phẩm nào.</p>
            ) : (
              myStories.map((s) => (
                <ParchmentScrollBox key={s.id} className="flex justify-between p-3">
                  <span className="font-serif-literary font-semibold">{s.title}</span>
                  <span className="font-mono-web3 font-bold text-[#8e1711]">100 INK</span>
                </ParchmentScrollBox>
              ))
            )}
          </div>
        </ParchmentModalShell>
      )}

      {/* Modal: Gửi tố cáo mới · 20 INK */}
      {showReportModal && (
        <ParchmentModalShell
          title="Gửi tố cáo mới · Cọc 20 INK"
          subtitle={`Số dư khả dụng: ${inkBalance.toLocaleString('en-US')} INK`}
          onClose={() => setShowReportModal(false)}
          maxWidthClass="max-w-md"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!repStory.trim() || !repReason.trim()) return;
              const ok = onSubmitNewReport(repStory.trim(), repType, repCat, repReason.trim());
              if (!ok) {
                notify('Cần 20 INK khả dụng để cọc gửi tố cáo. Hãy nhận INK ở mục Ví.');
                setShowReportModal(false);
                return;
              }
              setRepStory('');
              setRepReason('');
              setShowReportModal(false);
              notify('Đã gửi tố cáo (-20 INK tiền cọc bảo chứng).');
            }}
            className="space-y-3.5"
          >
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Tác phẩm / Đối tượng vi phạm
              </label>
              <input
                type="text"
                value={repStory}
                onChange={(e) => setRepStory(e.target.value)}
                placeholder="Nhập tên truyện hoặc chương..."
                className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[12.5px] font-semibold">Loại</label>
                <select
                  value={repType}
                  onChange={(e) => setRepType(e.target.value as ViolationReport['targetType'])}
                  className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-2.5 py-2 text-[13px]"
                >
                  <option value="Truyện">Truyện</option>
                  <option value="Bản dịch">Bản dịch</option>
                  <option value="Bình luận">Bình luận</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[12.5px] font-semibold">Hạng mục</label>
                <select
                  value={repCat}
                  onChange={(e) => setRepCat(e.target.value as ViolationReport['category'])}
                  className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-2.5 py-2 text-[13px]"
                >
                  <option value="Đạo văn / Sao chép">Đạo văn / Sao chép</option>
                  <option value="Dịch máy kém chất lượng">Dịch máy kém chất lượng</option>
                  <option value="Nội dung vi phạm">Nội dung vi phạm</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Bằng chứng đối chiếu
              </label>
              <textarea
                rows={3}
                value={repReason}
                onChange={(e) => setRepReason(e.target.value)}
                placeholder="Mô tả chi tiết và liên kết bằng chứng..."
                className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <SumiBrushButton onClick={() => setShowReportModal(false)}>Hủy</SumiBrushButton>
              <VermilionSealButton type="submit">Cọc 20 INK &amp; Gửi</VermilionSealButton>
            </div>
          </form>
        </ParchmentModalShell>
      )}

      {nftInspectStory && (
        <ParchmentModalShell
          title={`Sổ cái NFT · ${nftInspectStory.title}`}
          subtitle={`Royalty ${nftInspectStory.royaltyPercent ?? 10}%`}
          onClose={() => setNftInspectStory(null)}
        >
          <div className="space-y-2.5">
            {nftInspectStory.chapters.map((ch) => (
              <ParchmentScrollBox key={ch.id} className="flex items-center justify-between p-3.5">
                <div>
                  <p className="font-serif-literary text-[14.5px] font-semibold text-[#1e1b18]">
                    {ch.title}
                  </p>
                  <p className="font-mono-web3 text-[12px] text-[#5e5446]">
                    Giá đúc: {ch.inkCost} INK · {ch.publishedAt}
                  </p>
                </div>
                <span className="font-mono-web3 text-[13px] font-bold text-[#8e1711]">
                  {ch.mintedCount}/{ch.maxMintSupply}
                </span>
              </ParchmentScrollBox>
            ))}
          </div>
        </ParchmentModalShell>
      )}
    </div>
  );
};
