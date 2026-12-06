import React, { useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { Story, StoryFormat, TranslationLanguage } from '../types';
import {
  DryBrushScrollBorder,
  InkBrushButton,
  ParchmentScrollBox,
  SegmentedInkTrack,
  SoftCreamCard,
  StoryCoverArt,
  VermilionSealButton,
} from './ParchmentUI';

interface BookshelfViewProps {
  username: string | null;
  stories: Story[];
  bookmarkedIds: string[];
  unlockedChapterIds: string[];
  userStakes: Record<string, number>;
  readStoryIds: string[];
  onSelectStory: (story: Story) => void;
  onGoExplore: () => void;
}

export const BookshelfView: React.FC<BookshelfViewProps> = ({
  username,
  stories,
  bookmarkedIds,
  unlockedChapterIds,
  userStakes,
  readStoryIds,
  onSelectStory,
  onGoExplore,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [subTab, setSubTab] = useState<'saved' | 'reading' | 'staked' | 'mine'>('saved');
  const [formatFilter, setFormatFilter] = useState<'all' | StoryFormat>('all');
  const [langFilter, setLangFilter] = useState<'all' | TranslationLanguage>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'title' | 'staked'>('recent');

  const savedStories = stories.filter((s) => bookmarkedIds.includes(s.id));
  const readingStories = stories.filter((s) => readStoryIds.includes(s.id));
  const stakedStories = stories.filter((s) => (userStakes[s.id] || 0) > 0);
  const myWorks = stories.filter(
    (s) => s.id.startsWith('custom-') || (username && s.author === username)
  );

  const unlockedInkTotal = stories.reduce((sum, s) => {
    const chSum = s.chapters
      .filter((c) => unlockedChapterIds.includes(c.id))
      .reduce((acc, c) => acc + c.inkCost, 0);
    return sum + chSum;
  }, 0);
  const totalUserStaked = Object.values(userStakes).reduce((acc, v) => acc + v, 0);

  const baseList = {
    saved: savedStories,
    reading: readingStories,
    staked: stakedStories,
    mine: myWorks,
  }[subTab];

  const filteredList = baseList
    .filter((s) => {
      if (formatFilter !== 'all' && s.format !== formatFilter) return false;
      if (langFilter !== 'all' && !s.languages.includes(langFilter)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        if (!s.title.toLowerCase().includes(q) && !s.author.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'staked') return b.stakedInk - a.stakedInk;
      return 0;
    });

  const sectionLabel = {
    saved: 'Đã lưu',
    reading: 'Đang đọc',
    staked: 'Đã Stake',
    mine: 'Tác phẩm của tôi',
  }[subTab];

  const lastReadStory = readingStories[0] || null;

  const handleClearFilters = () => {
    setSearchQuery('');
    setFormatFilter('all');
    setLangFilter('all');
    setSortBy('recent');
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl space-y-3.5 px-4 pt-2 pb-28 sm:px-8">
      {/* Page Title */}
      <h1 className="font-serif-literary text-[26px] font-bold tracking-tight text-[#1c1916]">
        Tủ sách
      </h1>

      {/* Aged Dry-Brush Search Bar */}
      <div className="relative flex min-h-[44px] items-center rounded-full px-4">
        <DryBrushScrollBorder mode="search" />
        <Search className="relative z-10 mr-2.5 h-4.5 w-4.5 shrink-0 text-[#2b251f]" aria-hidden="true" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Tìm tên truyện hoặc tác giả..."
          aria-label="Tìm tên truyện hoặc tác giả"
          className="font-serif-literary relative z-10 w-full bg-transparent py-2 text-[14.5px] text-[#1c1916] placeholder-[#4e463c] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Xóa tìm kiếm"
            className="relative z-10 ml-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#3f382f] hover:bg-[#1e1b18]/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* 3-Column KPI Summary Card */}
      <SoftCreamCard className="grid grid-cols-3 divide-x divide-[#cbb793]/70 py-3 text-center">
        <div className="px-2">
          <p className="font-mono-web3 text-[16px] font-semibold text-[#1e1b18]">
            {savedStories.length}
          </p>
          <p className="mt-0.5 text-[12px] text-[#4e463c]">truyện trong tủ</p>
        </div>
        <div className="px-2">
          <p className="font-mono-web3 text-[16px] font-semibold text-[#a41d17]">
            {unlockedInkTotal.toLocaleString('en-US')} INK
          </p>
          <p className="mt-0.5 text-[12px] text-[#4e463c]">đã mở khóa</p>
        </div>
        <div className="px-2">
          <p className="font-mono-web3 text-[16px] font-semibold text-[#1b704a]">
            {totalUserStaked.toLocaleString('en-US')} INK
          </p>
          <p className="mt-0.5 text-[12px] text-[#4e463c]">bạn đang stake</p>
        </div>
      </SoftCreamCard>

      {/* Reading Shortcut Prompt Card */}
      <SoftCreamCard className="space-y-2.5 p-4">
        {lastReadStory ? (
          <>
            <h2 className="font-serif-literary text-[17px] font-semibold text-[#1e1b18]">
              Tiếp tục đọc: {lastReadStory.title}
            </h2>
            <p className="text-[13px] text-[#4e463c]">
              {lastReadStory.author} · {lastReadStory.chapters.length} chương sẵn sàng mở đọc ngay.
            </p>
            <div>
              <VermilionSealButton
                onClick={() => onSelectStory(lastReadStory)}
                className="!min-h-[36px] !px-5 !py-1.5 !text-[13px]"
              >
                Đọc tiếp
              </VermilionSealButton>
            </div>
          </>
        ) : (
          <>
            <h2 className="font-serif-literary text-[17px] font-semibold text-[#1e1b18]">
              Sẵn sàng cho chương đầu tiên?
            </h2>
            <p className="text-[13px] text-[#4e463c]">
              Tiến độ đọc gần nhất sẽ xuất hiện ở đây, kèm lối tắt tới chương tiếp theo.
            </p>
            <div>
              <VermilionSealButton
                onClick={onGoExplore}
                className="!min-h-[36px] !px-5 !py-1.5 !text-[13px]"
              >
                Khám phá truyện
              </VermilionSealButton>
            </div>
          </>
        )}
      </SoftCreamCard>

      {/* Segmented Track Tabs */}
      <SegmentedInkTrack
        tabs={[
          { key: 'saved', label: `Đã lưu · ${savedStories.length}` },
          { key: 'reading', label: `Đang đọc · ${readingStories.length}` },
          { key: 'staked', label: `Đã Stake · ${stakedStories.length}` },
          { key: 'mine', label: `Tác phẩm của tôi · ${myWorks.length}` },
        ]}
        activeKey={subTab}
        onChange={(k) => setSubTab(k as typeof subTab)}
      />

      {/* BỘ LỌC ĐỊNH DẠNG */}
      <section className="space-y-2 pt-0.5">
        <p className="text-[11px] font-semibold tracking-[0.06em] text-[#9c1811]">
          BỘ LỌC ĐỊNH DẠNG
        </p>
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
          <InkBrushButton
            active={formatFilter === 'all'}
            onClick={() => setFormatFilter('all')}
            className="w-full"
          >
            Tất cả
          </InkBrushButton>
          <InkBrushButton
            active={formatFilter === 'truyen_chu'}
            onClick={() => setFormatFilter('truyen_chu')}
            shapeSeed={0}
            className="w-full"
          >
            Truyện chữ
          </InkBrushButton>
          <InkBrushButton
            active={formatFilter === 'truyen_tranh'}
            onClick={() => setFormatFilter('truyen_tranh')}
            shapeSeed={1}
            className="w-full"
          >
            Truyện tranh
          </InkBrushButton>
        </div>

        {/* 2 Compact Rounded Select Dropdowns */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div className="relative">
            <select
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value as 'all' | TranslationLanguage)}
              aria-label="Lọc theo ngôn ngữ"
              className="w-full appearance-none rounded-full border border-[#cbb793] bg-[#f7efde]/95 py-2 pr-8 pl-3.5 text-[13px] font-medium text-[#1e1b18] focus:outline-none focus:ring-2 focus:ring-[#a41d17] cursor-pointer"
            >
              <option value="all">Tất cả ngôn ngữ</option>
              <option value="Tiếng Việt">Tiếng Việt</option>
              <option value="English">English</option>
              <option value="中文">中文</option>
              <option value="한국어">한국어</option>
              <option value="日本語">日本語</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#4e463c]" />
          </div>

          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sắp xếp"
              className="w-full appearance-none rounded-full border border-[#cbb793] bg-[#f7efde]/95 py-2 pr-8 pl-3.5 text-[13px] font-medium text-[#1e1b18] focus:outline-none focus:ring-2 focus:ring-[#a41d17] cursor-pointer"
            >
              <option value="recent">Đọc gần đây</option>
              <option value="title">Tên A → Z</option>
              <option value="staked">Stake nhiều nhất</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#4e463c]" />
          </div>
        </div>
      </section>

      {/* Active Tab List */}
      <section className="space-y-2.5 pt-1">
        <h2 className="font-serif-literary text-[20px] font-semibold text-[#1c1916]">
          {sectionLabel}
        </h2>

        {filteredList.length === 0 ? (
          <SoftCreamCard className="space-y-2.5 p-4">
            <h3 className="font-serif-literary text-[17px] font-semibold text-[#1e1b18]">
              {subTab === 'saved'
                ? 'Chưa lưu truyện nào'
                : subTab === 'reading'
                ? 'Chưa có lịch sử đọc'
                : subTab === 'staked'
                ? 'Chưa stake bộ truyện nào'
                : 'Chưa có tác phẩm nào'}
            </h3>
            <p className="text-[13px] text-[#4e463c]">
              {subTab === 'saved'
                ? 'Nhấn “Lưu truyện” ở trang truyện để giữ vào Tủ sách.'
                : 'Hãy chọn truyện ở mục Khám phá hoặc xóa bộ lọc để xem toàn bộ.'}
            </p>
            <div>
              <VermilionSealButton
                onClick={handleClearFilters}
                className="!min-h-[36px] !px-5 !py-1.5 !text-[13px]"
              >
                Xóa bộ lọc
              </VermilionSealButton>
            </div>
          </SoftCreamCard>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {filteredList.map((story) => (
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
                    customCoverUrl={story.customCoverUrl}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif-literary truncate text-[16px] font-semibold text-[#1e1b18]">
                    {story.title}
                  </h3>
                  <p className="truncate text-[12.5px] text-[#4e463c]">
                    {story.author} · {story.chapters.length} chương
                  </p>
                  <p className="font-mono-web3 mt-1 text-[12px] font-semibold text-[#8e1711]">
                    {(story.stakedInk + (userStakes[story.id] || 0)).toLocaleString('en-US')} INK
                  </p>
                </div>
              </ParchmentScrollBox>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
