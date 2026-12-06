import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Coins,
  Lock,
  Minus,
  Plus,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { Story, StoryChapter, TranslationLanguage } from '../types';
import { InkBrushButton, ParchmentScrollBox, StoryCoverArt } from './ParchmentUI';

interface StoryReaderModalProps {
  story: Story;
  inkBalance: number;
  userStake: number;
  isBookmarked: boolean;
  unlockedChapterIds: string[];
  onClose: () => void;
  onToggleBookmark: (storyId: string) => void;
  onStakeStory: (storyId: string, amount: number) => boolean;
  onUnlockChapter: (storyId: string, chapter: StoryChapter) => boolean;
  onTipAuthor: (story: Story, amount: number) => boolean;
  onRecordRead: (storyId: string) => void;
  onGoToWallet: () => void;
}

const ComicPanelScene: React.FC<{
  sceneType: 'mountain' | 'duel' | 'pavilion' | 'lantern';
}> = ({ sceneType }) => {
  return (
    <svg
      viewBox="0 0 420 200"
      className="h-44 w-full rounded-sm border border-[#2a241e] bg-gradient-to-b from-[#f3ead8] via-[#e7d6b7] to-[#d5bc92]"
      fill="none"
    >
      {sceneType === 'mountain' && (
        <>
          <circle cx="330" cy="48" r="24" fill="#a41d17" opacity="0.75" />
          <path d="M0 165 L95 85 L175 135 L265 60 L365 130 L420 105 L420 200 L0 200 Z" fill="#3a342d" opacity="0.55" />
          <path d="M0 182 L125 125 L220 165 L320 115 L420 155 L420 200 L0 200 Z" fill="#231f1a" opacity="0.78" />
          <path d="M72 128 L72 95 M62 110 L82 110" stroke="#1e1b18" strokeWidth="2.5" />
        </>
      )}
      {sceneType === 'duel' && (
        <>
          <path d="M40 160 Q210 20 385 110" stroke="#a41d17" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
          <path d="M60 175 L155 92" stroke="#1e1b18" strokeWidth="4" strokeLinecap="round" />
          <path d="M350 170 L255 86" stroke="#1e1b18" strokeWidth="4" strokeLinecap="round" />
          <circle cx="205" cy="105" r="28" stroke="#1e1b18" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.6" />
          <path d="M0 178 H420" stroke="#2a241e" strokeWidth="2" />
        </>
      )}
      {sceneType === 'pavilion' && (
        <>
          <circle cx="95" cy="52" r="22" fill="#f7f0e2" stroke="#4e463c" strokeWidth="1.5" />
          <path d="M135 95 L210 55 L285 95 Z" fill="#2a241e" />
          <path d="M150 120 L210 85 L270 120 Z" fill="#3f382f" />
          <rect x="172" y="120" width="76" height="52" stroke="#2a241e" strokeWidth="2.5" fill="#e7d6b7" />
          <path d="M120 172 H300" stroke="#2a241e" strokeWidth="3" />
          <path d="M35 186 H385" stroke="#6d6253" strokeWidth="1.5" opacity="0.6" />
        </>
      )}
      {sceneType === 'lantern' && (
        <>
          <rect x="0" y="0" width="420" height="200" fill="#26211c" opacity="0.85" />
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
          <path d="M0 165 H420" stroke="#8f7247" strokeWidth="2" />
        </>
      )}
    </svg>
  );
};

export const StoryReaderModal: React.FC<StoryReaderModalProps> = ({
  story,
  inkBalance,
  userStake,
  isBookmarked,
  unlockedChapterIds,
  onClose,
  onToggleBookmark,
  onStakeStory,
  onUnlockChapter,
  onTipAuthor,
  onRecordRead,
  onGoToWallet,
}) => {
  const [activeChapter, setActiveChapter] = useState<StoryChapter | null>(null);
  const [selectedLang, setSelectedLang] = useState<TranslationLanguage>(
    story.languages[0] || 'Tiếng Việt'
  );
  const [stakeInput, setStakeInput] = useState('50');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(17);
  const [paperTheme, setPaperTheme] = useState<'parchment' | 'cream' | 'night'>('parchment');

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3200);
  };

  const handleOpenChapter = (chapter: StoryChapter) => {
    const isUnlocked = chapter.inkCost === 0 || unlockedChapterIds.includes(chapter.id);
    if (!isUnlocked) {
      const ok = onUnlockChapter(story.id, chapter);
      if (!ok) {
        showToast('Không đủ INK để mở khóa chương. Hãy nhận INK miễn phí ở mục Ví!');
        return;
      }
      showToast(`Đã mở khóa & đúc ấn chương ${chapter.number} (-${chapter.inkCost} INK).`);
    }
    onRecordRead(story.id);
    setActiveChapter(chapter);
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

  // Immersive Reader View
  if (activeChapter) {
    const activeIndex = story.chapters.findIndex((c) => c.id === activeChapter.id);
    const prevChapter = activeIndex > 0 ? story.chapters[activeIndex - 1] : null;
    const nextChapter =
      activeIndex < story.chapters.length - 1 ? story.chapters[activeIndex + 1] : null;

    const translated = activeChapter.translations?.[selectedLang];
    const chapterTitle = translated?.title || activeChapter.title;
    const chapterParagraphs = translated?.paragraphs || activeChapter.paragraphs || [];

    const themeClasses = {
      parchment: 'parchment-canvas text-[#1e1b18]',
      cream: 'bg-[#fcf8ef] text-[#221d17]',
      night: 'bg-[#1c1917] text-[#e7decb]',
    }[paperTheme];

    return (
      <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-black/50 backdrop-blur-xs">
        <div className={`flex h-full w-full flex-col overflow-y-auto ${themeClasses}`}>
          {/* Sticky Reader Top Bar */}
          <div
            className={`sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-8 ${
              paperTheme === 'night'
                ? 'border-[#3a332b] bg-[#1c1917]/95'
                : 'border-[#2a241e]/20 bg-[#f3ead8]/95 backdrop-blur-sm'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveChapter(null)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13.5px] font-medium hover:bg-black/5 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại truyện</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(14, s - 1))}
                aria-label="Giảm cỡ chữ"
                className="flex h-9 w-9 items-center justify-center rounded border border-current/25 hover:bg-black/5 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono-web3 w-8 text-center text-[12px]">{fontSize}</span>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(24, s + 1))}
                aria-label="Tăng cỡ chữ"
                className="flex h-9 w-9 items-center justify-center rounded border border-current/25 hover:bg-black/5 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>

              <div className="ml-2 flex items-center gap-1 rounded border border-current/25 p-0.5 text-[11.5px]">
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
          </div>

          {/* Reader Body */}
          <article className="mx-auto w-full max-w-3xl flex-1 px-5 py-8 sm:px-8">
            <div className="mb-6 border-b border-current/15 pb-4">
              <p className="text-[12.5px] opacity-75">
                {story.title} · {selectedLang} · Bản quyền #{activeChapter.mintedCount}/
                {activeChapter.maxMintSupply}
              </p>
              <h1 className="font-serif-literary mt-1.5 text-[24px] font-bold sm:text-[28px]">
                {chapterTitle}
              </h1>
            </div>

            {activeChapter.panels ? (
              <div className="space-y-6">
                {activeChapter.panels.map((panel, idx) => (
                  <div
                    key={idx}
                    className="rounded border border-current/20 bg-black/[0.03] p-4"
                  >
                    <p className="mb-2 text-[12px] font-medium opacity-75">{panel.caption}</p>
                    <ComicPanelScene sceneType={panel.sceneType} />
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
              <div className="space-y-5">
                {chapterParagraphs.map((para, i) => (
                  <p
                    key={i}
                    className="font-serif-literary leading-[1.85]"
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

              <button
                type="button"
                onClick={handleTip}
                className="vermilion-brush-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium cursor-pointer"
              >
                <Coins className="h-4 w-4" />
                <span>Tặng tác giả 10 INK</span>
              </button>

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
      </div>
    );
  }

  const totalStaked = story.stakedInk + userStake;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-6"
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
            <button
              type="button"
              onClick={() => onToggleBookmark(story.id)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 py-1 text-[12.5px] font-medium cursor-pointer ${
                isBookmarked
                  ? 'border-[#8e1711] bg-[#a41d17] text-[#faf4e8]'
                  : 'border-[#2a241e] bg-[#fbf7ee] text-[#1e1b18]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{isBookmarked ? 'Đã lưu tủ sách' : 'Lưu tủ sách'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#1e1b18] hover:bg-[#1e1b18]/10 cursor-pointer"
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
                  className="shrink-0 underline font-semibold cursor-pointer"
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
              <h2 className="font-serif-literary text-[22px] font-bold text-[#1e1b18] sm:text-[25px]">
                {story.title}
              </h2>
              <p className="mt-0.5 text-[13.5px] text-[#4e463c]">
                Tác giả: <span className="font-semibold text-[#1e1b18]">{story.author}</span> ·{' '}
                <span className="font-mono-web3 text-[12px]">{story.authorWallet}</span>
              </p>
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
                <span className="font-mono-web3 text-[#7c5c22] font-semibold">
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
              {story.languages.map((lang) => (
                <InkBrushButton
                  key={lang}
                  active={selectedLang === lang}
                  onClick={() => setSelectedLang(lang)}
                >
                  {lang}
                </InkBrushButton>
              ))}
            </div>
          </div>

          {/* Web3 Stake Box */}
          <ParchmentScrollBox className="p-3.5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="font-serif-literary text-[15px] font-semibold text-[#1e1b18]">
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
                  className="font-mono-web3 w-24 rounded border border-[#2a241e] bg-[#fbf7ee] px-2.5 py-1.5 text-[13.5px] text-[#1e1b18]"
                />
                <button
                  type="submit"
                  className="vermilion-brush-btn inline-flex min-h-[36px] items-center gap-1 rounded-full px-4 py-1.5 text-[13px] font-medium cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Stake INK</span>
                </button>
              </form>
            </div>
          </ParchmentScrollBox>

          {/* Chapters List */}
          <div>
            <h3 className="font-serif-literary mb-2.5 text-[18px] font-semibold text-[#1e1b18]">
              Danh sách chương ({story.chapters.length})
            </h3>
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
                        <span className="font-mono-web3 inline-flex items-center gap-1 rounded-full bg-[#a41d17] px-3 py-1 text-[12px] font-semibold text-[#faf4e8]">
                          <Lock className="h-3 w-3" />
                          <span>{chapter.inkCost} INK</span>
                        </span>
                      )}
                    </div>
                  </ParchmentScrollBox>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
