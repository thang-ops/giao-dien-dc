/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_STORIES,
  INITIAL_TRANSACTIONS,
} from './data/stories';
import {
  NotificationItem,
  Story,
  StoryChapter,
  StoryFormat,
  StoryGenre,
  TabKey,
  TransactionRecord,
  TranslationLanguage,
} from './types';
import {
  BottomScrollNav,
  HeaderBar,
  InkMountainBackdrop,
  InkSvgFilters,
  TopScrollRoller,
} from './components/ScrollChrome';
import { DiscoverView } from './components/DiscoverView';
import { StoryReaderModal } from './components/StoryReaderModal';
import { StakeLeaderboardModal } from './components/StakeLeaderboardModal';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import {
  BookshelfView,
  CreatorStudioView,
  ProfileView,
  WalletView,
} from './components/SecondaryTabs';

const makeTxHash = () =>
  `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`;

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('kham_pha');
  const [username, setUsername] = useState<string | null>(() => {
    return localStorage.getItem('inkbay_username') || null;
  });
  const [inkBalance, setInkBalance] = useState<number>(() => {
    const saved = localStorage.getItem('inkbay_ink_balance');
    return saved !== null ? Number(saved) : 0;
  });
  const [stories, setStories] = useState<Story[]>(() => {
    try {
      const saved = localStorage.getItem('inkbay_stories');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [userStakes, setUserStakes] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('inkbay_user_stakes');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('inkbay_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [unlockedChapterIds, setUnlockedChapterIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('inkbay_unlocked_chapters');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [transactions, setTransactions] = useState<TransactionRecord[]>(INITIAL_TRANSACTIONS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  // Discover Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'all' | StoryFormat>('all');
  const [genreFilter, setGenreFilter] = useState<'all' | StoryGenre>('all');
  const [languageFilter, setLanguageFilter] = useState<'all' | TranslationLanguage>('all');

  // Modals
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [showStakeLeaderboard, setShowStakeLeaderboard] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (username) {
      localStorage.setItem('inkbay_username', username);
    } else {
      localStorage.removeItem('inkbay_username');
    }
  }, [username]);

  useEffect(() => {
    localStorage.setItem('inkbay_ink_balance', String(inkBalance));
  }, [inkBalance]);

  useEffect(() => {
    localStorage.setItem('inkbay_stories', JSON.stringify(stories));
  }, [stories]);

  useEffect(() => {
    localStorage.setItem('inkbay_user_stakes', JSON.stringify(userStakes));
  }, [userStakes]);

  useEffect(() => {
    localStorage.setItem('inkbay_bookmarks', JSON.stringify(bookmarkedIds));
  }, [bookmarkedIds]);

  useEffect(() => {
    localStorage.setItem('inkbay_unlocked_chapters', JSON.stringify(unlockedChapterIds));
  }, [unlockedChapterIds]);

  const selectedStory = stories.find((s) => s.id === selectedStoryId) || null;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const totalUserStaked = Object.values(userStakes).reduce((acc, v) => acc + v, 0);

  const pushTx = (
    type: TransactionRecord['type'],
    label: string,
    amountInk: number
  ) => {
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        label,
        amountInk,
        timestamp: 'Vừa xong',
        txHash: makeTxHash(),
      },
      ...prev,
    ]);
  };

  const handleLoadSampleStories = () => {
    setStories(INITIAL_STORIES);
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: 'Đã đồng bộ 6 bộ truyện Web3 mẫu',
        detail: 'Kho truyện chữ và truyện tranh đa ngôn ngữ đã sẵn sàng trong mục Khám phá.',
        time: 'Vừa xong',
        read: false,
      },
      ...prev,
    ]);
  };

  const handleConnectPi = (name: string) => {
    setUsername(name);
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: 'Đã kết nối Pi Testnet',
        detail: `Tài khoản @${name} đã sẵn sàng đọc, sáng tác và stake INK.`,
        time: 'Vừa xong',
        read: false,
      },
      ...prev,
    ]);
  };

  const handleClaimFaucet = () => {
    setInkBalance((b) => b + 100);
    pushTx('faucet', 'Nhận INK từ Pi Testnet Faucet', 100);
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: '+100 INK Testnet đã về ví',
        detail: 'Bạn vừa nhận 100 INK thử nghiệm để stake hoặc mở khóa chương bản quyền.',
        time: 'Vừa xong',
        read: false,
      },
      ...prev,
    ]);
  };

  const handleStakeStory = (storyId: string, amount: number): boolean => {
    if (inkBalance < amount || amount <= 0) return false;
    const target = stories.find((s) => s.id === storyId);
    setInkBalance((b) => b - amount);
    setUserStakes((prev) => ({
      ...prev,
      [storyId]: (prev[storyId] || 0) + amount,
    }));
    pushTx('stake', `Stake vào "${target?.title || storyId}"`, -amount);
    return true;
  };

  const handleUnstake = (storyId: string, amount: number) => {
    const target = stories.find((s) => s.id === storyId);
    setUserStakes((prev) => {
      const next = { ...prev };
      delete next[storyId];
      return next;
    });
    setInkBalance((b) => b + amount);
    pushTx('unstake', `Rút stake từ "${target?.title || storyId}"`, amount);
  };

  const handleUnlockChapter = (storyId: string, chapter: StoryChapter): boolean => {
    if (inkBalance < chapter.inkCost) return false;
    setInkBalance((b) => b - chapter.inkCost);
    setUnlockedChapterIds((prev) =>
      prev.includes(chapter.id) ? prev : [...prev, chapter.id]
    );
    setStories((prev) =>
      prev.map((s) =>
        s.id === storyId
          ? {
              ...s,
              chapters: s.chapters.map((c) =>
                c.id === chapter.id ? { ...c, mintedCount: c.mintedCount + 1 } : c
              ),
            }
          : s
      )
    );
    pushTx('unlock', `Mở khóa & đúc ấn ${chapter.title}`, -chapter.inkCost);
    return true;
  };

  const handleTipAuthor = (story: Story, amount: number): boolean => {
    if (inkBalance < amount) return false;
    setInkBalance((b) => b - amount);
    pushTx('tip', `Tặng tác giả ${story.author} (${story.title})`, -amount);
    return true;
  };

  const handleRecordRead = (storyId: string) => {
    setStories((prev) =>
      prev.map((s) => (s.id === storyId ? { ...s, reads: s.reads + 1 } : s))
    );
  };

  const handleToggleBookmark = (storyId: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(storyId) ? prev.filter((id) => id !== storyId) : [...prev, storyId]
    );
  };

  const handlePublishStory = (newStory: Story) => {
    setStories((prev) => [newStory, ...prev]);
    pushTx('publish', `Xuất bản "${newStory.title}"`, 0);
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: 'Xuất bản thành công',
        detail: `Tác phẩm "${newStory.title}" đã xuất hiện trên bảng Khám phá InkBay.`,
        time: 'Vừa xong',
        read: false,
      },
      ...prev,
    ]);
  };

  return (
    <div className="parchment-canvas relative flex min-h-screen w-full flex-col">
      {/* SVG brush & paper grain filters */}
      <InkSvgFilters />
      <svg
        className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-90"
        aria-hidden="true"
      >
        <rect width="100%" height="100%" filter="url(#paperGrain)" />
      </svg>

      {/* Top horizontal scroll roller */}
      <TopScrollRoller />

      {/* Ink-wash mountain & pine trees landscape backdrop */}
      <InkMountainBackdrop />

      {/* Top Header with InkBay Logo, INK Khả Dụng, and Bell */}
      <HeaderBar
        inkBalance={inkBalance}
        unreadCount={unreadCount}
        onOpenWallet={() => setActiveTab('vi')}
        onOpenNotifications={() => setShowNotifications(true)}
        onLogoClick={() => setActiveTab('kham_pha')}
      />

      {/* Main Content Area */}
      <main className="relative z-10 flex-1">
        {activeTab === 'kham_pha' && (
          <DiscoverView
            username={username}
            stories={stories}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            formatFilter={formatFilter}
            onFormatChange={setFormatFilter}
            genreFilter={genreFilter}
            onGenreChange={setGenreFilter}
            languageFilter={languageFilter}
            onLanguageChange={setLanguageFilter}
            onSelectStory={(story) => setSelectedStoryId(story.id)}
            onOpenStakeLeaderboard={() => setShowStakeLeaderboard(true)}
            onConnectPi={() => setActiveTab('ho_so')}
            userStakes={userStakes}
          />
        )}

        {activeTab === 'tu_sach' && (
          <BookshelfView
            stories={stories}
            bookmarkedIds={bookmarkedIds}
            unlockedChapterIds={unlockedChapterIds}
            userStakes={userStakes}
            onSelectStory={(story) => setSelectedStoryId(story.id)}
            onLoadSampleStories={handleLoadSampleStories}
          />
        )}

        {activeTab === 'sang_tac' && (
          <CreatorStudioView
            username={username}
            onPublishStory={handlePublishStory}
          />
        )}

        {activeTab === 'vi' && (
          <WalletView
            username={username}
            inkBalance={inkBalance}
            stories={stories}
            userStakes={userStakes}
            transactions={transactions}
            onConnectPi={handleConnectPi}
            onClaimFaucet={handleClaimFaucet}
            onUnstake={handleUnstake}
          />
        )}

        {activeTab === 'ho_so' && (
          <ProfileView
            username={username}
            inkBalance={inkBalance}
            bookmarkedCount={bookmarkedIds.length}
            unlockedCount={unlockedChapterIds.length}
            totalStaked={totalUserStaked}
            onConnectPi={handleConnectPi}
            onDisconnectPi={() => setUsername(null)}
            onGoToTab={(tab) => setActiveTab(tab)}
          />
        )}
      </main>

      {/* Bottom Wooden Scroll Navigation Bar */}
      <BottomScrollNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Story Detail & Chapter Reader Modal */}
      {selectedStory && (
        <StoryReaderModal
          story={selectedStory}
          inkBalance={inkBalance}
          userStake={userStakes[selectedStory.id] || 0}
          isBookmarked={bookmarkedIds.includes(selectedStory.id)}
          unlockedChapterIds={unlockedChapterIds}
          onClose={() => setSelectedStoryId(null)}
          onToggleBookmark={handleToggleBookmark}
          onStakeStory={handleStakeStory}
          onUnlockChapter={handleUnlockChapter}
          onTipAuthor={handleTipAuthor}
          onRecordRead={handleRecordRead}
          onGoToWallet={() => {
            setSelectedStoryId(null);
            setActiveTab('vi');
          }}
        />
      )}

      {/* Top Stake Leaderboard Modal */}
      {showStakeLeaderboard && (
        <StakeLeaderboardModal
          stories={stories}
          userStakes={userStakes}
          inkBalance={inkBalance}
          onClose={() => setShowStakeLeaderboard(false)}
          onSelectStory={(story) => setSelectedStoryId(story.id)}
          onQuickStake={handleStakeStory}
          onLoadSampleStories={handleLoadSampleStories}
        />
      )}

      {/* Notifications Drawer */}
      {showNotifications && (
        <NotificationsDrawer
          notifications={notifications}
          onClose={() => setShowNotifications(false)}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
        />
      )}
    </div>
  );
}
