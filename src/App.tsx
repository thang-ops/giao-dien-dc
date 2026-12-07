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
  INITIAL_CERTIFICATIONS,
  INITIAL_COMMENTS,
  INITIAL_REPORTS,
  INITIAL_TRANSLATION_JOBS,
} from './data/ecosystemData';
import {
  AppSettings,
  CertRecord,
  CertTrack,
  NotificationItem,
  Story,
  StoryChapter,
  StoryComment,
  StoryFormat,
  StoryGenre,
  TabKey,
  TransactionRecord,
  TranslationJob,
  TranslationLanguage,
  ViolationReport,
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
import { BookshelfView } from './components/BookshelfView';
import { StudioViews } from './components/StudioViews';
import { WalletViews } from './components/WalletViews';
import { ProfileSubScreen, ProfileView } from './components/ProfileView';

const makeTxHash = () =>
  `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`;

const DEFAULT_SETTINGS: AppSettings = {
  uiLanguage: 'Tiếng Việt',
  preferredReadingLanguages: ['Tiếng Việt', 'English'],
  showAiTranslationWarning: true,
  comicMode: 'vertical',
  autoUnlockFreeChapters: true,
  novelTheme: 'sepia',
  novelFontSize: 18,
  novelLineHeight: 'wide',
  comicAntiCopyWatermark: true,
  notificationsEnabled: true,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('kham_pha');
  const [username, setUsername] = useState<string | null>(() => {
    return localStorage.getItem('inkbay_username') || null;
  });
  const [authorBio, setAuthorBio] = useState<string>(() => {
    return localStorage.getItem('inkbay_author_bio') || 'Tác giả trên InkBay.';
  });
  const [inkBalance, setInkBalance] = useState<number>(() => {
    const saved = localStorage.getItem('inkbay_ink_balance');
    return saved !== null ? Number(saved) : 0;
  });
  const [piBalance, setPiBalance] = useState<number>(() => {
    const saved = localStorage.getItem('inkbay_pi_balance');
    return saved !== null ? Number(saved) : 25;
  });
  const [vaultLockedInk, setVaultLockedInk] = useState<number>(() => {
    const saved = localStorage.getItem('inkbay_vault_locked');
    return saved !== null ? Number(saved) : 0;
  });
  const [waitlistUnlockInk, setWaitlistUnlockInk] = useState<number>(() => {
    const saved = localStorage.getItem('inkbay_waitlist_unlock');
    return saved !== null ? Number(saved) : 0;
  });
  const [stories, setStories] = useState<Story[]>(() => {
    try {
      const saved = localStorage.getItem('inkbay_stories');
      return saved ? JSON.parse(saved) : INITIAL_STORIES;
    } catch {
      return INITIAL_STORIES;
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
  const [readStoryIds, setReadStoryIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('inkbay_read_story_ids');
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
  const [comments, setComments] = useState<StoryComment[]>(INITIAL_COMMENTS);
  const [translationJobs, setTranslationJobs] =
    useState<TranslationJob[]>(INITIAL_TRANSLATION_JOBS);
  const [certs, setCerts] = useState<CertRecord[]>(() => {
    try {
      const saved = localStorage.getItem('inkbay_certs');
      return saved ? JSON.parse(saved) : INITIAL_CERTIFICATIONS;
    } catch {
      return INITIAL_CERTIFICATIONS;
    }
  });
  const [reports, setReports] = useState<ViolationReport[]>(INITIAL_REPORTS);
  const [myReportIds, setMyReportIds] = useState<string[]>([]);
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem('inkbay_settings');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [inviteRedeemed, setInviteRedeemed] = useState<boolean>(() => {
    return localStorage.getItem('inkbay_invite_redeemed') === 'true';
  });

  // Discover Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'all' | StoryFormat>('all');
  const [genreFilter, setGenreFilter] = useState<'all' | StoryGenre>('all');
  const [languageFilter, setLanguageFilter] = useState<'all' | TranslationLanguage>('all');

  // Modals
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [showStakeLeaderboard, setShowStakeLeaderboard] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [profileSubScreenHint, setProfileSubScreenHint] = useState<ProfileSubScreen>('main');
  const [studioSubModeHint, setStudioSubModeHint] = useState<
    'default' | 'translator_center' | 'works'
  >('default');

  useEffect(() => {
    if (username) {
      localStorage.setItem('inkbay_username', username);
    } else {
      localStorage.removeItem('inkbay_username');
    }
  }, [username]);

  useEffect(() => {
    localStorage.setItem('inkbay_author_bio', authorBio);
  }, [authorBio]);

  useEffect(() => {
    localStorage.setItem('inkbay_ink_balance', String(inkBalance));
  }, [inkBalance]);

  useEffect(() => {
    localStorage.setItem('inkbay_pi_balance', String(piBalance));
  }, [piBalance]);

  useEffect(() => {
    localStorage.setItem('inkbay_vault_locked', String(vaultLockedInk));
  }, [vaultLockedInk]);

  useEffect(() => {
    localStorage.setItem('inkbay_waitlist_unlock', String(waitlistUnlockInk));
  }, [waitlistUnlockInk]);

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
    localStorage.setItem('inkbay_read_story_ids', JSON.stringify(readStoryIds));
  }, [readStoryIds]);

  useEffect(() => {
    localStorage.setItem('inkbay_unlocked_chapters', JSON.stringify(unlockedChapterIds));
  }, [unlockedChapterIds]);

  useEffect(() => {
    localStorage.setItem('inkbay_certs', JSON.stringify(certs));
  }, [certs]);

  useEffect(() => {
    localStorage.setItem('inkbay_settings', JSON.stringify(settings));
  }, [settings]);

  const selectedStory = stories.find((s) => s.id === selectedStoryId) || null;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const myReports = reports.filter((r) => myReportIds.includes(r.id));

  const pushTx = (
    type: TransactionRecord['type'],
    label: string,
    amountInk: number,
    extra?: { amountPi?: number; status?: TransactionRecord['status']; note?: string }
  ) => {
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        label,
        amountInk,
        amountPi: extra?.amountPi,
        status: extra?.status || 'Hoàn tất',
        note: extra?.note,
        timestamp: 'Vừa xong',
        txHash: makeTxHash(),
      },
      ...prev,
    ]);
  };

  const pushNotification = (title: string, detail: string) => {
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title,
        detail,
        time: 'Vừa xong',
        read: false,
      },
      ...prev,
    ]);
  };

  const handleLoadSampleStories = () => {
    setStories(INITIAL_STORIES);
    pushNotification(
      'Đã đồng bộ 6 bộ truyện Web3 mẫu',
      'Kho truyện chữ và truyện tranh đa ngôn ngữ đã sẵn sàng trong mục Khám phá.'
    );
  };

  const handleConnectPi = (name: string) => {
    setUsername(name);
    pushNotification(
      'Đã kết nối Pi Testnet',
      `Tài khoản @${name} đã sẵn sàng đọc, sáng tác, dịch thuật và stake INK.`
    );
  };

  const handleUpdateProfile = (name: string, bio: string) => {
    if (name) setUsername(name);
    setAuthorBio(bio);
  };

  const handleClaimFaucet = () => {
    setInkBalance((b) => b + 100);
    pushTx('faucet', 'Nhận INK từ Pi Testnet Faucet', 100, {
      note: 'Faucet thử nghiệm Pi Testnet',
    });
    pushNotification(
      '+100 INK Testnet đã về ví',
      'Bạn vừa nhận 100 INK thử nghiệm để stake hoặc mở khóa chương bản quyền.'
    );
  };

  const handleStakeStory = (storyId: string, amount: number): boolean => {
    if (inkBalance < amount || amount <= 0) return false;
    const target = stories.find((s) => s.id === storyId);
    setInkBalance((b) => b - amount);
    setUserStakes((prev) => ({
      ...prev,
      [storyId]: (prev[storyId] || 0) + amount,
    }));
    pushTx('stake', `Stake hộ đạo "${target?.title || storyId}"`, -amount);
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

  const handleDepositPi = (piAmount: number): boolean => {
    if (piBalance < piAmount || piAmount <= 0) return false;
    const gainedInk = Math.round(piAmount * 100);
    setPiBalance((p) => Number((p - piAmount).toFixed(2)));
    setInkBalance((b) => b + gainedInk);
    pushTx('pi_deposit', `Nạp ${piAmount} π → Đổi +${gainedInk} INK`, gainedInk, {
      amountPi: -piAmount,
      note: 'Tỷ giá quy đổi Pi Testnet 1 π = 100 INK',
    });
    return true;
  };

  const handleWithdrawPi = (piAmount: number, address: string): boolean => {
    if (piBalance < piAmount || piAmount <= 0) return false;
    setPiBalance((p) => Number((p - piAmount).toFixed(2)));
    pushTx('pi_withdraw', `Rút ${piAmount} π về ${address}`, 0, {
      amountPi: -piAmount,
      status: 'Escrow',
      note: 'Đang đối soát chữ ký qua EscrowStatusEngine',
    });
    return true;
  };

  const handleLockVault = (inkAmount: number): boolean => {
    if (inkBalance < inkAmount || inkAmount <= 0) return false;
    setInkBalance((b) => b - inkAmount);
    setVaultLockedInk((v) => v + inkAmount);
    pushTx('vault_lock', `Khóa ${inkAmount} INK vào Kho Vault (22% APY)`, -inkAmount);
    return true;
  };

  const handleRequestVaultUnlock = () => {
    if (vaultLockedInk <= 0) return;
    const amt = vaultLockedInk;
    setVaultLockedInk(0);
    setWaitlistUnlockInk((w) => w + amt);
    pushTx('vault_lock', `Đăng ký rút ${amt} INK khỏi Vault (Waitlist 30d)`, 0, {
      status: 'Đang chờ 30 ngày',
      note: 'Waitlist30DaysLogic đã ghi nhận chu kỳ mở khóa',
    });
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
    setReadStoryIds((prev) => (prev.includes(storyId) ? prev : [storyId, ...prev]));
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
    const escrowCost = newStory.isDraft ? 0 : 1000;
    if (escrowCost > 0 && inkBalance >= escrowCost) {
      setInkBalance((b) => b - escrowCost);
      pushTx('publish', `Xuất bản & ký quỹ "${newStory.title}" (90 ngày)`, -escrowCost, {
        status: 'Escrow',
        note: 'Ký quỹ bảo chứng bản quyền tác phẩm',
      });
    } else {
      pushTx(
        'publish',
        newStory.isDraft
          ? `Lưu bản nháp "${newStory.title}"`
          : `Xuất bản "${newStory.title}"`,
        0
      );
    }
    setStories((prev) => [newStory, ...prev]);
    pushNotification(
      newStory.isDraft ? 'Đã lưu bản nháp' : 'Xuất bản thành công',
      newStory.isDraft
        ? `Bản nháp "${newStory.title}" đã được lưu trong mục Sáng tác → Tác phẩm.`
        : `Tác phẩm "${newStory.title}" đã xuất hiện trên bảng Khám phá InkBay.`
    );
  };

  const handleUpdateStory = (storyId: string, patch: Partial<Story>) => {
    setStories((prev) => prev.map((s) => (s.id === storyId ? { ...s, ...patch } : s)));
  };

  const handleAddChapter = (
    storyId: string,
    chapter: StoryChapter,
    nextStatus?: Story['status']
  ) => {
    setStories((prev) =>
      prev.map((s) =>
        s.id === storyId
          ? {
              ...s,
              status: nextStatus || s.status,
              chapters: [...s.chapters, chapter],
            }
          : s
      )
    );
    pushTx('publish', chapter.isDraft ? `Lưu nháp ${chapter.title}` : `Đăng ${chapter.title}`, 0);
  };

  const handleDeleteStory = (storyId: string) => {
    const target = stories.find((s) => s.id === storyId);
    setStories((prev) => prev.filter((s) => s.id !== storyId));
    setBookmarkedIds((prev) => prev.filter((id) => id !== storyId));
    setReadStoryIds((prev) => prev.filter((id) => id !== storyId));
    setComments((prev) => prev.filter((c) => c.storyId !== storyId));
    if (selectedStoryId === storyId) {
      setSelectedStoryId(null);
    }
    if (target) {
      pushNotification(
        'Đã xóa tác phẩm',
        `Tác phẩm "${target.title}" đã được gỡ khỏi danh sách. Cọc tố cáo (nếu có) được hoàn trả 100% và ký quỹ không mở khóa sớm.`
      );
    }
  };

  const handleUpdateChapter = (
    storyId: string,
    chapterId: string,
    patch: Partial<StoryChapter>
  ) => {
    setStories((prev) =>
      prev.map((s) =>
        s.id === storyId
          ? {
              ...s,
              chapters: s.chapters.map((c) => (c.id === chapterId ? { ...c, ...patch } : c)),
            }
          : s
      )
    );
  };

  const handleAddComment = (storyId: string, content: string) => {
    const newComment: StoryComment = {
      id: `cmt-${Date.now()}`,
      storyId,
      author: username || 'DocGiaPi',
      roleTag: Object.values(userStakes).some((v) => v > 0) ? 'Hộ Đạo Giả' : undefined,
      content,
      timestamp: 'Vừa xong',
      likes: 0,
    };
    setComments((prev) => [newComment, ...prev]);
  };

  const handleLikeComment = (commentId: string) => {
    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, likes: c.likes + 1 } : c))
    );
  };

  const handleClaimTranslationJob = (jobId: string) => {
    setTranslationJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? { ...j, status: 'Đang dịch', translatorName: username || 'Bạn (Pi Testnet)' }
          : j
      )
    );
  };

  const handleSubmitTranslationJob = (
    jobId: string,
    translatedText: string,
    aiAssisted: boolean
  ) => {
    setTranslationJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? { ...j, status: 'Chờ duyệt', draftTranslation: translatedText, aiAssisted }
          : j
      )
    );
  };

  const handleCreateTranslationJob = (
    storyId: string,
    storyTitle: string,
    sourceLang: TranslationLanguage,
    targetLang: TranslationLanguage,
    bountyInk: number,
    chapterTitle: string,
    sourceExcerpt: string
  ) => {
    const newJob: TranslationJob = {
      id: `job-${Date.now()}`,
      storyId,
      storyTitle,
      chapterNumber: 1,
      chapterTitle,
      sourceLang,
      targetLang,
      bountyInk,
      wordCount: Math.max(120, sourceExcerpt.trim().split(/\s+/).length * 4),
      status: 'Mở nhận',
      sourceExcerpt,
    };
    setTranslationJobs((prev) => [newJob, ...prev]);
    pushNotification(
      'Đã đăng tin tuyển dịch giả',
      `${storyTitle} (${sourceLang} → ${targetLang}) · chia sẻ ${bountyInk} INK.`
    );
  };

  const handleApproveTranslationJob = (jobId: string) => {
    const job = translationJobs.find((j) => j.id === jobId);
    setTranslationJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: 'Đã nghiệm thu' } : j))
    );
    if (job) {
      setInkBalance((b) => b + job.bountyInk);
      pushTx('translation', `Nghiệm thu bản dịch ${job.targetLang} (${job.storyTitle})`, job.bountyInk);
    }
  };

  const handleCompleteExam = (
    track: CertTrack,
    score: number,
    passed: boolean,
    language?: string
  ) => {
    setCerts((prev) =>
      prev.map((c) => {
        if (c.track !== track) return c;
        if (!passed) return { ...c, score };
        return {
          ...c,
          certified: true,
          score,
          issuedAt: 'Hôm nay',
          certCode: `INK-${track.toUpperCase().slice(0, 4)}-${Math.floor(1000 + Math.random() * 9000)}`,
          language: language || c.language || 'Đa ngôn ngữ',
          rankName:
            track === 'moderator'
              ? score >= 90
                ? 'Trưởng lão Kiểm duyệt'
                : 'Kiểm duyệt viên Chính thức'
              : c.rankName,
        };
      })
    );
    if (passed) {
      pushNotification(
        'Đạt ấn chứng chỉ InkBay',
        `Bạn đã vượt qua kỳ khảo thí (${score}/100 điểm) và được cấp chứng nhận mới.`
      );
    }
  };

  const handleCreateReport = (
    storyTitle: string,
    targetType: ViolationReport['targetType'],
    category: ViolationReport['category'],
    reason: string,
    requireDeposit = false
  ): boolean => {
    if (requireDeposit) {
      if (inkBalance < 20) return false;
      setInkBalance((b) => b - 20);
      pushTx('stake', `Cọc gửi tố cáo "${storyTitle}"`, -20);
    }
    const id = `rep-${Date.now()}`;
    const newRep: ViolationReport = {
      id,
      storyTitle,
      targetType,
      category,
      reporter: username || 'DocGiaPi',
      reason,
      status: 'Chờ thẩm định',
      votesForPenalty: 1,
      votesAgainst: 0,
      penaltyInk: 50,
      createdAt: 'Vừa xong',
    };
    setReports((prev) => [newRep, ...prev]);
    setMyReportIds((prev) => [id, ...prev]);
    pushNotification('Đã ghi nhận hồ sơ báo cáo', `Báo cáo về "${storyTitle}" đang chờ thẩm định.`);
    return true;
  };

  const handleVoteReport = (reportId: string, approvePenalty: boolean) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        const nextFor = approvePenalty ? r.votesForPenalty + 1 : r.votesForPenalty;
        const nextAgainst = !approvePenalty ? r.votesAgainst + 1 : r.votesAgainst;
        const nextStatus =
          nextFor >= 5 ? 'Đã xử lý' : nextAgainst >= 4 ? 'Bác bỏ' : r.status;
        return {
          ...r,
          votesForPenalty: nextFor,
          votesAgainst: nextAgainst,
          status: nextStatus,
        };
      })
    );
  };

  const handleRedeemInvite = (code: string): boolean => {
    if (inviteRedeemed || code.length < 4) return false;
    setInviteRedeemed(true);
    localStorage.setItem('inkbay_invite_redeemed', 'true');
    setInkBalance((b) => b + 25);
    pushTx('reward', `Thưởng kích hoạt mã mời ${code.toUpperCase()}`, 25);
    return true;
  };

  const handleResetLocalData = () => {
    localStorage.clear();
    setUsername(null);
    setAuthorBio('Tác giả trên InkBay.');
    setInkBalance(0);
    setPiBalance(25);
    setVaultLockedInk(0);
    setWaitlistUnlockInk(0);
    setStories(INITIAL_STORIES);
    setUserStakes({});
    setBookmarkedIds([]);
    setReadStoryIds([]);
    setUnlockedChapterIds([]);
    setCerts(INITIAL_CERTIFICATIONS);
    setSettings(DEFAULT_SETTINGS);
    setInviteRedeemed(false);
    pushNotification('Đã khôi phục dữ liệu mặc định', 'Toàn bộ sổ cái thử nghiệm đã được làm mới.');
  };

  return (
    <div className="parchment-canvas relative flex min-h-screen w-full flex-col">
      {/* SVG brush & paper grain filters */}
      <InkSvgFilters />
      {/* Ink-wash mountain, pine & stream landscape backdrop (Ảnh 1) */}
      <InkMountainBackdrop />

      <svg
        className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-45"
        aria-hidden="true"
      >
        <rect width="100%" height="100%" filter="url(#paperGrain)" />
      </svg>

      {/* Top horizontal scroll roller */}
      <TopScrollRoller />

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
            username={username}
            stories={stories}
            bookmarkedIds={bookmarkedIds}
            unlockedChapterIds={unlockedChapterIds}
            userStakes={userStakes}
            readStoryIds={readStoryIds}
            onSelectStory={(story) => setSelectedStoryId(story.id)}
            onGoExplore={() => setActiveTab('kham_pha')}
          />
        )}

        {activeTab === 'sang_tac' && (
          <StudioViews
            username={username}
            inkBalance={inkBalance}
            stories={stories}
            certs={certs}
            translationJobs={translationJobs}
            myReports={myReports}
            comments={comments}
            initialSubModeHint={studioSubModeHint}
            onConsumeSubModeHint={() => setStudioSubModeHint('default')}
            onPublishStory={handlePublishStory}
            onUpdateStory={handleUpdateStory}
            onDeleteStory={handleDeleteStory}
            onAddChapter={handleAddChapter}
            onUpdateChapter={handleUpdateChapter}
            onAddComment={handleAddComment}
            onCreateTranslationJob={handleCreateTranslationJob}
            onClaimTranslationJob={handleClaimTranslationJob}
            onSubmitTranslationJob={handleSubmitTranslationJob}
            onApproveTranslationJob={handleApproveTranslationJob}
            onOpenTranslatorExam={() => {
              setProfileSubScreenHint('assessment');
              setActiveTab('ho_so');
            }}
            onSubmitNewReport={(st, tt, cat, rsn) =>
              handleCreateReport(st, tt, cat, rsn, true)
            }
          />
        )}

        {activeTab === 'vi' && (
          <WalletViews
            username={username}
            inkBalance={inkBalance}
            piBalance={piBalance}
            vaultLockedInk={vaultLockedInk}
            waitlistUnlockInk={waitlistUnlockInk}
            waitlistDaysRemaining={waitlistUnlockInk > 0 ? 29 : 0}
            stories={stories}
            certs={certs}
            translationJobs={translationJobs}
            reports={reports}
            nativeLanguage={settings.preferredReadingLanguages[0] || 'Tiếng Việt'}
            userStakes={userStakes}
            transactions={transactions}
            onConnectPi={handleConnectPi}
            onClaimFaucet={handleClaimFaucet}
            onUnstake={handleUnstake}
            onDepositPi={handleDepositPi}
            onWithdrawPi={handleWithdrawPi}
            onLockVault={handleLockVault}
            onRequestVaultUnlock={handleRequestVaultUnlock}
            onGoToStudio={() => {
              setStudioSubModeHint('default');
              setActiveTab('sang_tac');
            }}
            onGoToTranslatorCenter={() => {
              setStudioSubModeHint('translator_center');
              setActiveTab('sang_tac');
            }}
            onGoToReports={() => {
              setProfileSubScreenHint('reports');
              setActiveTab('ho_so');
            }}
            onGoToAssessment={() => {
              setProfileSubScreenHint('assessment');
              setActiveTab('ho_so');
            }}
          />
        )}

        {activeTab === 'ho_so' && (
          <ProfileView
            username={username}
            authorBio={authorBio}
            inkBalance={inkBalance}
            piBalance={piBalance}
            followedAuthorsCount={bookmarkedIds.length}
            readingCount={readStoryIds.length}
            streakDays={readStoryIds.length > 0 ? 1 : 0}
            certs={certs}
            translationJobs={translationJobs}
            reports={reports}
            settings={settings}
            initialSubScreen={profileSubScreenHint}
            onConsumeSubScreenHint={() => setProfileSubScreenHint('main')}
            onConnectPi={handleConnectPi}
            onDisconnectPi={() => setUsername(null)}
            onUpdateProfile={handleUpdateProfile}
            onGoToTab={(tab) => setActiveTab(tab)}
            onClaimTranslationJob={handleClaimTranslationJob}
            onSubmitTranslationJob={handleSubmitTranslationJob}
            onCompleteExam={handleCompleteExam}
            onCreateReport={(st, tt, cat, rsn) => handleCreateReport(st, tt, cat, rsn, false)}
            onVoteReport={handleVoteReport}
            onRedeemInvite={handleRedeemInvite}
            onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
            onResetLocalData={handleResetLocalData}
          />
        )}
      </main>

      {/* Bottom Wooden Scroll Navigation Bar */}
      <BottomScrollNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Story Detail, Reader, Comic Reader, Chat, Origin & Staking Modal */}
      {selectedStory && (
        <StoryReaderModal
          story={selectedStory}
          allStories={stories}
          username={username}
          inkBalance={inkBalance}
          userStake={userStakes[selectedStory.id] || 0}
          isBookmarked={bookmarkedIds.includes(selectedStory.id)}
          unlockedChapterIds={unlockedChapterIds}
          comments={comments.filter((c) => c.storyId === selectedStory.id)}
          showAiWarningSetting={settings.showAiTranslationWarning}
          defaultComicMode={settings.comicMode}
          defaultNovelTheme={settings.novelTheme}
          defaultNovelFontSize={settings.novelFontSize}
          defaultNovelLineHeight={settings.novelLineHeight}
          comicAntiCopyWatermark={settings.comicAntiCopyWatermark}
          onClose={() => setSelectedStoryId(null)}
          onSelectOtherStory={(story) => setSelectedStoryId(story.id)}
          onToggleBookmark={handleToggleBookmark}
          onStakeStory={handleStakeStory}
          onUnlockChapter={handleUnlockChapter}
          onTipAuthor={handleTipAuthor}
          onRecordRead={handleRecordRead}
          onAddComment={handleAddComment}
          onLikeComment={handleLikeComment}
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
