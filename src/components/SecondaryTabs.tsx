import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Coins, Feather, LogOut, ShieldCheck, Wallet } from 'lucide-react';
import {
  Story,
  StoryFormat,
  StoryGenre,
  TransactionRecord,
  TranslationLanguage,
} from '../types';
import { InkBrushButton, ParchmentScrollBox, StoryCoverArt } from './ParchmentUI';

/* 1. TỦ SÁCH (Bookshelf) */
export const BookshelfView: React.FC<{
  stories: Story[];
  bookmarkedIds: string[];
  unlockedChapterIds: string[];
  userStakes: Record<string, number>;
  onSelectStory: (story: Story) => void;
  onLoadSampleStories: () => void;
}> = ({
  stories,
  bookmarkedIds,
  unlockedChapterIds,
  userStakes,
  onSelectStory,
  onLoadSampleStories,
}) => {
  const savedStories = stories.filter((s) => bookmarkedIds.includes(s.id));
  const stakedStories = stories.filter((s) => (userStakes[s.id] || 0) > 0);

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl space-y-6 px-4 pt-3 pb-28 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-literary text-[24px] font-bold text-[#1e1b18]">
            Tủ sách cá nhân
          </h1>
          <p className="text-[14px] text-[#4e463c]">
            Quản lý truyện đã lưu, ấn chương NFT đã mở khóa và danh mục đang stake.
          </p>
        </div>
        {stories.length === 0 && (
          <button
            type="button"
            onClick={onLoadSampleStories}
            className="vermilion-brush-btn inline-flex min-h-[38px] items-center rounded-full px-4 py-1.5 text-[13px] font-medium cursor-pointer"
          >
            Nạp 6 bộ truyện Web3 mẫu
          </button>
        )}
      </div>

      <section>
        <h2 className="font-serif-literary mb-2.5 text-[19px] font-semibold text-[#1e1b18]">
          Truyện đang theo dõi ({savedStories.length})
        </h2>
        {savedStories.length === 0 ? (
          <ParchmentScrollBox>
            <p className="text-[14px] text-[#2b251f]">
              Tủ sách chưa có truyện nào. Chọn một bộ truyện ở mục Khám phá và nhấn &ldquo;Lưu tủ sách&rdquo;.
            </p>
          </ParchmentScrollBox>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {savedStories.map((story) => (
              <ParchmentScrollBox
                key={story.id}
                onClick={() => onSelectStory(story)}
                className="flex items-center gap-3.5 p-3"
              >
                <div className="w-14 shrink-0">
                  <StoryCoverArt
                    variant={story.coverVariant}
                    sealText={story.sealText}
                    title={story.title}
                    format={story.format}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif-literary truncate text-[16px] font-semibold text-[#1e1b18]">
                    {story.title}
                  </h3>
                  <p className="truncate text-[12.5px] text-[#4e463c]">
                    {story.author} · {story.chapters.length} chương
                  </p>
                </div>
              </ParchmentScrollBox>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-serif-literary mb-2.5 text-[19px] font-semibold text-[#1e1b18]">
          Truyện đang Stake ({stakedStories.length})
        </h2>
        {stakedStories.length === 0 ? (
          <ParchmentScrollBox>
            <p className="text-[14px] text-[#2b251f]">
              Bạn chưa stake INK vào bộ truyện nào.
            </p>
          </ParchmentScrollBox>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {stakedStories.map((story) => (
              <ParchmentScrollBox
                key={story.id}
                onClick={() => onSelectStory(story)}
                className="flex items-center justify-between gap-3 p-3.5"
              >
                <div className="min-w-0">
                  <p className="font-serif-literary truncate text-[15.5px] font-semibold text-[#1e1b18]">
                    {story.title}
                  </p>
                  <p className="text-[12px] text-[#4e463c]">APY {story.apyPercent}%</p>
                </div>
                <span className="font-mono-web3 shrink-0 text-[13.5px] font-semibold text-[#8e1711]">
                  {userStakes[story.id]} INK
                </span>
              </ParchmentScrollBox>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-serif-literary mb-2.5 text-[19px] font-semibold text-[#1e1b18]">
          Chương bản quyền đã sở hữu ({unlockedChapterIds.length})
        </h2>
        {unlockedChapterIds.length === 0 ? (
          <ParchmentScrollBox>
            <p className="text-[14px] text-[#2b251f]">
              Chưa có ấn chương trả phí nào được mở khóa trong phiên này.
            </p>
          </ParchmentScrollBox>
        ) : (
          <ParchmentScrollBox>
            <p className="text-[13.5px] text-[#2b251f]">
              Bạn đang nắm giữ quyền đọc vĩnh viễn của {unlockedChapterIds.length} chương truyện trên Pi Testnet.
            </p>
          </ParchmentScrollBox>
        )}
      </section>
    </div>
  );
};

/* 2. SÁNG TÁC (Creator Studio) */
export const CreatorStudioView: React.FC<{
  username: string | null;
  onPublishStory: (newStory: Story) => void;
}> = ({ username, onPublishStory }) => {
  const [title, setTitle] = useState('');
  const [format, setFormat] = useState<StoryFormat>('truyen_chu');
  const [genre, setGenre] = useState<StoryGenre>('Tiên Hiệp / Huyền Huyễn');
  const [language, setLanguage] = useState<TranslationLanguage>('Tiếng Việt');
  const [summary, setSummary] = useState('');
  const [chapterTitle, setChapterTitle] = useState('Chương 1: Khởi Đầu');
  const [chapterBody, setChapterBody] = useState('');
  const [inkCost, setInkCost] = useState('0');
  const [publishedMsg, setPublishedMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !chapterBody.trim()) {
      setPublishedMsg('Vui lòng điền đầy đủ tên truyện, tóm tắt và nội dung chương đầu.');
      return;
    }

    const id = `custom-${Date.now()}`;
    const newStory: Story = {
      id,
      title: title.trim(),
      author: username || 'Tác giả Pi Testnet',
      authorWallet: username ? `pi_${username.toLowerCase()}...testnet` : 'pi_test1q...anon',
      format,
      genre,
      languages: [language],
      summary: summary.trim(),
      stakedInk: 100,
      reads: 1,
      apyPercent: 12.0,
      status: 'Đang ra',
      coverVariant: format === 'truyen_tranh' ? 'ink_phoenix' : 'crimson_peak',
      sealText: title.trim().charAt(0).toUpperCase(),
      chapters: [
        {
          id: `${id}-ch1`,
          number: 1,
          title: chapterTitle.trim() || 'Chương 1',
          inkCost: Math.max(0, Number(inkCost) || 0),
          mintedCount: 1,
          maxMintSupply: 500,
          publishedAt: 'Hôm nay',
          paragraphs:
            format === 'truyen_chu'
              ? chapterBody
                  .split('\n')
                  .map((p) => p.trim())
                  .filter(Boolean)
              : undefined,
          panels:
            format === 'truyen_tranh'
              ? [
                  {
                    caption: 'Khung 1 · Khởi họa',
                    sceneType: 'mountain',
                    dialogue: chapterBody.trim(),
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
    setPublishedMsg(`Đã xuất bản "${newStory.title}" lên InkBay!`);
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-3 pb-28 sm:px-6 lg:px-10">
      <div className="flex items-center gap-2.5">
        <Feather className="h-6 w-6 text-[#8e1711]" />
        <div>
          <h1 className="font-serif-literary text-[24px] font-bold text-[#1e1b18]">
            Xưởng Sáng Tác Web3
          </h1>
          <p className="text-[13.5px] text-[#4e463c]">
            Xuất bản truyện chữ hoặc truyện tranh thủy mặc và nhận INK từ độc giả stake.
          </p>
        </div>
      </div>

      {publishedMsg && (
        <ParchmentScrollBox className="border-[#8e1711] p-3 text-[13.5px] font-medium text-[#75110c]">
          {publishedMsg}
        </ParchmentScrollBox>
      )}

      <ParchmentScrollBox className="p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
              Tên tác phẩm
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Huyền Thoại Bến Mực"
              className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14.5px] text-[#1e1b18] focus:outline-none focus:ring-2 focus:ring-[#a41d17]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-[13px] font-semibold text-[#1e1b18]">
                Định dạng
              </span>
              <div className="flex gap-2">
                <InkBrushButton
                  active={format === 'truyen_chu'}
                  onClick={() => setFormat('truyen_chu')}
                >
                  Truyện chữ
                </InkBrushButton>
                <InkBrushButton
                  active={format === 'truyen_tranh'}
                  onClick={() => setFormat('truyen_tranh')}
                >
                  Truyện tranh
                </InkBrushButton>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-semibold text-[#1e1b18]">
                Thể loại
              </label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value as StoryGenre)}
                className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px] text-[#1e1b18]"
              >
                <option value="Tiên Hiệp / Huyền Huyễn">Tiên Hiệp / Huyền Huyễn</option>
                <option value="Ngôn Tình / Lãng Mạn">Ngôn Tình / Lãng Mạn</option>
                <option value="Hành Động / Phiêu Lưu">Hành Động / Phiêu Lưu</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Ngôn ngữ gốc
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as TranslationLanguage)}
                className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px] text-[#1e1b18]"
              >
                <option value="Tiếng Việt">Tiếng Việt</option>
                <option value="English">English</option>
                <option value="中文">中文</option>
                <option value="한국어">한국어</option>
                <option value="日本語">日本語</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Phí mở khóa Chương 1 (INK)
              </label>
              <input
                type="number"
                min="0"
                value={inkCost}
                onChange={(e) => setInkCost(e.target.value)}
                className="font-mono-web3 w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14px] text-[#1e1b18]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
              Tóm tắt nội dung
            </label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Giới thiệu bối cảnh và điểm nhấn của bộ truyện..."
              className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14px] text-[#1e1b18]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
              Tiêu đề Chương 1
            </label>
            <input
              type="text"
              value={chapterTitle}
              onChange={(e) => setChapterTitle(e.target.value)}
              className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14px] text-[#1e1b18]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
              Nội dung Chương 1
            </label>
            <textarea
              rows={5}
              value={chapterBody}
              onChange={(e) => setChapterBody(e.target.value)}
              placeholder="Viết chương mở đầu của bạn tại đây..."
              className="font-serif-literary w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[15px] leading-relaxed text-[#1e1b18]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="vermilion-brush-btn inline-flex min-h-[42px] items-center gap-2 rounded-full px-6 py-2 text-[14px] font-semibold cursor-pointer"
            >
              <Feather className="h-4 w-4" />
              <span>Đăng tải tác phẩm</span>
            </button>
          </div>
        </form>
      </ParchmentScrollBox>
    </div>
  );
};

/* 3. VÍ (Pi Testnet & INK Wallet) */
export const WalletView: React.FC<{
  username: string | null;
  inkBalance: number;
  stories: Story[];
  userStakes: Record<string, number>;
  transactions: TransactionRecord[];
  onConnectPi: (name: string) => void;
  onClaimFaucet: () => void;
  onUnstake: (storyId: string, amount: number) => void;
}> = ({
  username,
  inkBalance,
  stories,
  userStakes,
  transactions,
  onConnectPi,
  onClaimFaucet,
  onUnstake,
}) => {
  const [piInput, setPiInput] = useState('');
  const totalStaked = Object.values(userStakes).reduce((acc, v) => acc + v, 0);

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-3 pb-28 sm:px-6 lg:px-10">
      <div className="flex items-center gap-2.5">
        <Wallet className="h-6 w-6 text-[#8e1711]" />
        <div>
          <h1 className="font-serif-literary text-[24px] font-bold text-[#1e1b18]">
            Ví InkBay &amp; Pi Testnet
          </h1>
          <p className="text-[13.5px] text-[#4e463c]">
            Quản lý INK khả dụng, nhận Testnet Faucet và theo dõi lịch sử giao dịch.
          </p>
        </div>
      </div>

      {/* Balance & Faucet Card */}
      <ParchmentScrollBox className="p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11.5px] font-medium tracking-[0.08em] text-[#5e5446]">
              TỔNG SỐ DƯ INK KHẢ DỤNG
            </p>
            <p className="font-mono-web3 mt-1 text-[30px] font-bold text-[#1e1b18]">
              {inkBalance.toLocaleString('en-US')} INK
            </p>
            <p className="mt-0.5 text-[13px] text-[#4e463c]">
              Đang stake: <span className="font-mono-web3 font-semibold">{totalStaked} INK</span> ·
              Mạng: {username ? `Pi Testnet (@${username})` : 'Chưa kết nối Pi Testnet'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClaimFaucet}
            className="vermilion-brush-btn inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13.5px] font-semibold cursor-pointer"
          >
            <Coins className="h-4 w-4" />
            <span>Nhận +100 INK Testnet</span>
          </button>
        </div>

        {!username && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onConnectPi(piInput.trim() || 'ReaderPi');
            }}
            className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#2a241e]/20 pt-4"
          >
            <input
              type="text"
              value={piInput}
              onChange={(e) => setPiInput(e.target.value)}
              placeholder="Nhập tên tài khoản Pi Testnet (ví dụ: MinhNguyenPi)"
              className="min-w-[220px] flex-1 rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px] text-[#1e1b18]"
            />
            <button
              type="submit"
              className="ink-brush-border cream-chip-fill min-h-[40px] rounded-full px-4 py-1.5 text-[13px] font-semibold text-[#1e1b18] hover:bg-[#e9dac0] cursor-pointer"
            >
              Kết nối Pi Testnet
            </button>
          </form>
        )}
      </ParchmentScrollBox>

      {/* Active Stakes */}
      <section>
        <h2 className="font-serif-literary mb-2 text-[18px] font-semibold text-[#1e1b18]">
          Danh mục đang Stake
        </h2>
        {totalStaked === 0 ? (
          <ParchmentScrollBox>
            <p className="text-[13.5px] text-[#2b251f]">
              Bạn chưa stake INK vào bộ truyện nào.
            </p>
          </ParchmentScrollBox>
        ) : (
          <div className="space-y-2">
            {Object.entries(userStakes)
              .filter(([, amt]) => amt > 0)
              .map(([storyId, amt]) => {
                const story = stories.find((s) => s.id === storyId);
                if (!story) return null;
                return (
                  <ParchmentScrollBox
                    key={storyId}
                    className="flex items-center justify-between gap-3 p-3"
                  >
                    <div>
                      <p className="font-serif-literary text-[15px] font-semibold text-[#1e1b18]">
                        {story.title}
                      </p>
                      <p className="font-mono-web3 text-[12.5px] text-[#8e1711]">
                        Đang stake: {amt} INK · APY {story.apyPercent}%
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUnstake(storyId, amt)}
                      className="ink-brush-border cream-chip-fill rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-[#1e1b18] cursor-pointer"
                    >
                      Rút toàn bộ
                    </button>
                  </ParchmentScrollBox>
                );
              })}
          </div>
        )}
      </section>

      {/* Transaction Ledger */}
      <section>
        <h2 className="font-serif-literary mb-2 text-[18px] font-semibold text-[#1e1b18]">
          Nhật ký giao dịch on-chain
        </h2>
        <div className="space-y-2">
          {transactions.map((tx) => (
            <ParchmentScrollBox
              key={tx.id}
              className="flex items-center justify-between gap-3 p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-medium text-[#1e1b18]">{tx.label}</p>
                <p className="font-mono-web3 text-[11.5px] text-[#5e5446]">
                  {tx.timestamp} · {tx.txHash}
                </p>
              </div>
              <span
                className={`font-mono-web3 shrink-0 text-[13px] font-semibold ${
                  tx.amountInk >= 0 ? 'text-[#2d5a3b]' : 'text-[#8e1711]'
                }`}
              >
                {tx.amountInk >= 0 ? `+${tx.amountInk}` : tx.amountInk} INK
              </span>
            </ParchmentScrollBox>
          ))}
        </div>
      </section>
    </div>
  );
};

/* 4. HỒ SƠ (Profile) */
export const ProfileView: React.FC<{
  username: string | null;
  inkBalance: number;
  bookmarkedCount: number;
  unlockedCount: number;
  totalStaked: number;
  onConnectPi: (name: string) => void;
  onDisconnectPi: () => void;
  onGoToTab: (tab: 'tu_sach' | 'sang_tac' | 'vi') => void;
}> = ({
  username,
  inkBalance,
  bookmarkedCount,
  unlockedCount,
  totalStaked,
  onConnectPi,
  onDisconnectPi,
  onGoToTab,
}) => {
  const [nameInput, setNameInput] = useState('');

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-3 pb-28 sm:px-6 lg:px-10">
      <h1 className="font-serif-literary text-[24px] font-bold text-[#1e1b18]">
        Hồ sơ Độc giả Web3
      </h1>

      <ParchmentScrollBox className="p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#2a241e] bg-[#f7f0e2] font-serif-literary text-[20px] font-bold text-[#a41d17]">
              {username ? username.charAt(0).toUpperCase() : 'Pi'}
            </div>
            <div>
              <p className="font-serif-literary text-[18px] font-bold text-[#1e1b18]">
                {username ? `@${username}` : 'Chưa đăng nhập Pi Testnet'}
              </p>
              <p className="flex items-center gap-1.5 text-[13px] text-[#4e463c]">
                {username ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#2d5a3b]" />
                    <span>Đã xác thực Pi Testnet</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4 text-[#7c5c22]" />
                    <span>Kết nối để đồng bộ Tủ sách &amp; Stake</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {username && (
            <button
              type="button"
              onClick={onDisconnectPi}
              className="ink-brush-border cream-chip-fill inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-medium text-[#1e1b18] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Đăng xuất</span>
            </button>
          )}
        </div>

        {!username && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onConnectPi(nameInput.trim() || 'DocGiaInkBay');
            }}
            className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#2a241e]/20 pt-4"
          >
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Tên người dùng Pi Testnet..."
              className="min-w-[200px] flex-1 rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px] text-[#1e1b18]"
            />
            <button
              type="submit"
              className="vermilion-brush-btn min-h-[40px] rounded-full px-5 py-2 text-[13.5px] font-semibold cursor-pointer"
            >
              Đăng nhập Pi Testnet
            </button>
          </form>
        )}
      </ParchmentScrollBox>

      {/* Profile Quick Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <ParchmentScrollBox onClick={() => onGoToTab('vi')} className="p-3.5">
          <p className="text-[11.5px] text-[#5e5446]">INK khả dụng</p>
          <p className="font-mono-web3 mt-1 text-[18px] font-bold text-[#1e1b18]">
            {inkBalance.toLocaleString('en-US')}
          </p>
        </ParchmentScrollBox>
        <ParchmentScrollBox onClick={() => onGoToTab('vi')} className="p-3.5">
          <p className="text-[11.5px] text-[#5e5446]">Đang Stake</p>
          <p className="font-mono-web3 mt-1 text-[18px] font-bold text-[#8e1711]">
            {totalStaked.toLocaleString('en-US')}
          </p>
        </ParchmentScrollBox>
        <ParchmentScrollBox onClick={() => onGoToTab('tu_sach')} className="p-3.5">
          <p className="text-[11.5px] text-[#5e5446]">Đã lưu tủ sách</p>
          <p className="font-mono-web3 mt-1 text-[18px] font-bold text-[#1e1b18]">
            {bookmarkedCount}
          </p>
        </ParchmentScrollBox>
        <ParchmentScrollBox onClick={() => onGoToTab('tu_sach')} className="p-3.5">
          <p className="text-[11.5px] text-[#5e5446]">Chương NFT</p>
          <p className="font-mono-web3 mt-1 text-[18px] font-bold text-[#1e1b18]">
            {unlockedCount}
          </p>
        </ParchmentScrollBox>
      </div>

      <ParchmentScrollBox
        onClick={() => onGoToTab('sang_tac')}
        className="flex items-center justify-between gap-3 p-4"
      >
        <div className="flex items-center gap-3">
          <BookOpen className="h-5 w-5 text-[#8e1711]" />
          <div>
            <p className="font-serif-literary text-[15.5px] font-semibold text-[#1e1b18]">
              Trở thành Tác giả hoặc Dịch giả InkBay
            </p>
            <p className="text-[12.5px] text-[#4e463c]">
              Mở Xưởng Sáng Tác để xuất bản bộ truyện đầu tiên của bạn.
            </p>
          </div>
        </div>
        <span className="text-[13px] font-semibold text-[#9a7736]">Mở →</span>
      </ParchmentScrollBox>
    </div>
  );
};
