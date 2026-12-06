import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Clock,
  Coins,
  Copy,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import {
  CertRecord,
  Story,
  TransactionRecord,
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
  SealStampBadge,
  SoftCreamCard,
  SumiBrushButton,
  VermilionSealButton,
} from './ParchmentUI';

interface WalletViewsProps {
  username: string | null;
  inkBalance: number;
  piBalance: number;
  vaultLockedInk: number;
  waitlistUnlockInk: number;
  waitlistDaysRemaining: number;
  stories: Story[];
  certs: CertRecord[];
  translationJobs: TranslationJob[];
  reports: ViolationReport[];
  nativeLanguage: TranslationLanguage;
  userStakes: Record<string, number>;
  transactions: TransactionRecord[];
  onConnectPi: (name: string) => void;
  onClaimFaucet: () => void;
  onUnstake: (storyId: string, amount: number) => void;
  onDepositPi: (piAmount: number) => boolean;
  onWithdrawPi: (piAmount: number, address: string) => boolean;
  onLockVault: (inkAmount: number) => boolean;
  onRequestVaultUnlock: () => void;
  onGoToStudio: () => void;
  onGoToTranslatorCenter: () => void;
  onGoToReports: () => void;
  onGoToAssessment: () => void;
}

type SourceFilterKey =
  | 'all'
  | 'unlock_invite'
  | 'tip_pi'
  | 'deposit_review_report'
  | 'stake_90d';

type StatusFilterKey =
  | 'all'
  | 'available'
  | 'locked_90d'
  | 'pending_review'
  | 'refunded'
  | 'revoked'
  | 'completed'
  | 'staking';

const SOURCE_FILTERS: { key: SourceFilterKey; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'unlock_invite', label: 'Mở khóa & Mã mời 1%' },
  { key: 'tip_pi', label: 'Tip & Nạp rút' },
  { key: 'deposit_review_report', label: 'Cọc, Đánh giá & Tố cáo' },
  { key: 'stake_90d', label: 'Stake & 90 ngày' },
];

const STATUS_FILTERS: { key: StatusFilterKey; label: string }[] = [
  { key: 'all', label: 'Tất cả trạng thái' },
  { key: 'available', label: 'Khả dụng' },
  { key: 'locked_90d', label: 'Đang khóa 90 ngày' },
  { key: 'pending_review', label: 'Chờ đối soát bổ sung' },
  { key: 'refunded', label: 'Đã hoàn trả do vi phạm' },
  { key: 'revoked', label: 'Đã thu hồi' },
  { key: 'completed', label: 'Hoàn tất' },
  { key: 'staking', label: 'Đang stake' },
];

const LANG_CODE_MAP: Record<TranslationLanguage, string> = {
  'Tiếng Việt': 'VI',
  English: 'EN',
  中文: 'ZH',
  한국어: 'KO',
  日本語: 'JA',
  Español: 'ES',
  Français: 'FR',
};

const formatViNumber = (val: number): string => {
  const rounded = Math.round(val * 10) / 10;
  return rounded.toLocaleString('vi-VN', {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 1,
    maximumFractionDigits: 1,
  });
};

const resolveSourceCategory = (tx: TransactionRecord): Exclude<SourceFilterKey, 'all'> => {
  if (tx.sourceCategory) return tx.sourceCategory;
  if (tx.type === 'unlock' || tx.type === 'reward') return 'unlock_invite';
  if (tx.type === 'tip' || tx.type === 'pi_deposit' || tx.type === 'pi_withdraw' || tx.type === 'faucet') {
    return 'tip_pi';
  }
  if (tx.type === 'publish' || tx.type === 'translation') return 'deposit_review_report';
  return 'stake_90d';
};

const resolveLedgerStatus = (tx: TransactionRecord): Exclude<StatusFilterKey, 'all'> => {
  if (tx.ledgerStatus) return tx.ledgerStatus;
  if (tx.type === 'stake') return 'staking';
  if (tx.status === 'Escrow') return 'locked_90d';
  if (tx.status === 'Đang chờ 30 ngày') return 'pending_review';
  if (tx.type === 'faucet' || tx.type === 'pi_deposit' || tx.type === 'unstake') return 'available';
  return 'completed';
};

const InkDiamondIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path
      d="M12 2L22 12L12 22L2 12L12 2Z"
      stroke="#cbb692"
      strokeWidth="1.6"
      fill="#cbb692"
      fillOpacity="0.22"
    />
    <path d="M12 6L18 12L12 18L6 12L12 6Z" fill="#cbb692" />
  </svg>
);

export const WalletViews: React.FC<WalletViewsProps> = ({
  username,
  inkBalance,
  piBalance,
  vaultLockedInk,
  waitlistUnlockInk,
  waitlistDaysRemaining,
  stories,
  certs,
  translationJobs,
  reports,
  nativeLanguage,
  userStakes,
  transactions,
  onConnectPi,
  onClaimFaucet,
  onUnstake,
  onDepositPi,
  onWithdrawPi,
  onLockVault,
  onRequestVaultUnlock,
  onGoToStudio,
  onGoToTranslatorCenter,
  onGoToReports,
  onGoToAssessment,
}) => {
  const [hideBalance, setHideBalance] = useState(false);
  const [sourceFilter, setSourceFilter] = useState<SourceFilterKey>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilterKey>('all');

  // Modals / Sheets
  const [showLockedDetailModal, setShowLockedDetailModal] = useState(false);
  const [roleDetailKey, setRoleDetailKey] = useState<
    null | 'author' | 'translator' | 'moderator' | 'reviewer' | 'ambassador'
  >(null);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [showDepositSheet, setShowDepositSheet] = useState(false);
  const [showWithdrawSheet, setShowWithdrawSheet] = useState(false);
  const [showVaultSheet, setShowVaultSheet] = useState(false);
  const [piInput, setPiInput] = useState('');
  const [depositPiAmt, setDepositPiAmt] = useState('10');
  const [withdrawPiAmt, setWithdrawPiAmt] = useState('5');
  const [withdrawAddr, setWithdrawAddr] = useState('GA7X...PI_TESTNET_ADDR');
  const [vaultLockInput, setVaultLockInput] = useState('50');
  const [selectedTx, setSelectedTx] = useState<TransactionRecord | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const showMsg = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 3500);
  };

  // Author & Ecosystem Computed Metrics
  const myStories = stories.filter(
    (s) => s.id.startsWith('custom-') || (username && s.author === username)
  );
  const escrow365Ink = myStories.filter((s) => !s.isDraft).length * 1000;
  const totalStakedInk = Object.values(userStakes).reduce((acc, v) => acc + v, 0);
  const totalLockedInk = escrow365Ink + totalStakedInk + vaultLockedInk + waitlistUnlockInk;
  const totalAssetsInk = inkBalance + totalLockedInk;

  const lockedItems: { label: string; amount: number; tag: string }[] = [
    ...(escrow365Ink > 0
      ? [{ label: 'Ký quỹ tác phẩm 365 ngày', amount: escrow365Ink, tag: 'Sáng tác' }]
      : []),
    ...(totalStakedInk > 0
      ? [{ label: 'Stake Hộ Đạo các bộ truyện', amount: totalStakedInk, tag: 'Đang stake' }]
      : []),
    ...(vaultLockedInk > 0
      ? [{ label: 'Kho Vault ký quỹ (22% APY)', amount: vaultLockedInk, tag: 'Vault 30d' }]
      : []),
    ...(waitlistUnlockInk > 0
      ? [
          {
            label: `Chờ mở khóa Vault (${waitlistDaysRemaining} ngày còn lại)`,
            amount: waitlistUnlockInk,
            tag: 'Waitlist',
          },
        ]
      : []),
  ];

  const translatorCert = certs.find((c) => c.track === 'translator');
  const modCert = certs.find((c) => c.track === 'moderator');
  const reviewerCert = certs.find((c) => c.track === 'reviewer');
  const nativeCode = LANG_CODE_MAP[nativeLanguage] || '—';
  const activeTransCount = translationJobs.filter((j) => j.status === 'Đang dịch').length;
  const pendingReportsCount = reports.filter((r) => r.status === 'Chờ thẩm định').length;
  const referralCode = username
    ? `${username.slice(0, 4).toUpperCase()}${username.length}9n`
    : 'Awe19n';

  // Ledger Filtering
  const filteredTransactions = transactions.filter((tx) => {
    const src = resolveSourceCategory(tx);
    const st = resolveLedgerStatus(tx);
    if (sourceFilter !== 'all' && src !== sourceFilter) return false;
    if (statusFilter !== 'all' && st !== statusFilter) return false;
    return true;
  });

  const netAvailableDelta = filteredTransactions.reduce((sum, tx) => {
    const st = resolveLedgerStatus(tx);
    if (st === 'locked_90d' || st === 'staking') return sum;
    return sum + tx.amountInk;
  }, 0);

  const netLockedDelta = filteredTransactions.reduce((sum, tx) => {
    if (typeof tx.lockedDeltaInk === 'number') return sum + tx.lockedDeltaInk;
    const st = resolveLedgerStatus(tx);
    if (st === 'locked_90d' || st === 'staking') return sum + Math.abs(tx.amountInk);
    return sum;
  }, 0);

  const activeSourceLabel =
    SOURCE_FILTERS.find((f) => f.key === sourceFilter)?.label || 'Tất cả nguồn INK';
  const activeStatusLabel =
    STATUS_FILTERS.find((f) => f.key === statusFilter)?.label || 'Tất cả trạng thái';

  const displayInk = (val: number) => (hideBalance ? '••••••' : `${formatViNumber(val)} INK`);

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-2 pb-28 sm:px-8">
      {/* Page Title */}
      <h1 className="font-serif-literary text-[26px] font-medium tracking-tight text-[#1c1916]">
        Ví của tôi
      </h1>

      {feedback && (
        <SoftCreamCard className="p-3 text-[13.5px] font-medium text-[#8e1711]">
          {feedback}
        </SoftCreamCard>
      )}

      {/* 1. Top Dark Charcoal Sumi-Ink Hero Card (Matches Screenshot 1) */}
      <DarkInkCard className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium tracking-[0.07em] text-[#cbb692] uppercase">
              TỔNG TÀI SẢN · INK
            </p>
            <div className="mt-2 flex items-center gap-2.5">
              <InkDiamondIcon className="h-5 w-5 shrink-0" />
              <span className="font-mono-web3 text-[28px] font-semibold tracking-tight text-[#f5ebd6]">
                {hideBalance ? '••••••' : formatViNumber(totalAssetsInk)}
              </span>
              <span className="text-[13px] font-medium text-[#cbb692]">INK</span>
            </div>
          </div>

          <GoldenBrushButton
            onClick={() => setHideBalance((h) => !h)}
            className="w-auto min-h-[32px] px-3 py-1 text-[12.5px]"
          >
            {hideBalance ? (
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                <span>Hiện số dư</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <EyeOff className="h-3.5 w-3.5" />
                <span>Ẩn số dư</span>
              </span>
            )}
          </GoldenBrushButton>
        </div>

        <div className="border-t border-white/15" />

        <div>
          <p className="text-[11px] font-medium tracking-[0.07em] text-[#b4a895] uppercase">
            SỐ DƯ KHẢ DỤNG
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <InkDiamondIcon className="h-4.5 w-4.5 shrink-0" />
            <span className="font-mono-web3 text-[22px] font-semibold text-[#f5ebd6]">
              {hideBalance ? '••••' : formatViNumber(inkBalance)}
            </span>
            <span className="text-[12px] font-medium text-[#cbb692]">INK</span>
          </div>
        </div>

        {/* Locked Balance Inner Box */}
        <div className="space-y-1.5 rounded-xl border border-white/10 bg-[#231f19]/75 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium tracking-[0.06em] text-[#b4a895] uppercase">
              SỐ DƯ BỊ KHÓA · KHÔNG THỂ RÚT
            </p>
            <GoldenBrushButton
              onClick={() => setShowLockedDetailModal(true)}
              className="w-auto min-h-[30px] px-3 py-1 text-[12px]"
            >
              Xem chi tiết
            </GoldenBrushButton>
          </div>
          <p className="font-mono-web3 text-[20px] font-semibold text-[#cbb692]">
            {displayInk(totalLockedInk)}
          </p>
          <p className="text-[12px] text-[#b4a895]">
            {lockedItems.length} khoản đang khóa · chạm Xem chi tiết để xem từng khoản.
          </p>
        </div>
      </DarkInkCard>

      {/* 2. Section: Kiếm INK (Matches Screenshots 1 & 2) */}
      <section className="space-y-3">
        <h2 className="font-serif-literary text-[19px] font-medium text-[#1c1916]">Kiếm INK</h2>

        {/* Role 1: Trở thành tác giả */}
        <ParchmentScrollBox className="space-y-2.5 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif-literary text-[16px] font-medium text-[#1e1b18]">
              Trở thành tác giả
            </h3>
            <span className="rounded bg-[#d9ece0] px-2.5 py-0.5 text-[11px] font-semibold text-[#1f6a43]">
              ĐANG MỞ
            </span>
          </div>
          <p className="text-[13px] text-[#1e1b18]">
            Quản lý bản dịch cho truyện của mình và điều phối dịch giả.
          </p>
          <p className="text-[12.5px] text-[#4e463c]">
            Ký quỹ 365 ngày {escrow365Ink.toLocaleString('vi-VN')} INK · {myStories.length} tác
            phẩm · {pendingReportsCount} hồ sơ cần xử lý
          </p>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <GoldenBrushButton onClick={() => setRoleDetailKey('author')}>
              Xem chi tiết
            </GoldenBrushButton>
            <VermilionSealButton onClick={onGoToStudio} className="w-full">
              Trung tâm sáng tác
            </VermilionSealButton>
          </div>
        </ParchmentScrollBox>

        {/* Role 2: Trở thành dịch giả */}
        <ParchmentScrollBox className="space-y-2.5 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif-literary text-[16px] font-medium text-[#8e1711]">
              Trở thành dịch giả
            </h3>
            <span
              className={`rounded px-2.5 py-0.5 text-[11px] font-semibold ${
                translatorCert?.certified
                  ? 'bg-[#d9ece0] text-[#1f6a43]'
                  : 'bg-[#eae2d1] text-[#4e463c]'
              }`}
            >
              {translatorCert?.certified ? 'ĐANG MỞ' : 'ĐANG ĐÓNG'}
            </span>
          </div>
          <p className="text-[13px] text-[#1e1b18]">
            Xem bảng tin tuyển chung, ứng tuyển và theo dõi tiến độ, doanh thu.
          </p>
          <p className="text-[12.5px] text-[#4e463c]">
            {translatorCert?.certified ? 'Đã đăng ký' : 'Chưa đăng ký'} ·{' '}
            {translatorCert?.certified ? 1 : 0} cặp đạt · {activeTransCount} bản dịch chạy · cọc
            200 INK
          </p>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <GoldenBrushButton onClick={() => setRoleDetailKey('translator')}>
              Xem chi tiết
            </GoldenBrushButton>
            <VermilionSealButton onClick={onGoToTranslatorCenter} className="w-full">
              Trung tâm dịch thuật
            </VermilionSealButton>
          </div>
        </ParchmentScrollBox>

        {/* Role 3: Trở thành người kiểm duyệt */}
        <ParchmentScrollBox className="space-y-2.5 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif-literary text-[16px] font-medium text-[#7c5c22]">
              Trở thành người kiểm duyệt
            </h3>
            <span
              className={`rounded px-2.5 py-0.5 text-[11px] font-semibold ${
                modCert?.certified
                  ? 'bg-[#d9ece0] text-[#1f6a43]'
                  : 'bg-[#eae2d1] text-[#4e463c]'
              }`}
            >
              {modCert?.certified ? 'ĐANG MỞ' : 'ĐANG ĐÓNG'}
            </span>
          </div>
          <p className="text-[13px] text-[#1e1b18]">
            Xử lý tố cáo, hội đồng mù theo suất 24 giờ và xét khiếu nại đúng ngôn ngữ chứng chỉ.
          </p>
          <p className="text-[12.5px] text-[#4e463c]">
            Ngôn ngữ bản địa: {nativeCode} · Chứng chỉ kiểm duyệt:{' '}
            {modCert?.certified ? modCert.certCode : '—'} · thi trượt khóa 72 giờ
          </p>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <GoldenBrushButton onClick={() => setRoleDetailKey('moderator')}>
              Xem chi tiết
            </GoldenBrushButton>
            <VermilionSealButton onClick={onGoToReports} className="w-full">
              Trung tâm tố cáo
            </VermilionSealButton>
          </div>
        </ParchmentScrollBox>

        {/* Role 4: Trở thành người đánh giá */}
        <ParchmentScrollBox className="space-y-2.5 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif-literary text-[16px] font-medium text-[#1f6a43]">
              Trở thành người đánh giá
            </h3>
            <span
              className={`rounded px-2.5 py-0.5 text-[11px] font-semibold ${
                reviewerCert?.certified
                  ? 'bg-[#d9ece0] text-[#1f6a43]'
                  : 'bg-[#eae2d1] text-[#4e463c]'
              }`}
            >
              {reviewerCert?.certified ? 'ĐANG MỞ' : 'ĐANG ĐÓNG'}
            </span>
          </div>
          <p className="text-[13px] text-[#1e1b18]">
            Chấm bản dịch đúng ngôn ngữ bản địa đã đạt và góp ý độ sát nghĩa.
          </p>
          <p className="text-[12.5px] text-[#4e463c]">
            Ngôn ngữ bản địa: {nativeCode} · Trust Score {reviewerCert?.certified ? '70/70' : '0/70'}{' '}
            · cọc 2 INK mỗi lượt
          </p>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <GoldenBrushButton onClick={() => setRoleDetailKey('reviewer')}>
              Xem chi tiết
            </GoldenBrushButton>
            <VermilionSealButton onClick={onGoToAssessment} className="w-full">
              Trung tâm đánh giá
            </VermilionSealButton>
          </div>
        </ParchmentScrollBox>

        {/* Role 5: Trở thành đại sứ */}
        <ParchmentScrollBox className="space-y-2.5 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif-literary text-[16px] font-medium text-[#7c5c22]">
              Trở thành đại sứ
            </h3>
            <span className="rounded bg-[#d9ece0] px-2.5 py-0.5 text-[11px] font-semibold text-[#1f6a43]">
              ĐANG MỞ
            </span>
          </div>
          <p className="text-[13px] text-[#1e1b18]">
            Chia sẻ mã mời và nhận 1% hoa hồng từ lượt mở khóa chương trả phí của người được mời.
          </p>
          <p className="text-[12.5px] text-[#4e463c]">
            Mã {referralCode} · 0 người được mời · 0 INK khả dụng · 0 INK đang rà soát
          </p>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <GoldenBrushButton onClick={() => setRoleDetailKey('ambassador')}>
              Xem chi tiết
            </GoldenBrushButton>
            <VermilionSealButton onClick={() => setShowReferralModal(true)} className="w-full">
              Trung tâm giới thiệu
            </VermilionSealButton>
          </div>
        </ParchmentScrollBox>
      </section>

      {/* 3. Section: Lịch sử biến động INK (Matches Screenshot 3) */}
      <SoftCreamCard className="space-y-3.5 p-4 sm:p-5">
        <div>
          <h2 className="font-serif-literary text-[19px] font-medium text-[#1c1916]">
            Lịch sử biến động INK
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-[#4e463c]">
            Mỗi bút toán ghi rõ nguồn INK, quy đổi 100 INK = 1 Pi và vùng số dư bị tác động. Không
            có INK thưởng ảo.
          </p>
        </div>

        {/* Source Filters */}
        <div className="flex flex-wrap gap-2">
          {SOURCE_FILTERS.map((f, idx) => (
            <InkBrushButton
              key={f.key}
              variant="lang"
              shapeSeed={idx % 3}
              active={sourceFilter === f.key}
              onClick={() => setSourceFilter(f.key)}
            >
              {f.label}
            </InkBrushButton>
          ))}
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f, idx) => (
            <InkBrushButton
              key={f.key}
              variant="lang"
              shapeSeed={(idx + 1) % 3}
              active={statusFilter === f.key}
              onClick={() => setStatusFilter(f.key)}
            >
              {f.label}
            </InkBrushButton>
          ))}
        </div>

        {/* Summary Statistics */}
        <div className="space-y-1 pt-1 text-[13px]">
          <p className="text-[#5e5446]">
            {filteredTransactions.length} biến động ·{' '}
            {sourceFilter === 'all' ? 'Tất cả nguồn INK' : activeSourceLabel} ·{' '}
            {activeStatusLabel}
          </p>
          <p className="text-[12.5px] text-[#5e5446]">
            Biến động ròng của các dòng đang xem (không phải số dư hiện tại)
          </p>
          <p className="font-medium text-[#1e1b18]">
            Khả dụng{' '}
            {netAvailableDelta === 0
              ? 'Không đổi'
              : `${netAvailableDelta > 0 ? '+' : ''}${formatViNumber(netAvailableDelta)} INK`}{' '}
            · Bị khóa{' '}
            {netLockedDelta === 0
              ? 'Không đổi'
              : `${netLockedDelta > 0 ? '+' : ''}${formatViNumber(netLockedDelta)} INK`}
          </p>
        </div>

        {/* Ledger Entries List */}
        {filteredTransactions.length === 0 ? (
          <ParchmentScrollBox className="p-4 text-[13px] text-[#4e463c]">
            Không có biến động INK nào khớp bộ lọc hiện tại.
          </ParchmentScrollBox>
        ) : (
          <div className="space-y-2.5">
            {filteredTransactions.map((tx) => {
              const srcKey = resolveSourceCategory(tx);
              const stKey = resolveLedgerStatus(tx);
              const srcLabel = SOURCE_FILTERS.find((f) => f.key === srcKey)?.label || 'Sổ cái INK';
              const stLabel = STATUS_FILTERS.find((f) => f.key === stKey)?.label || 'Hoàn tất';
              const piEquiv = Math.abs(tx.amountInk) / 100;
              const impactStr =
                tx.impactText ||
                (stKey === 'locked_90d'
                  ? `Ghi có Số dư bị khóa (khóa 90 ngày) · Khả dụng Không đổi · Bị khóa ${tx.amountInk >= 0 ? `+${tx.amountInk}` : tx.amountInk} INK`
                  : `Ghi sổ Số dư khả dụng · Khả dụng ${tx.amountInk >= 0 ? `+${tx.amountInk}` : tx.amountInk} INK`);

              return (
                <ParchmentScrollBox key={tx.id} className="space-y-1.5 p-3.5 sm:p-4">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded bg-[#b59763]/55 px-2 py-0.5 text-[11px] font-medium text-[#2c2620]">
                      {srcLabel}
                    </span>
                    <span className="rounded bg-[#b59763]/55 px-2 py-0.5 text-[11px] font-medium text-[#2c2620]">
                      {stLabel}
                    </span>
                  </div>

                  {tx.subtitle && <p className="text-[12.5px] text-[#5e5446]">{tx.subtitle}</p>}

                  <p className="text-[14px] font-semibold text-[#1e1b18]">{tx.label}</p>

                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono-web3 text-[16px] font-semibold text-[#7c5c22]">
                      {tx.amountInk >= 0 ? `+${formatViNumber(tx.amountInk)}` : formatViNumber(tx.amountInk)}{' '}
                      INK
                    </span>
                    <span className="text-[12.5px] text-[#5e5446]">
                      ≈ {formatViNumber(piEquiv)} Pi
                    </span>
                  </div>

                  <p className="text-[12.5px] text-[#2c2620]">Tác động: {impactStr}</p>

                  <div className="flex items-center justify-between pt-1 text-[12px]">
                    <span className="font-mono-web3 text-[#5e5446]">
                      {tx.timestamp} · {tx.txHash}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedTx(tx)}
                      className="font-medium text-[#1e1b18] hover:text-[#8e1711] cursor-pointer"
                    >
                      Xem chi tiết
                    </button>
                  </div>
                </ParchmentScrollBox>
              );
            })}
          </div>
        )}
      </SoftCreamCard>

      {/* MODAL 1: Chi tiết Số dư & Nạp/Rút Pi + Faucet + Kho Vault */}
      {showLockedDetailModal && (
        <ParchmentModalShell
          title="Chi tiết Số dư & Quản lý Ví INK"
          subtitle={`Tổng tài sản: ${formatViNumber(totalAssetsInk)} INK · Pi Testnet: ${piBalance.toFixed(2)} π`}
          onClose={() => setShowLockedDetailModal(false)}
          maxWidthClass="max-w-lg"
        >
          <div className="space-y-4">
            {/* Locked items breakdown */}
            <div className="space-y-2">
              <p className="text-[12px] font-semibold tracking-[0.05em] text-[#7c5c22] uppercase">
                CÁC KHOẢN ĐANG KHÓA ({lockedItems.length})
              </p>
              {lockedItems.length === 0 ? (
                <ParchmentScrollBox className="p-3.5 text-[13px] text-[#4e463c]">
                  Hiện chưa có khoản INK nào bị khóa (ký quỹ 365 ngày, stake hộ đạo hoặc Vault 30
                  ngày).
                </ParchmentScrollBox>
              ) : (
                lockedItems.map((item) => (
                  <ParchmentScrollBox
                    key={item.label}
                    className="flex items-center justify-between p-3"
                  >
                    <div>
                      <p className="font-medium text-[13.5px] text-[#1e1b18]">{item.label}</p>
                      <p className="text-[11.5px] text-[#5e5446]">{item.tag}</p>
                    </div>
                    <span className="font-mono-web3 font-bold text-[#8e1711]">
                      {formatViNumber(item.amount)} INK
                    </span>
                  </ParchmentScrollBox>
                ))
              )}
            </div>

            {/* Active Story Stakes (allows Unstake) */}
            {totalStakedInk > 0 && (
              <div className="space-y-2">
                <p className="text-[12px] font-semibold tracking-[0.05em] text-[#7c5c22] uppercase">
                  ĐANG STAKE HỘ ĐẠO
                </p>
                {Object.entries(userStakes)
                  .filter(([, amt]) => amt > 0)
                  .map(([storyId, amt]) => {
                    const story = stories.find((s) => s.id === storyId);
                    if (!story) return null;
                    return (
                      <ParchmentScrollBox
                        key={storyId}
                        className="flex items-center justify-between gap-2 p-3"
                      >
                        <div>
                          <p className="font-serif-literary text-[14px] font-semibold text-[#1e1b18]">
                            {story.title}
                          </p>
                          <p className="font-mono-web3 text-[12px] text-[#8e1711]">
                            {amt} INK · APY {story.apyPercent}%
                          </p>
                        </div>
                        <SumiBrushButton onClick={() => onUnstake(storyId, amt)}>
                          Rút stake
                        </SumiBrushButton>
                      </ParchmentScrollBox>
                    );
                  })}
              </div>
            )}

            {/* Pi Testnet Quick Actions */}
            <div className="space-y-2 border-t border-[#2a241e]/15 pt-3">
              <p className="text-[12px] font-semibold tracking-[0.05em] text-[#7c5c22] uppercase">
                THAO TÁC VÍ PI TESTNET &amp; KHO VAULT
              </p>

              {!username && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onConnectPi(piInput.trim() || 'ReaderPi');
                    showMsg('Đã kết nối ví Pi Testnet!');
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={piInput}
                    onChange={(e) => setPiInput(e.target.value)}
                    placeholder="Tên tài khoản Pi Testnet..."
                    className="flex-1 rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-1.5 text-[13px]"
                  />
                  <VermilionSealButton type="submit">Kết nối Pi</VermilionSealButton>
                </form>
              )}

              <div className="grid grid-cols-2 gap-2">
                <VermilionSealButton
                  onClick={() => {
                    onClaimFaucet();
                    showMsg('+100 INK Testnet đã cộng vào số dư khả dụng!');
                  }}
                >
                  <Coins className="h-4 w-4" />
                  <span>+100 INK Faucet</span>
                </VermilionSealButton>
                <SumiBrushButton
                  onClick={() => {
                    setShowLockedDetailModal(false);
                    setShowVaultSheet(true);
                  }}
                >
                  <Lock className="h-4 w-4" />
                  <span>Kho Vault 30d</span>
                </SumiBrushButton>
                <SumiBrushButton
                  onClick={() => {
                    setShowLockedDetailModal(false);
                    setShowDepositSheet(true);
                  }}
                >
                  <ArrowDownLeft className="h-4 w-4 text-[#1f6a43]" />
                  <span>Nạp Pi → INK</span>
                </SumiBrushButton>
                <SumiBrushButton
                  onClick={() => {
                    setShowLockedDetailModal(false);
                    setShowWithdrawSheet(true);
                  }}
                >
                  <ArrowUpRight className="h-4 w-4 text-[#8e1711]" />
                  <span>Rút Pi (Escrow)</span>
                </SumiBrushButton>
              </div>
            </div>
          </div>
        </ParchmentModalShell>
      )}

      {/* MODAL 2: Chi tiết từng vai trò Kiếm INK */}
      {roleDetailKey && (
        <ParchmentModalShell
          title={
            {
              author: 'Chi tiết · Trở thành tác giả',
              translator: 'Chi tiết · Trở thành dịch giả',
              moderator: 'Chi tiết · Trở thành người kiểm duyệt',
              reviewer: 'Chi tiết · Trở thành người đánh giá',
              ambassador: 'Chi tiết · Trở thành đại sứ',
            }[roleDetailKey]
          }
          subtitle="Cơ chế thưởng & ký quỹ minh bạch trên InkBay"
          onClose={() => setRoleDetailKey(null)}
          maxWidthClass="max-w-md"
        >
          <div className="space-y-3 text-[13.5px] leading-relaxed text-[#2c2620]">
            {roleDetailKey === 'author' && (
              <ParchmentScrollBox className="p-4">
                Tác giả nhận 90% doanh thu mở khóa chương (khóa 90 ngày chống gian lận), 100% tip
                từ độc giả dùng ngay, và ký quỹ bảo chứng 1.000 INK trong 365 ngày cho mỗi tác phẩm.
              </ParchmentScrollBox>
            )}
            {roleDetailKey === 'translator' && (
              <ParchmentScrollBox className="p-4">
                Dịch giả cần vượt qua kỳ thi Chứng chỉ Dịch giả miễn phí để kích hoạt trạng thái
                ACTIVE. Khi nhận bản dịch cần cọc 200 INK bảo chứng và nhận chia sẻ doanh thu mở
                khóa chương.
              </ParchmentScrollBox>
            )}
            {roleDetailKey === 'moderator' && (
              <ParchmentScrollBox className="p-4">
                Người kiểm duyệt xử lý hồ sơ tố cáo theo hội đồng mù 24 giờ, đúng ngôn ngữ đã đạt
                chứng chỉ. Thi trượt khóa thi lại trong 72 giờ.
              </ParchmentScrollBox>
            )}
            {roleDetailKey === 'reviewer' && (
              <ParchmentScrollBox className="p-4">
                Người đánh giá chấm điểm sát nghĩa cho các bản dịch cùng ngôn ngữ bản địa. Mỗi lượt
                đánh giá cọc 2 INK và cộng Trust Score tối đa 70/70.
              </ParchmentScrollBox>
            )}
            {roleDetailKey === 'ambassador' && (
              <ParchmentScrollBox className="p-4">
                Đại sứ nhận 1% hoa hồng trích từ phí nền tảng trên mỗi lượt mở khóa chương trả phí
                của người dùng nhập mã mời của bạn. Không áp dụng cho tip, cọc hay stake.
              </ParchmentScrollBox>
            )}
          </div>
        </ParchmentModalShell>
      )}

      {/* MODAL 3: Trung tâm giới thiệu (Ambassador Referral) */}
      {showReferralModal && (
        <ParchmentModalShell
          title="Trung tâm giới thiệu · Đại sứ InkBay"
          subtitle="Chia sẻ mã mời và theo dõi hoa hồng 1%"
          onClose={() => setShowReferralModal(false)}
          maxWidthClass="max-w-md"
        >
          <div className="space-y-3.5">
            <ParchmentScrollBox className="space-y-2 p-4">
              <p className="text-[11.5px] font-semibold tracking-[0.06em] text-[#7c5c22] uppercase">
                MÃ MỜI CỦA BẠN
              </p>
              <div className="flex items-center justify-between gap-2 rounded border border-[#2a241e]/25 bg-[#f7efde] px-3.5 py-2.5">
                <span className="font-mono-web3 text-[18px] font-bold text-[#1e1b18]">
                  {referralCode}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(referralCode);
                    setCopiedCode(true);
                    window.setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="inline-flex items-center gap-1 rounded bg-[#a41d17] px-3 py-1.5 text-[12px] font-semibold text-[#faf4e8] cursor-pointer"
                >
                  {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedCode ? 'Đã sao chép' : 'Sao chép mã'}</span>
                </button>
              </div>
              <p className="text-[12.5px] text-[#4e463c]">
                Hoa hồng 1% chỉ tính trên lượt mở khóa chương trả phí của người được mời, trích từ
                phí nền tảng.
              </p>
            </ParchmentScrollBox>
          </div>
        </ParchmentModalShell>
      )}

      {/* MODAL 4: Vault & Waitlist 30d */}
      {showVaultSheet && (
        <ParchmentModalShell
          title="Kho Vault Ký Quỹ INK (22% APY)"
          subtitle="Khóa INK vào Vault · Rút qua Waitlist 30 ngày"
          onClose={() => setShowVaultSheet(false)}
          maxWidthClass="max-w-md"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 rounded border border-[#2a241e]/20 bg-[#f7efde] p-3 text-center">
              <div>
                <p className="text-[11px] text-[#5e5446]">Đang khóa</p>
                <p className="font-mono-web3 font-bold text-[#1e1b18]">{vaultLockedInk} INK</p>
              </div>
              <div>
                <p className="text-[11px] text-[#5e5446]">Waitlist</p>
                <p className="font-mono-web3 font-bold text-[#9a7736]">{waitlistUnlockInk} INK</p>
              </div>
              <div>
                <p className="text-[11px] text-[#5e5446]">Còn lại</p>
                <p className="font-mono-web3 inline-flex items-center gap-1 font-bold text-[#8e1711]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{waitlistUnlockInk > 0 ? `${waitlistDaysRemaining}d` : '0d'}</span>
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const amt = Number(vaultLockInput);
                if (!Number.isFinite(amt) || amt <= 0) return;
                const ok = onLockVault(amt);
                if (!ok) {
                  showMsg('Số dư INK khả dụng không đủ để khóa vào Vault.');
                  return;
                }
                setShowVaultSheet(false);
                showMsg(`Đã khóa ${amt} INK vào Kho Vault!`);
              }}
              className="space-y-3"
            >
              <input
                type="number"
                min="10"
                value={vaultLockInput}
                onChange={(e) => setVaultLockInput(e.target.value)}
                aria-label="Số INK khóa vào Vault"
                className="font-mono-web3 w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14px]"
              />
              <div className="flex flex-wrap justify-end gap-2">
                {vaultLockedInk > 0 && (
                  <SumiBrushButton
                    onClick={() => {
                      onRequestVaultUnlock();
                      setShowVaultSheet(false);
                      showMsg('Đã kích hoạt yêu cầu rút khỏi Vault (Waitlist 30 ngày).');
                    }}
                  >
                    <Unlock className="h-4 w-4" />
                    <span>Mở khóa (30d)</span>
                  </SumiBrushButton>
                )}
                <VermilionSealButton type="submit">
                  <Lock className="h-4 w-4" />
                  <span>Khóa vào Vault</span>
                </VermilionSealButton>
              </div>
            </form>
          </div>
        </ParchmentModalShell>
      )}

      {/* PiDepositSheet */}
      {showDepositSheet && (
        <ParchmentModalShell
          title="Nạp Pi Testnet (Pi Deposit)"
          subtitle="Tỷ giá quy đổi: 1 Pi = 100 INK"
          onClose={() => setShowDepositSheet(false)}
          maxWidthClass="max-w-md"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const amt = Number(depositPiAmt);
              if (!Number.isFinite(amt) || amt <= 0) return;
              const ok = onDepositPi(amt);
              if (!ok) {
                showMsg('Số dư Pi Testnet không đủ.');
                return;
              }
              setShowDepositSheet(false);
              showMsg(`Đã nạp ${amt} π và nhận INK vào ví!`);
            }}
            className="space-y-4"
          >
            <SoftCreamCard className="p-3.5 text-[13px]">
              <p>
                Số dư Pi hiện tại:{' '}
                <strong className="font-mono-web3 text-[#9a7736]">{piBalance.toFixed(2)} π</strong>
              </p>
            </SoftCreamCard>
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Số lượng Pi nạp vào InkBay
              </label>
              <input
                type="number"
                min="1"
                step="0.5"
                value={depositPiAmt}
                onChange={(e) => setDepositPiAmt(e.target.value)}
                className="font-mono-web3 w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14.5px] text-[#1e1b18]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <SumiBrushButton onClick={() => setShowDepositSheet(false)}>Hủy</SumiBrushButton>
              <VermilionSealButton type="submit">Xác nhận nạp Pi</VermilionSealButton>
            </div>
          </form>
        </ParchmentModalShell>
      )}

      {/* WithdrawPiSheet */}
      {showWithdrawSheet && (
        <ParchmentModalShell
          title="Rút Pi về Ví Pi Network (Escrow)"
          subtitle="Kiểm tra Escrow & Phí mạng Pi Testnet"
          onClose={() => setShowWithdrawSheet(false)}
          maxWidthClass="max-w-md"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const amt = Number(withdrawPiAmt);
              if (!Number.isFinite(amt) || amt <= 0 || !withdrawAddr.trim()) return;
              const ok = onWithdrawPi(amt, withdrawAddr.trim());
              if (!ok) {
                showMsg('Số dư Pi không đủ để thực hiện lệnh rút.');
                return;
              }
              setShowWithdrawSheet(false);
              showMsg(`Đã gửi lệnh rút ${amt} π qua cổng Escrow.`);
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Địa chỉ ví Pi nhận
              </label>
              <input
                type="text"
                value={withdrawAddr}
                onChange={(e) => setWithdrawAddr(e.target.value)}
                className="font-mono-web3 w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13px] text-[#1e1b18]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Số Pi muốn rút (Khả dụng: {piBalance.toFixed(2)} π)
              </label>
              <input
                type="number"
                min="1"
                step="0.5"
                value={withdrawPiAmt}
                onChange={(e) => setWithdrawPiAmt(e.target.value)}
                className="font-mono-web3 w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14.5px] text-[#1e1b18]"
              />
            </div>
            <SoftCreamCard className="flex items-start gap-2.5 p-3 text-[12.5px] text-[#4e463c]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1b704a]" />
              <span>Lệnh rút được bảo vệ bởi EscrowStatusEngine trên Pi Testnet.</span>
            </SoftCreamCard>
            <div className="flex justify-end gap-2">
              <SumiBrushButton onClick={() => setShowWithdrawSheet(false)}>Hủy</SumiBrushButton>
              <VermilionSealButton type="submit">Tạo lệnh rút Pi</VermilionSealButton>
            </div>
          </form>
        </ParchmentModalShell>
      )}

      {/* InkLedgerDetail Modal */}
      {selectedTx && (
        <ParchmentModalShell
          title="Chi tiết Giao dịch On-chain"
          subtitle={selectedTx.txHash}
          onClose={() => setSelectedTx(null)}
          maxWidthClass="max-w-md"
          headerRight={<SealStampBadge text={selectedTx.status || 'Hoàn tất'} />}
        >
          <ParchmentScrollBox className="space-y-3 p-4 text-[13.5px]">
            <div>
              <p className="text-[11.5px] text-[#5e5446]">Nội dung</p>
              <p className="font-serif-literary font-bold text-[#1e1b18]">{selectedTx.label}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-[#2a241e]/15 pt-3">
              <div>
                <p className="text-[11.5px] text-[#5e5446]">Biến động INK</p>
                <p className="font-mono-web3 font-bold text-[#8e1711]">
                  {selectedTx.amountInk >= 0 ? `+${selectedTx.amountInk}` : selectedTx.amountInk} INK
                </p>
              </div>
              <div>
                <p className="text-[11.5px] text-[#5e5446]">Thời gian</p>
                <p className="font-mono-web3 text-[#1e1b18]">{selectedTx.timestamp}</p>
              </div>
            </div>
            {selectedTx.note && (
              <div className="border-t border-[#2a241e]/15 pt-3">
                <p className="text-[11.5px] text-[#5e5446]">Ghi chú sổ cái</p>
                <p className="text-[#2c2620]">{selectedTx.note}</p>
              </div>
            )}
          </ParchmentScrollBox>
        </ParchmentModalShell>
      )}
    </div>
  );
};
