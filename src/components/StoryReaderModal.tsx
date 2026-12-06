import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Check,
  Coins,
  FileCheck2,
  List,
  Lock,
  MessageSquare,
  Minus,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Unlock,
  User,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Story, StoryChapter, StoryComment, TranslationLanguage } from '../types';
import {
  InkBrushButton,
  InkSegmentedTabs,
  ParchmentModalShell,
  ParchmentScrollBox,
  SealStampBadge,
  StoryCoverArt,
  SumiBrushButton,
  VermilionSealButton,
} from './ParchmentUI';

interface StoryReaderModalProps {
  story: Story;
  allStories: Story[];
  username: string | null;
  inkBalance: number;
  userStake: number;
  isBookmarked: boolean;
  unlockedChapterIds: string[];
  comments: StoryComment[];
  showAiWarningSetting: boolean;
  defaultComicMode: 'vertical' | 'paged';
  defaultNovelTheme?: 'light' | 'sepia' | 'dark';
  defaultNovelFontSize?: number;
  defaultNovelLineHeight?: 'normal' | 'wide' | 'extra_wide';
  comicAntiCopyWatermark?: boolean;
  onClose: () => void;
  onSelectOtherStory: (story: Story) => void;
  onToggleBookmark: (storyId: string) => void;
  onStakeStory: (storyId: string, amount: number) => boolean;
  onUnlockChapter: (storyId: string, chapter: StoryChapter) => boolean;
  onTipAuthor: (story: Story, amount: number) => boolean;
  onRecordRead: (storyId: string) => void;
  onAddComment: (storyId: string, content: string) => void;
  onLikeComment: (commentId: string) => void;
  onGoToWallet: () => void;
}

const ComicPanelScene: React.FC<{
  sceneType: 'mountain' | 'duel' | 'pavilion' | 'lantern';
  zoomed?: boolean;
}> = ({ sceneType, zoomed = false }) => {
  return (
    <svg
      viewBox="0 0 420 210"
      className={`w-full rounded-sm border border-[#2a241e] bg-gradient-to-b from-[#f3ead8] via-[#e7d6b7] to-[#d5bc92] transition-all ${
        zoomed ? 'h-64 sm:h-72' : 'h-48'
      }`}
      fill="none"
    >
      {sceneType === 'mountain' && (
        <>
          <circle cx="330" cy="48" r="24" fill="#a41d17" opacity="0.75" />
          <path d="M0 175 L95 88 L175 138 L265 62 L365 134 L420 108 L420 210 L0 210 Z" fill="#3a342d" opacity="0.55" />
          <path d="M0 190 L125 130 L220 172 L320 118 L420 160 L420 210 L0 210 Z" fill="#231f1a" opacity="0.78" />
          <path d="M72 132 L72 95 M62 110 L82 110" stroke="#1e1b18" strokeWidth="2.5" />
        </>
      )}
      {sceneType === 'duel' && (
        <>
          <path d="M40 168 Q210 22 385 114" stroke="#a41d17" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
          <path d="M60 182 L155 95" stroke="#1e1b18" strokeWidth="4" strokeLinecap="round" />
          <path d="M350 178 L255 88" stroke="#1e1b18" strokeWidth="4" strokeLinecap="round" />
          <circle cx="205" cy="108" r="28" stroke="#1e1b18" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.6" />
          <path d="M0 186 H420" stroke="#2a241e" strokeWidth="2" />
        </>
      )}
      {sceneType === 'pavilion' && (
        <>
          <circle cx="95" cy="52" r="22" fill="#f7f0e2" stroke="#4e463c" strokeWidth="1.5" />
          <path d="M135 98 L210 56 L285 98 Z" fill="#2a241e" />
          <path d="M150 124 L210 88 L270 124 Z" fill="#3f382f" />
          <rect x="172" y="124" width="76" height="54" stroke="#2a241e" strokeWidth="2.5" fill="#e7d6b7" />
          <path d="M120 178 H300" stroke="#2a241e" strokeWidth="3" />
          <path d="M35 192 H385" stroke="#6d6253" strokeWidth="1.5" opacity="0.6" />
        </>
      )}
      {sceneType === 'lantern' && (
        <>
          <rect x="0" y="0" width="420" height="210" fill="#26211c" opacity="0.88" />
          {[90, 175, 255, 335].map((cx, i) => (
            <g key={cx}>
              <line x1={cx} y1="0" x2={cx} y2={48 + (i % 2) * 18} stroke="#d4b98c" strokeWidth="1.5" />
              <ellipse
                cx={cx}
                cy={72 + (i % 2) * 18}
                rx="18"
                ry="24"
                fill="#c7392b"
                stroke="#e8cfa0"
                strokeWidth="1.5"
              />
              <ellipse cx={cx} cy={72 + (i % 2) * 18} rx="9" ry="14" fill="#f4b768" opacity="0.6" />
            </g>
          ))}
          <path d="M0 174 H420" stroke="#8f7247" strokeWidth="2" />
        </>
      )}
    </svg>
  );
};

export const StoryReaderModal: React.FC<StoryReaderModalProps> = ({
  story,
  allStories,
  username,
  inkBalance,
  userStake,
  isBookmarked,
  unlockedChapterIds,
  comments,
  showAiWarningSetting,
  defaultComicMode,
  defaultNovelTheme = 'sepia',
  defaultNovelFontSize = 18,
  defaultNovelLineHeight = 'wide',
  comicAntiCopyWatermark = true,
  onClose,
  onSelectOtherStory,
  onToggleBookmark,
  onStakeStory,
  onUnlockChapter,
  onTipAuthor,
  onRecordRead,
  onAddComment,
  onLikeComment,
  onGoToWallet,
}) => {
  const [detailTab, setDetailTab] = useState<'chapters' | 'chat' | 'origin' | 'staking'>('chapters');
  const [activeChapter, setActiveChapter] = useState<StoryChapter | null>(null);
  const [selectedLang, setSelectedLang] = useState<TranslationLanguage>(
    story.languages[0] || 'Tiếng Việt'
  );
  const [stakeInput, setStakeInput] = useState('50');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(defaultNovelFontSize);
  const [paperTheme, setPaperTheme] = useState<'parchment' | 'cream' | 'night'>(() => {
    if (defaultNovelTheme === 'light') return 'cream';
    if (defaultNovelTheme === 'dark') return 'night';
    return 'parchment';
  });
  const [comicMode, setComicMode] = useState<'vertical' | 'paged'>(defaultComicMode);
  const [comicPageIdx, setComicPageIdx] = useState(0);
  const [comicZoom, setComicZoom] = useState(false);

  // Sheets inside StoryDetail / Reader
  const [showAuthorSheet, setShowAuthorSheet] = useState(false);
  const [showChapterPicker, setShowChapterPicker] = useState(false);
  const [showAiWarningSheet, setShowAiWarningSheet] = useState(false);
  const [commentText, setCommentText] = useState('');

  const showToast = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 3200);
  };

  const handleOpenChapter = (chapter: StoryChapter) => {
    const isUnlocked = chapter.inkCost === 0 || unlockedChapterIds.includes(chapter.id);
    if (!isUnlocked) {
      const ok = onUnlockChapter(story.id, chapter);
      if (!ok) {
        showToast('Không đủ INK để mở khóa chương. Hãy nhận INK miễn phí ở mục Ví.');
        return;
      }
      showToast(`Đã mở khóa & đúc ấn chương ${chapter.number} (-${chapter.inkCost} INK).`);
    }
    onRecordRead(story.id);
    setComicPageIdx(0);
    setActiveChapter(chapter);
    setShowChapterPicker(false);
    if (
      showAiWarningSetting &&
      selectedLang !== story.languages[0] &&
      !chapter.translations?.[selectedLang]
    ) {
      setShowAiWarningSheet(true);
    }
  };

  const handleStake = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(stakeInput);
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast('Vui lòng nhập số INK hợp lệ.');
      return;
    }
    const ok = onStakeStory(story.id, amount);
    if (!ok) {
      showToast('Số dư INK không đủ. Vào mục Ví để nhận INK Testnet.');
      return;
    }
    showToast(`Đã stake ${amount} INK vào "${story.title}".`);
  };

  const handleTip = () => {
    const ok = onTipAuthor(story, 10);
    if (!ok) {
      showToast('Cần tối thiểu 10 INK để tặng tác giả.');
      return;
    }
    showToast(`Đã gửi 10 INK tri ân tác giả ${story.author}.`);
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(story.id, commentText.trim());
    setCommentText('');
  };

  const authorStories = allStories.filter((s) => s.author === story.author);
  const totalStaked = story.stakedInk + userStake;
  const estimatedAnnualReturn = ((Number(stakeInput) || 0) * story.apyPercent) / 100;
  const storyOriginHash =
    story.originHash || `ink_sha256_${story.id.replace(/[^a-z0-9]/gi, '').slice(0, 8)}...f91c`;

  /* =========================
     1. IMMERSIVE READER / COMIC VIEW
     ========================= */
  if (activeChapter) {
    const activeIndex = story.chapters.findIndex((c) => c.id === activeChapter.id);
    const prevChapter = activeIndex > 0 ? story.chapters[activeIndex - 1] : null;
    const nextChapter =
      activeIndex < story.chapters.length - 1 ? story.chapters[activeIndex + 1] : null;

    const translated = activeChapter.translations?.[selectedLang];
    const chapterTitle = translated?.title || activeChapter.title;
    const chapterParagraphs = translated?.paragraphs || activeChapter.paragraphs || [];
    const isUsingFallbackAi =
      selectedLang !== story.languages[0] && !translated && !activeChapter.panels;

    const themeClasses = {
      parchment: 'parchment-canvas text-[#1e1b18]',
      cream: 'bg-[#fcf8ef] text-[#221d17]',
      night: 'bg-[#1c1917] text-[#e7decb]',
    }[paperTheme];

    const panels = activeChapter.panels || [];
    const currentPanel = panels[comicPageIdx];

    return (
      <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-black/50 backdrop-blur-xs">
        <div className={`flex h-full w-full flex-col overflow-y-auto ${themeClasses}`}>
          {/* Sticky Reader Top Bar */}
          <div
            className={`sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 sm:px-8 ${
              paperTheme === 'night'
                ? 'border-[#3a332b] bg-[#1c1917]/95'
                : 'border-[#2a241e]/20 bg-[#f3ead8]/95 backdrop-blur-sm'
            }`}
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveChapter(null)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13.5px] font-medium hover:bg-black/5 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Quay lại truyện</span>
              </button>
              <button
                type="button"
                onClick={() => setShowChapterPicker(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-current/25 px-2.5 py-1 text-[12.5px] font-medium hover:bg-black/5 cursor-pointer"
              >
                <List className="h-3.5 w-3.5" />
                <span>Chọn chương ({activeIndex + 1}/{story.chapters.length})</span>
              </button>
            </div>

            {activeChapter.panels ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 rounded border border-current/25 p-0.5 text-[11.5px]">
                  <button
                    type="button"
                    onClick={() => setComicMode('vertical')}
                    className={`rounded px-2.5 py-1 cursor-pointer ${
                      comicMode === 'vertical' ? 'bg-[#a41d17] text-[#faf4e8]' : ''
                    }`}
                  >
                    Cuộn dọc
                  </button>
                  <button
                    type="button"
                    onClick={() => setComicMode('paged')}
                    className={`rounded px-2.5 py-1 cursor-pointer ${
                      comicMode === 'paged' ? 'bg-[#a41d17] text-[#faf4e8]' : ''
                    }`}
                  >
                    Từng khung
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setComicZoom((z) => !z)}
                  aria-label="Phóng to thu nhỏ khung tranh"
                  className="flex h-9 w-9 items-center justify-center rounded border border-current/25 hover:bg-black/5 cursor-pointer"
                >
                  {comicZoom ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.max(14, s - 1))}
                  aria-label="Giảm cỡ chữ"
                  className="flex h-9 w-9 items-center justify-center rounded border border-current/25 hover:bg-black/5 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono-web3 w-7 text-center text-[12px]">{fontSize}</span>
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.min(24, s + 1))}
                  aria-label="Tăng cỡ chữ"
                  className="flex h-9 w-9 items-center justify-center rounded border border-current/25 hover:bg-black/5 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>

                <div className="ml-1 flex items-center gap-1 rounded border border-current/25 p-0.5 text-[11.5px]">
                  <button
                    type="button"
                    onClick={() => setPaperTheme('parchment')}
                    className={`rounded px-2 py-1 cursor-pointer ${
                      paperTheme === 'parchment' ? 'bg-[#a41d17] text-[#faf4e8]' : ''
                    }`}
                  >
                    Giấy cổ
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaperTheme('cream')}
                    className={`rounded px-2 py-1 cursor-pointer ${
                      paperTheme === 'cream' ? 'bg-[#a41d17] text-[#faf4e8]' : ''
                    }`}
                  >
                    Sáng
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaperTheme('night')}
                    className={`rounded px-2 py-1 cursor-pointer ${
                      paperTheme === 'night' ? 'bg-[#a41d17] text-[#faf4e8]' : ''
                    }`}
                  >
                    Đêm
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Reader Body */}
          <article className="mx-auto w-full max-w-3xl flex-1 px-5 py-7 sm:px-8">
            <div className="mb-6 border-b border-current/15 pb-4">
              <p className="text-[12.5px] opacity-75">
                {story.title} · {selectedLang} · Ấn bản #{activeChapter.mintedCount}/
                {activeChapter.maxMintSupply}
              </p>
              <h1 className="font-serif-literary mt-1.5 text-[24px] font-bold sm:text-[28px]">
                {chapterTitle}
              </h1>
              {isUsingFallbackAi && (
                <button
                  type="button"
                  onClick={() => setShowAiWarningSheet(true)}
                  className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#a41d17] underline cursor-pointer"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Bản dịch {selectedLang} đang hiển thị từ nguyên tác / hỗ trợ AI</span>
                </button>
              )}
            </div>

            {feedback && (
              <div className="mb-4 rounded border border-[#8e1711] bg-[#a41d17]/10 px-3.5 py-2 text-[13px] font-medium text-[#8e1711]">
                {feedback}
              </div>
            )}

            {activeChapter.panels ? (
              comicMode === 'vertical' ? (
                <div className="space-y-6">
                  {comicAntiCopyWatermark && (
                    <div className="rounded border border-current/15 bg-black/[0.03] px-3 py-2 text-[11.5px] opacity-75">
                      Watermark bản quyền InkBay · Tài khoản: {username ? `@${username}` : 'Khách'}
                    </div>
                  )}
                  {panels.map((panel, idx) => (
                    <div
                      key={idx}
                      className="rounded border border-current/20 bg-black/[0.03] p-4"
                    >
                      <p className="mb-2 text-[12px] font-medium opacity-75">{panel.caption}</p>
                      <ComicPanelScene sceneType={panel.sceneType} zoomed={comicZoom} />
                      <p
                        className="font-serif-literary mt-3 leading-relaxed"
                        style={{ fontSize: `${fontSize}px` }}
                      >
                        {panel.dialogue}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {comicAntiCopyWatermark && (
                    <div className="rounded border border-current/15 bg-black/[0.03] px-3 py-2 text-[11.5px] opacity-75">
                      Watermark bản quyền InkBay · Tài khoản: {username ? `@${username}` : 'Khách'}
                    </div>
                  )}
                  {currentPanel && (
                    <div className="rounded border border-current/20 bg-black/[0.03] p-4">
                      <div className="mb-2 flex items-center justify-between text-[12px] opacity-75">
                        <span>{currentPanel.caption}</span>
                        <span className="font-mono-web3">
                          Khung {comicPageIdx + 1}/{panels.length}
                        </span>
                      </div>
                      <ComicPanelScene sceneType={currentPanel.sceneType} zoomed={comicZoom} />
                      <p
                        className="font-serif-literary mt-3 leading-relaxed"
                        style={{ fontSize: `${fontSize}px` }}
                      >
                        {currentPanel.dialogue}
                      </p>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <SumiBrushButton
                      disabled={comicPageIdx <= 0}
                      onClick={() => setComicPageIdx((i) => Math.max(0, i - 1))}
                    >
                      ← Khung trước
                    </SumiBrushButton>
                    <SumiBrushButton
                      disabled={comicPageIdx >= panels.length - 1}
                      onClick={() => setComicPageIdx((i) => Math.min(panels.length - 1, i + 1))}
                      shapeSeed={1}
                    >
                      Khung tiếp →
                    </SumiBrushButton>
                  </div>
                </div>
              )
            ) : (
              <div className="space-y-5">
                {chapterParagraphs.map((para, i) => (
                  <p
                    key={i}
                    className={`font-serif-literary ${
                      defaultNovelLineHeight === 'normal'
                        ? 'leading-[1.6]'
                        : defaultNovelLineHeight === 'extra_wide'
                          ? 'leading-[2.1]'
                          : 'leading-[1.85]'
                    }`}
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    {para}
                  </p>
                ))}
              </div>
            )}

            {/* Chapter Navigation Footer */}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-current/15 pt-6">
              <button
                type="button"
                disabled={!prevChapter}
                onClick={() => prevChapter && handleOpenChapter(prevChapter)}
                className="min-h-[42px] rounded-md border border-current/30 px-4 py-2 text-[13.5px] font-medium disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                ← Chương trước
              </button>

              <VermilionSealButton onClick={handleTip}>
                <Coins className="h-4 w-4" />
                <span>Tặng tác giả 10 INK</span>
              </VermilionSealButton>

              <button
                type="button"
                disabled={!nextChapter}
                onClick={() => nextChapter && handleOpenChapter(nextChapter)}
                className="min-h-[42px] rounded-md border border-current/30 px-4 py-2 text-[13.5px] font-medium disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                Chương sau →
              </button>
            </div>
          </article>
        </div>

        {/* Chapter Picker Sheet (ChapterPickerSheet) */}
        {showChapterPicker && (
          <ParchmentModalShell
            title="Chọn chương đọc"
            subtitle={story.title}
            onClose={() => setShowChapterPicker(false)}
            maxWidthClass="max-w-lg"
          >
            <div className="space-y-2">
              {story.chapters.map((ch) => {
                const isCurrent = ch.id === activeChapter.id;
                const unlocked = ch.inkCost === 0 || unlockedChapterIds.includes(ch.id);
                return (
                  <ParchmentScrollBox
                    key={ch.id}
                    onClick={() => handleOpenChapter(ch)}
                    className="flex items-center justify-between gap-3 p-3"
                  >
                    <div className="min-w-0">
                      <p
                        className={`font-serif-literary truncate text-[14.5px] font-semibold ${
                          isCurrent ? 'text-[#8e1711]' : 'text-[#1e1b18]'
                        }`}
                      >
                        {ch.title}
                      </p>
                      <p className="text-[11.5px] text-[#5e5446]">
                        {ch.publishedAt} · {ch.mintedCount}/{ch.maxMintSupply} bản
                      </p>
                    </div>
                    <span className="font-mono-web3 shrink-0 text-[12px] font-semibold text-[#1e1b18]">
                      {isCurrent ? 'Đang đọc' : unlocked ? 'Đọc ngay' : `${ch.inkCost} INK`}
                    </span>
                  </ParchmentScrollBox>
                );
              })}
            </div>
          </ParchmentModalShell>
        )}

        {/* AI Translation Warning Sheet (AiTranslationWarningSheet) */}
        {showAiWarningSheet && (
          <ParchmentModalShell
            title="Lưu ý về bản dịch hỗ trợ AI"
            subtitle="Minh bạch chất lượng dịch thuật InkBay"
            onClose={() => setShowAiWarningSheet(false)}
            maxWidthClass="max-w-md"
          >
            <div className="space-y-4">
              <ParchmentScrollBox className="p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#a41d17]" />
                  <div className="text-[13.5px] leading-relaxed text-[#2c2620]">
                    Chương này chưa có bản dịch được chứng nhận bởi Dịch giả cộng đồng cho ngôn ngữ{' '}
                    <strong>{selectedLang}</strong>. Hệ thống đang hiển thị bản gốc hoặc bản hỗ trợ tự động.
                  </div>
                </div>
              </ParchmentScrollBox>
              <p className="text-[13px] text-[#4e463c]">
                Nếu bạn có Chứng chỉ Dịch giả trên InkBay, bạn có thể vào mục{' '}
                <strong>Hồ sơ → Cổng Dịch giả</strong> để nhận dịch chương này và kiếm phần thưởng INK.
              </p>
              <div className="flex justify-end gap-2">
                <VermilionSealButton onClick={() => setShowAiWarningSheet(false)}>
                  Đã hiểu, tiếp tục đọc
                </VermilionSealButton>
              </div>
            </div>
          </ParchmentModalShell>
        )}
      </div>
    );
  }

  /* =========================
     2. STORY DETAIL VIEW (MStoryDetailView)
     ========================= */
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={story.title}
    >
      <div className="parchment-canvas relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border-2 border-[#2a241e] shadow-2xl sm:rounded-lg">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between border-b border-[#2a241e]/20 px-5 py-3.5">
          <div className="flex items-center gap-2 text-[12.5px] text-[#5e5446]">
            <span>{story.format === 'truyen_tranh' ? 'Truyện tranh' : 'Truyện chữ'}</span>
            <span>·</span>
            <span>{story.genre}</span>
          </div>
          <div className="flex items-center gap-2">
            <SumiBrushButton onClick={() => onToggleBookmark(story.id)}>
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-[#a41d17] text-[#a41d17]' : ''}`} />
              <span>{isBookmarked ? 'Đã lưu tủ sách' : 'Lưu tủ sách'}</span>
            </SumiBrushButton>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#1e1b18] hover:bg-[#1e1b18]/10 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {feedback && (
            <div className="flex items-center justify-between gap-3 rounded border border-[#8e1711] bg-[#a41d17]/10 px-3.5 py-2.5 text-[13px] font-medium text-[#75110c]">
              <span>{feedback}</span>
              {inkBalance < 20 && (
                <button
                  type="button"
                  onClick={onGoToWallet}
                  className="shrink-0 font-semibold underline cursor-pointer"
                >
                  Mở Ví
                </button>
              )}
            </div>
          )}

          {/* Story Overview */}
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="w-28 shrink-0 sm:w-32">
              <StoryCoverArt
                variant={story.coverVariant}
                sealText={story.sealText}
                title={story.title}
                format={story.format}
              />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif-literary text-[22px] font-bold text-[#1e1b18] sm:text-[25px]">
                  {story.title}
                </h2>
                <SealStampBadge text={story.status} />
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-2 text-[13.5px] text-[#4e463c]">
                <span>Tác giả:</span>
                <button
                  type="button"
                  onClick={() => setShowAuthorSheet(true)}
                  className="inline-flex items-center gap-1 font-semibold text-[#8e1711] underline decoration-[#8e1711]/40 hover:decoration-[#8e1711] cursor-pointer"
                >
                  <User className="h-3.5 w-3.5" />
                  <span>{story.author}</span>
                </button>
                <span aria-hidden="true">·</span>
                <span className="font-mono-web3 text-[12px]">{story.authorWallet}</span>
              </div>

              <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#2c2620]">
                {story.summary}
              </p>

              {/* On-chain metrics */}
              <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px]">
                <span className="font-mono-web3 font-semibold text-[#8e1711]">
                  {totalStaked.toLocaleString('en-US')} INK Staked
                </span>
                <span className="font-mono-web3 text-[#4e463c]">
                  {story.reads.toLocaleString('en-US')} lượt đọc
                </span>
                <span className="font-mono-web3 font-semibold text-[#7c5c22]">
                  APY {story.apyPercent}%
                </span>
              </div>
            </div>
          </div>

          {/* Language Selector */}
          <div>
            <div className="mb-1.5 text-[11px] font-medium tracking-[0.06em] text-[#5e5446]">
              CHỌN NGÔN NGỮ ĐỌC
            </div>
            <div className="flex flex-wrap gap-2">
              {story.languages.map((lang, idx) => (
                <InkBrushButton
                  key={lang}
                  variant="lang"
                  shapeSeed={idx}
                  active={selectedLang === lang}
                  onClick={() => setSelectedLang(lang)}
                >
                  {lang}
                </InkBrushButton>
              ))}
            </div>
          </div>

          {/* Sub-navigation Tabs inside MStoryDetailView */}
          <InkSegmentedTabs
            tabs={[
              { key: 'chapters', label: `Chương (${story.chapters.length})` },
              { key: 'staking', label: 'Stake Hộ Đạo' },
              { key: 'chat', label: `Thảo luận (${comments.length})` },
              { key: 'origin', label: 'Nguồn gốc On-chain' },
            ]}
            activeKey={detailTab}
            onChange={(k) => setDetailTab(k as typeof detailTab)}
          />

          {/* Tab 1: Chapters List */}
          {detailTab === 'chapters' && (
            <div className="space-y-2">
              {story.chapters.map((chapter) => {
                const isUnlocked =
                  chapter.inkCost === 0 || unlockedChapterIds.includes(chapter.id);
                return (
                  <ParchmentScrollBox
                    key={chapter.id}
                    onClick={() => handleOpenChapter(chapter)}
                    className="flex items-center justify-between gap-3 p-3"
                  >
                    <div className="min-w-0">
                      <p className="font-serif-literary truncate text-[15px] font-semibold text-[#1e1b18]">
                        {chapter.title}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#4e463c]">
                        {chapter.publishedAt} · Ấn bản {chapter.mintedCount}/{chapter.maxMintSupply}
                      </p>
                    </div>
                    <div className="shrink-0">
                      {isUnlocked ? (
                        <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#2d5a3b]">
                          {chapter.inkCost === 0 ? (
                            <>
                              <Unlock className="h-3.5 w-3.5" />
                              <span>Miễn phí</span>
                            </>
                          ) : (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Đã sở hữu</span>
                            </>
                          )}
                        </span>
                      ) : (
                        <span className="font-mono-web3 inline-flex items-center gap-1 rounded-[2px] border border-[#8e1711] bg-[#a41d17] px-2.5 py-1 text-[12px] font-semibold text-[#faf4e8]">
                          <Lock className="h-3 w-3" />
                          <span>{chapter.inkCost} INK</span>
                        </span>
                      )}
                    </div>
                  </ParchmentScrollBox>
                );
              })}
            </div>
          )}

          {/* Tab 2: MStoryStakingView */}
          {detailTab === 'staking' && (
            <div className="space-y-4">
              <ParchmentScrollBox className="p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-serif-literary text-[16px] font-semibold text-[#1e1b18]">
                      Stake INK hộ đạo tác phẩm
                    </p>
                    <p className="text-[12.5px] text-[#4e463c]">
                      Bạn đang stake:{' '}
                      <span className="font-mono-web3 font-semibold text-[#8e1711]">
                        {userStake.toLocaleString('en-US')} INK
                      </span>{' '}
                      · Khả dụng: {inkBalance.toLocaleString('en-US')} INK
                    </p>
                  </div>
                  <form onSubmit={handleStake} className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      value={stakeInput}
                      onChange={(e) => setStakeInput(e.target.value)}
                      aria-label="Số lượng INK muốn stake"
                      className="font-mono-web3 w-24 rounded border border-[#2a241e] bg-[#fbf7ee] px-2.5 py-2 text-[13.5px] text-[#1e1b18]"
                    />
                    <VermilionSealButton type="submit">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Stake INK</span>
                    </VermilionSealButton>
                  </form>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#2a241e]/15 pt-3 text-[12.5px]">
                  <div>
                    <p className="text-[#5e5446]">Tổng Pool truyện</p>
                    <p className="font-mono-web3 font-semibold text-[#1e1b18]">
                      {totalStaked.toLocaleString('en-US')} INK
                    </p>
                  </div>
                  <div>
                    <p className="text-[#5e5446]">Lợi suất APY</p>
                    <p className="font-mono-web3 font-semibold text-[#7c5c22]">
                      {story.apyPercent}% / năm
                    </p>
                  </div>
                  <div>
                    <p className="text-[#5e5446]">Ước tính nhận/năm</p>
                    <p className="font-mono-web3 font-semibold text-[#2d5a3b]">
                      +{estimatedAnnualReturn.toFixed(1)} INK
                    </p>
                  </div>
                </div>
              </ParchmentScrollBox>
            </div>
          )}

          {/* Tab 3: StoryChat */}
          {detailTab === 'chat' && (
            <div className="space-y-3">
              <form onSubmit={handleSendComment} className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={
                    username
                      ? `Bình luận với tư cách @${username}...`
                      : 'Viết cảm nhận của bạn về bộ truyện...'
                  }
                  className="flex-1 rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px] text-[#1e1b18] focus:outline-none focus:ring-2 focus:ring-[#a41d17]"
                />
                <VermilionSealButton type="submit">
                  <Send className="h-3.5 w-3.5" />
                  <span>Gửi</span>
                </VermilionSealButton>
              </form>

              {comments.length === 0 ? (
                <ParchmentScrollBox>
                  <p className="text-[13.5px] text-[#4e463c]">
                    Chưa có thảo luận nào. Hãy là độc giả đầu tiên để lại bút tích!
                  </p>
                </ParchmentScrollBox>
              ) : (
                comments.map((cmt) => (
                  <ParchmentScrollBox key={cmt.id} className="p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-serif-literary text-[14px] font-bold text-[#1e1b18]">
                          @{cmt.author}
                        </span>
                        {cmt.roleTag && (
                          <span className="text-[11px] font-medium text-[#8e1711]">
                            · {cmt.roleTag}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#6d6253]">{cmt.timestamp}</span>
                    </div>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#2c2620]">
                      {cmt.content}
                    </p>
                    <button
                      type="button"
                      onClick={() => onLikeComment(cmt.id)}
                      className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium text-[#5e5446] hover:text-[#8e1711] cursor-pointer"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span className="font-mono-web3">{cmt.likes}</span>
                    </button>
                  </ParchmentScrollBox>
                ))
              )}
            </div>
          )}

          {/* Tab 4: StoryOriginComponents */}
          {detailTab === 'origin' && (
            <ParchmentScrollBox className="space-y-3 p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#2d5a3b]" />
                <h3 className="font-serif-literary text-[16px] font-bold text-[#1e1b18]">
                  Chứng thực Nguồn gốc On-chain (Story Origin)
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-3 border-t border-[#2a241e]/15 pt-3 text-[13px] sm:grid-cols-2">
                <div>
                  <p className="text-[#5e5446]">Mã băm nguyên tác (SHA-256)</p>
                  <p className="font-mono-web3 font-semibold text-[#1e1b18]">{storyOriginHash}</p>
                </div>
                <div>
                  <p className="text-[#5e5446]">Ví tác giả xác thực</p>
                  <p className="font-mono-web3 font-semibold text-[#1e1b18]">{story.authorWallet}</p>
                </div>
                <div>
                  <p className="text-[#5e5446]">Phân chia bản quyền (Royalty)</p>
                  <p className="font-mono-web3 font-semibold text-[#8e1711]">
                    {story.royaltyPercent ?? 10}% cho nhà sưu tầm &amp; staker
                  </p>
                </div>
                <div>
                  <p className="text-[#5e5446]">Trạng thái bản quyền</p>
                  <p className="inline-flex items-center gap-1 font-semibold text-[#2d5a3b]">
                    <FileCheck2 className="h-4 w-4" />
                    <span>Đã niêm phong trên Pi Testnet</span>
                  </p>
                </div>
              </div>
            </ParchmentScrollBox>
          )}
        </div>
      </div>

      {/* AuthorProfileSheet */}
      {showAuthorSheet && (
        <ParchmentModalShell
          title={`Hồ sơ Tác giả: ${story.author}`}
          subtitle={story.authorWallet}
          onClose={() => setShowAuthorSheet(false)}
          maxWidthClass="max-w-lg"
          headerRight={<SealStampBadge text="Tác giả" size="md" />}
        >
          <div className="space-y-4">
            <ParchmentScrollBox className="p-4">
              <p className="text-[13.5px] leading-relaxed text-[#2c2620]">
                {story.authorBio ||
                  `Tác giả sáng tác độc quyền trên InkBay Pi Testnet. Phong cách viết đậm chất thủy mặc, chú trọng chiều sâu thế giới quan và chia sẻ doanh thu cùng độc giả hộ đạo.`}
              </p>
              <div className="mt-3 flex gap-5 border-t border-[#2a241e]/15 pt-3 text-[12.5px]">
                <span>
                  Tác phẩm:{' '}
                  <strong className="font-mono-web3">{authorStories.length}</strong>
                </span>
                <span>
                  Tổng đọc:{' '}
                  <strong className="font-mono-web3">
                    {authorStories.reduce((a, b) => a + b.reads, 0).toLocaleString('en-US')}
                  </strong>
                </span>
              </div>
            </ParchmentScrollBox>

            <div>
              <h3 className="font-serif-literary mb-2 text-[16px] font-bold text-[#1e1b18]">
                Tác phẩm cùng tác giả
              </h3>
              <div className="space-y-2">
                {authorStories.map((s) => (
                  <ParchmentScrollBox
                    key={s.id}
                    onClick={() => {
                      setShowAuthorSheet(false);
                      onSelectOtherStory(s);
                    }}
                    className="flex items-center gap-3 p-3"
                  >
                    <div className="w-11 shrink-0">
                      <StoryCoverArt
                        variant={s.coverVariant}
                        sealText={s.sealText}
                        title={s.title}
                        format={s.format}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-serif-literary truncate text-[15px] font-semibold text-[#1e1b18]">
                        {s.title}
                      </p>
                      <p className="text-[12px] text-[#5e5446]">
                        {s.genre} · {s.chapters.length} chương
                      </p>
                    </div>
                    <MessageSquare className="h-4 w-4 shrink-0 text-[#8e1711]" />
                  </ParchmentScrollBox>
                ))}
              </div>
            </div>
          </div>
        </ParchmentModalShell>
      )}
    </div>
  );
};
