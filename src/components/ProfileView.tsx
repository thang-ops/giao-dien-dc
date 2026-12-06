import React, { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import {
  AppSettings,
  CertRecord,
  CertTrack,
  TabKey,
  TranslationJob,
  TranslationLanguage,
  ViolationReport,
} from '../types';
import { UI_LANGUAGE_OPTIONS, WHITEPAPER_SECTIONS, WORLD_LANGUAGES } from '../data/ecosystemData';
import {
  DarkInkCard,
  GoldenBrushButton,
  InkBrushButton,
  ParchmentModalShell,
  ParchmentScrollBox,
  ScreenHeader,
  SealStampBadge,
  SoftCreamCard,
  SumiBrushButton,
  VermilionSealButton,
} from './ParchmentUI';
import {
  AssessmentAndCertsView,
  ReportCenterView,
  SimulationLabView,
  TranslatorPortalView,
} from './EcosystemHubViews';

export type ProfileSubScreen =
  | 'main'
  | 'translator'
  | 'assessment'
  | 'reports'
  | 'simulation'
  | 'whitepaper'
  | 'settings';

interface ProfileViewProps {
  username: string | null;
  authorBio: string;
  inkBalance: number;
  piBalance: number;
  followedAuthorsCount: number;
  readingCount: number;
  streakDays: number;
  certs: CertRecord[];
  translationJobs: TranslationJob[];
  reports: ViolationReport[];
  settings: AppSettings;
  onConnectPi: (name: string) => void;
  onDisconnectPi: () => void;
  onUpdateProfile: (name: string, bio: string) => void;
  onGoToTab: (tab: TabKey) => void;
  onClaimTranslationJob: (jobId: string) => void;
  onSubmitTranslationJob: (jobId: string, translatedText: string, aiAssisted: boolean) => void;
  onCompleteExam: (track: CertTrack, score: number, passed: boolean, language?: string) => void;
  onCreateReport: (
    storyTitle: string,
    targetType: ViolationReport['targetType'],
    category: ViolationReport['category'],
    reason: string
  ) => void;
  onVoteReport: (reportId: string, approvePenalty: boolean) => void;
  onRedeemInvite: (code: string) => boolean;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetLocalData: () => void;
  initialSubScreen?: ProfileSubScreen;
  onConsumeSubScreenHint?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  username,
  authorBio,
  piBalance,
  followedAuthorsCount,
  readingCount,
  streakDays,
  certs,
  translationJobs,
  reports,
  settings,
  onConnectPi,
  onDisconnectPi,
  onUpdateProfile,
  onClaimTranslationJob,
  onSubmitTranslationJob,
  onCompleteExam,
  onCreateReport,
  onVoteReport,
  onRedeemInvite,
  onUpdateSettings,
  onResetLocalData,
  initialSubScreen,
  onConsumeSubScreenHint,
}) => {
  const [subScreen, setSubScreen] = useState<ProfileSubScreen>(initialSubScreen || 'main');

  useEffect(() => {
    if (initialSubScreen && initialSubScreen !== 'main') {
      setSubScreen(initialSubScreen);
      onConsumeSubScreenHint?.();
    }
  }, [initialSubScreen, onConsumeSubScreenHint]);
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [inviteFeedback, setInviteFeedback] = useState<string | null>(null);

  // Modals matching screenshots
  const [showPiLoginModal, setShowPiLoginModal] = useState(false);
  const [piNameInput, setPiNameInput] = useState(username || '');
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [editNameInput, setEditNameInput] = useState(username || 'DocGiaInkBay');
  const [editBioInput, setEditBioInput] = useState(authorBio);
  const [showUiLangSheet, setShowUiLangSheet] = useState(false);
  const [showWorldLangSheet, setShowWorldLangSheet] = useState(false);

  const certifiedCount = certs.filter((c) => c.certified).length;
  const modCert = certs.find((c) => c.track === 'moderator');

  const currentUiLangMeta =
    UI_LANGUAGE_OPTIONS.find((o) => o.value === settings.uiLanguage) || UI_LANGUAGE_OPTIONS[0];

  const uiLangCodeMap: Record<AppSettings['uiLanguage'], { code: string; sub: string }> = {
    'Tiếng Việt': { code: 'VI', sub: 'Vietnamese · VI' },
    English: { code: 'EN', sub: 'English · EN' },
    中文: { code: 'ZH', sub: 'Chinese · ZH' },
    日本語: { code: 'JA', sub: 'Japanese · JA' },
    한국어: { code: 'KO', sub: 'Korean · KO' },
  };

  const langInfo = uiLangCodeMap[settings.uiLanguage];

  if (subScreen === 'translator') {
    return (
      <TranslatorPortalView
        jobs={translationJobs}
        onClaimJob={onClaimTranslationJob}
        onSubmitJob={onSubmitTranslationJob}
        onBack={() => setSubScreen('main')}
      />
    );
  }

  if (subScreen === 'assessment') {
    return (
      <AssessmentAndCertsView
        certs={certs}
        onCompleteExam={onCompleteExam}
        onBack={() => setSubScreen('main')}
      />
    );
  }

  if (subScreen === 'reports') {
    return (
      <ReportCenterView
        reports={reports}
        isModCertified={Boolean(modCert?.certified)}
        onCreateReport={onCreateReport}
        onVoteReport={onVoteReport}
        onBack={() => setSubScreen('main')}
      />
    );
  }

  if (subScreen === 'simulation') {
    return <SimulationLabView onBack={() => setSubScreen('main')} />;
  }

  /* Whitepaper Sub-screen */
  if (subScreen === 'whitepaper') {
    return (
      <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-2 pb-28 sm:px-8">
        <ScreenHeader
          title="Sách trắng INKBAY"
          subtitle="Kinh tế INK, cọc 90 ngày, kiểm duyệt, stake và 3 lớp ngôn ngữ. Bản tiếng Anh là bản gốc."
          onBack={() => setSubScreen('main')}
          backLabel="Quay lại Hồ sơ"
        />

        <div className="space-y-3.5">
          {WHITEPAPER_SECTIONS.map((sec) => (
            <ParchmentScrollBox key={sec.id} className="space-y-2 p-4 sm:p-5">
              <h2 className="font-serif-literary text-[17px] font-bold text-[#8e1711]">
                {sec.title}
              </h2>
              <p className="font-serif-literary text-[14.5px] leading-relaxed text-[#2c2620]">
                {sec.body}
              </p>
            </ParchmentScrollBox>
          ))}
        </div>
      </div>
    );
  }

  /* Settings Sub-screen (Trình đọc NOVEL/COMIC · Ngôn ngữ · Reset) */
  if (subScreen === 'settings') {
    return (
      <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-2 pb-28 sm:px-8">
        <ScreenHeader
          title="Cài đặt trình đọc & Hệ thống"
          subtitle="Ngôn ngữ ứng dụng · trình đọc NOVEL/COMIC · thông báo"
          onBack={() => setSubScreen('main')}
          backLabel="Quay lại Hồ sơ"
        />

        <ParchmentScrollBox className="divide-y divide-[#2a241e]/15 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5">
            <div>
              <p className="font-serif-literary text-[15.5px] font-semibold text-[#1e1b18]">
                Ngôn ngữ đọc ưu tiên (World Languages)
              </p>
              <p className="text-[12.5px] text-[#5e5446]">
                {settings.preferredReadingLanguages.join(' · ')}
              </p>
            </div>
            <SumiBrushButton onClick={() => setShowWorldLangSheet(true)}>Chọn ngôn ngữ</SumiBrushButton>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            <div>
              <p className="font-serif-literary text-[15.5px] font-semibold text-[#1e1b18]">
                Cảnh báo bản dịch AI chưa nghiệm thu
              </p>
              <p className="text-[12.5px] text-[#5e5446]">
                Hiển thị cảnh báo khi đọc chương sử dụng bản dịch máy hỗ trợ.
              </p>
            </div>
            <InkBrushButton
              active={settings.showAiTranslationWarning}
              onClick={() =>
                onUpdateSettings({ showAiTranslationWarning: !settings.showAiTranslationWarning })
              }
            >
              {settings.showAiTranslationWarning ? 'Đang bật' : 'Đang tắt'}
            </InkBrushButton>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5">
            <div>
              <p className="font-serif-literary text-[15.5px] font-semibold text-[#1e1b18]">
                Chế độ trình đọc COMIC mặc định
              </p>
              <p className="text-[12.5px] text-[#5e5446]">
                {settings.comicMode === 'vertical' ? 'Cuộn dọc liên tục' : 'Từng khung tranh'}
              </p>
            </div>
            <div className="flex gap-2">
              <InkBrushButton
                active={settings.comicMode === 'vertical'}
                onClick={() => onUpdateSettings({ comicMode: 'vertical' })}
              >
                Cuộn dọc
              </InkBrushButton>
              <InkBrushButton
                active={settings.comicMode === 'paged'}
                onClick={() => onUpdateSettings({ comicMode: 'paged' })}
              >
                Từng khung
              </InkBrushButton>
            </div>
          </div>
        </ParchmentScrollBox>

        <SoftCreamCard className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <p className="font-serif-literary text-[15px] font-semibold text-[#8e1711]">
              Đặt lại dữ liệu thử nghiệm
            </p>
            <p className="text-[12.5px] text-[#4e463c]">
              Khôi phục kho truyện, số dư và cài đặt về trạng thái mặc định ban đầu.
            </p>
          </div>
          <SumiBrushButton onClick={onResetLocalData}>Khôi phục mặc định</SumiBrushButton>
        </SoftCreamCard>

        {showWorldLangSheet && (
          <ParchmentModalShell
            title="Ngôn ngữ Đọc Thế Giới"
            subtitle="WorldLanguagePickerSheet"
            onClose={() => setShowWorldLangSheet(false)}
            maxWidthClass="max-w-md"
          >
            <div className="space-y-2">
              {WORLD_LANGUAGES.map((lang) => {
                const selected = settings.preferredReadingLanguages.includes(
                  lang.name as TranslationLanguage
                );
                return (
                  <ParchmentScrollBox
                    key={lang.code}
                    onClick={() => {
                      const next = selected
                        ? settings.preferredReadingLanguages.filter((l) => l !== lang.name)
                        : [...settings.preferredReadingLanguages, lang.name as TranslationLanguage];
                      if (next.length > 0) {
                        onUpdateSettings({ preferredReadingLanguages: next });
                      }
                    }}
                    className="flex items-center justify-between p-3"
                  >
                    <div>
                      <p className="font-serif-literary text-[14.5px] font-semibold text-[#1e1b18]">
                        {lang.name}
                      </p>
                      <p className="text-[11.5px] text-[#5e5446]">{lang.native}</p>
                    </div>
                    {selected && <SealStampBadge text="Đã chọn" />}
                  </ParchmentScrollBox>
                );
              })}
            </div>
          </ParchmentModalShell>
        )}
      </div>
    );
  }

  /* =========================
     MAIN MProfileView (Matches Screenshots 3 & 4)
     ========================= */
  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-2 pb-28 sm:px-8">
      {/* 1. Top Dark Charcoal Hero Card (Matches Screenshot 3) */}
      <DarkInkCard className="space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#4a506d] font-serif-literary text-[20px] font-semibold text-[#f5ebd6]">
            {username ? username.charAt(0).toUpperCase() : ''}
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            {username ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-serif-literary text-[17px] font-semibold text-[#f5ebd6]">
                  @{username}
                </span>
                <span className="text-[12px] text-[#cbb692]">· {piBalance.toFixed(1)} π</span>
                <button
                  type="button"
                  onClick={onDisconnectPi}
                  className="inline-flex items-center gap-1 rounded border border-[#8e8475] px-2.5 py-1 text-[12px] text-[#f5ebd6] hover:bg-white/10 cursor-pointer"
                >
                  <LogOut className="h-3 w-3" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPiNameInput('');
                  setShowPiLoginModal(true);
                }}
                className="inline-flex min-h-[38px] items-center rounded border border-[#8e8475] px-4 py-1.5 text-[14px] font-medium text-[#f5ebd6] transition-colors hover:bg-white/10 cursor-pointer"
              >
                Đăng nhập bằng Pi
              </button>
            )}
            <p className="text-[13px] text-[#c7bca9]">{authorBio}</p>
          </div>
        </div>

        {/* 3-Column Metrics Strip */}
        <div className="grid grid-cols-3 divide-x divide-white/15 rounded-lg border border-white/10 bg-[#231f19]/60 py-2.5 text-center">
          <div className="px-1">
            <p className="font-mono-web3 text-[16px] font-semibold text-[#f5ebd6]">
              {followedAuthorsCount}
            </p>
            <p className="mt-0.5 text-[10px] tracking-[0.04em] text-[#b4a895]">
              TÁC GIẢ ĐANG THEO DÕI
            </p>
          </div>
          <div className="px-1">
            <p className="font-mono-web3 text-[16px] font-semibold text-[#f5ebd6]">
              {readingCount}
            </p>
            <p className="mt-0.5 text-[10px] tracking-[0.04em] text-[#b4a895]">ĐANG ĐỌC</p>
          </div>
          <div className="px-1">
            <p className="font-mono-web3 text-[16px] font-semibold text-[#f5ebd6]">
              {streakDays}
            </p>
            <p className="mt-0.5 text-[10px] tracking-[0.04em] text-[#b4a895]">CHUỖI ĐỌC</p>
          </div>
        </div>

        {/* Full-width Outline Edit Profile Button */}
        <button
          type="button"
          onClick={() => {
            setEditNameInput(username || '');
            setEditBioInput(authorBio);
            setShowEditProfileModal(true);
          }}
          className="flex min-h-[40px] w-full items-center justify-center rounded border border-[#8e8475]/80 px-4 py-2 text-[13.5px] font-medium text-[#f5ebd6] transition-colors hover:bg-white/10 cursor-pointer"
        >
          Chỉnh sửa hồ sơ
        </button>
      </DarkInkCard>

      {/* 2. Mã mời Card (Matches Screenshot 3) */}
      <ParchmentScrollBox className="space-y-3 p-4 sm:p-5">
        <div className="border-b border-[#2a241e]/15 pb-2">
          <h2 className="font-serif-literary text-[16px] font-medium text-[#1e1b18]">Mã mời</h2>
        </div>

        <p className="text-[13px] leading-relaxed text-[#2c2620]">
          Nhập mã mời của người đã giới thiệu bạn. Mỗi tài khoản chỉ liên kết một mã duy nhất và
          không thể tự mời chính mình.
        </p>

        {inviteFeedback && (
          <p className="text-[12.5px] font-semibold text-[#8e1711]">{inviteFeedback}</p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!inviteCodeInput.trim()) return;
            const ok = onRedeemInvite(inviteCodeInput.trim());
            if (ok) {
              setInviteFeedback('Đã áp dụng mã mời thành công! (+25 INK thưởng khởi đầu).');
              setInviteCodeInput('');
            } else {
              setInviteFeedback('Mã mời không hợp lệ hoặc tài khoản đã liên kết mã trước đó.');
            }
          }}
          className="space-y-2.5"
        >
          <input
            type="text"
            value={inviteCodeInput}
            onChange={(e) => setInviteCodeInput(e.target.value)}
            placeholder="Ví dụ: Kx7Qm2"
            aria-label="Mã mời"
            className="w-full rounded-full border border-[#cbb793] bg-[#f7f0e2] px-4 py-2.5 text-[14px] text-[#1e1b18] placeholder-[#6d6253] focus:outline-none focus:ring-2 focus:ring-[#a41d17]"
          />
          <VermilionSealButton type="submit" className="w-full">
            Áp dụng
          </VermilionSealButton>
        </form>

        <p className="text-[11.5px] leading-relaxed text-[#5e5446]">
          Hoa hồng 1% chỉ tính trên lượt mở khóa chương trả phí của người được mời, trích từ phí
          nền tảng. Không áp dụng cho tip, cọc hay stake.
        </p>
      </ParchmentScrollBox>

      {/* 3. Chứng chỉ của tôi (Matches Screenshot 4) */}
      <section className="space-y-2">
        <h2 className="font-serif-literary text-[20px] font-medium text-[#1c1916]">
          Chứng chỉ của tôi
        </h2>
        <DarkInkCard className="space-y-3">
          <div>
            <p className="text-[11px] font-medium tracking-[0.07em] text-[#cbb692]">
              CHỨNG CHỈ HIỆU LỰC
            </p>
            <p className="font-mono-web3 mt-1.5 text-[28px] font-semibold text-[#f5ebd6]">
              {certifiedCount}
            </p>
            <p className="mt-0.5 text-[13px] text-[#b4a895]">
              {certifiedCount === 0
                ? 'Chưa có chứng chỉ nào hiệu lực'
                : `Đã cấp ${certifiedCount}/${certs.length} ấn chứng chỉ InkBay`}
            </p>
          </div>
          <GoldenBrushButton onClick={() => setSubScreen('assessment')}>
            Xem chi tiết
          </GoldenBrushButton>
        </DarkInkCard>
      </section>

      {/* 4. Giới thiệu về nền tảng (Matches Screenshot 4) */}
      <section className="space-y-2">
        <div>
          <h2 className="font-serif-literary text-[20px] font-medium text-[#1c1916]">
            Giới thiệu về nền tảng
          </h2>
          <p className="text-[13px] text-[#5e5446]">
            Sách trắng đầy đủ về kinh tế, cọc, kiểm duyệt và stake
          </p>
        </div>

        <ParchmentScrollBox className="space-y-3 p-4">
          <p className="text-[13.5px] leading-relaxed text-[#2c2620]">
            Kinh tế INK, cọc 90 ngày, kiểm duyệt, stake và 3 lớp ngôn ngữ. Bản tiếng Anh là bản
            gốc.
          </p>
          <VermilionSealButton onClick={() => setSubScreen('whitepaper')} className="w-full">
            Sách trắng INKBAY
          </VermilionSealButton>
        </ParchmentScrollBox>
      </section>

      {/* 5. Cài đặt (Matches Screenshot 4) */}
      <section className="space-y-2.5">
        <div>
          <h2 className="font-serif-literary text-[20px] font-medium text-[#1c1916]">Cài đặt</h2>
          <p className="text-[13px] text-[#5e5446]">
            Ngôn ngữ ứng dụng · trình đọc NOVEL/COMIC · thông báo
          </p>
        </div>

        <ParchmentScrollBox className="space-y-3 p-4">
          <div>
            <h3 className="font-serif-literary text-[15.5px] font-medium text-[#1e1b18]">
              Ngôn ngữ ứng dụng
            </h3>
            <p className="mt-0.5 text-[12.5px] text-[#4e463c]">
              Đổi ngôn ngữ giao diện ngay lập tức. Ngôn ngữ bản địa và ngôn ngữ truyện không thay
              đổi.
            </p>
          </div>

          <ParchmentScrollBox className="flex items-center justify-between gap-3 p-3">
            <div className="flex items-center gap-3">
              <span className="font-mono-web3 flex h-8 w-8 items-center justify-center rounded border border-[#8e8475] bg-[#f7efde] text-[11px] font-bold text-[#1e1b18]">
                {langInfo.code}
              </span>
              <div>
                <p className="font-serif-literary text-[14.5px] font-semibold text-[#1e1b18]">
                  {currentUiLangMeta.label}
                </p>
                <p className="text-[11.5px] text-[#5e5446]">{langInfo.sub}</p>
              </div>
            </div>
            <span className="rounded bg-[#dff0e5] px-2.5 py-1 text-[11.5px] font-semibold text-[#1f6a43]">
              Bản dịch đầy đủ
            </span>
          </ParchmentScrollBox>

          <VermilionSealButton onClick={() => setShowUiLangSheet(true)} className="w-full">
            Chọn ngôn ngữ
          </VermilionSealButton>
        </ParchmentScrollBox>

        {/* Card: Cài đặt đọc truyện (Matches Screenshot) */}
        <ParchmentScrollBox className="space-y-4 p-4 sm:p-5">
          <h3 className="font-serif-literary text-[16px] font-medium text-[#1e1b18]">
            Cài đặt đọc truyện
          </h3>

          {/* TRUYỆN CHỮ · NOVEL */}
          <div className="space-y-3">
            <p className="text-[11px] font-semibold tracking-[0.07em] text-[#7c5c22] uppercase">
              TRUYỆN CHỮ · NOVEL
            </p>

            <div className="space-y-1.5">
              <p className="text-[12.5px] font-medium text-[#5e5446]">Nền đọc mặc định</p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: 'light', label: 'Sáng' },
                    { key: 'sepia', label: 'Sepia' },
                    { key: 'dark', label: 'Tối' },
                  ] as const
                ).map((item, idx) => (
                  <InkBrushButton
                    key={item.key}
                    variant="lang"
                    shapeSeed={idx}
                    active={settings.novelTheme === item.key}
                    onClick={() => onUpdateSettings({ novelTheme: item.key })}
                  >
                    {item.label}
                  </InkBrushButton>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[13.5px] font-medium text-[#1e1b18]">Cỡ chữ</span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  aria-label="Giảm cỡ chữ"
                  onClick={() =>
                    onUpdateSettings({ novelFontSize: Math.max(14, settings.novelFontSize - 1) })
                  }
                  className="px-1.5 py-0.5 text-[14px] font-medium text-[#1e1b18] transition-opacity hover:opacity-70 cursor-pointer"
                >
                  A−
                </button>
                <span className="font-mono-web3 min-w-[44px] text-center text-[13px] text-[#5e5446]">
                  {settings.novelFontSize} px
                </span>
                <button
                  type="button"
                  aria-label="Tăng cỡ chữ"
                  onClick={() =>
                    onUpdateSettings({ novelFontSize: Math.min(26, settings.novelFontSize + 1) })
                  }
                  className="px-1.5 py-0.5 text-[14px] font-medium text-[#1e1b18] transition-opacity hover:opacity-70 cursor-pointer"
                >
                  A+
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[12.5px] font-medium text-[#5e5446]">Giãn dòng</p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: 'normal', label: 'Thường' },
                    { key: 'wide', label: 'Rộng' },
                    { key: 'extra_wide', label: 'Rất rộng' },
                  ] as const
                ).map((item, idx) => (
                  <InkBrushButton
                    key={item.key}
                    variant="lang"
                    shapeSeed={idx + 1}
                    active={settings.novelLineHeight === item.key}
                    onClick={() => onUpdateSettings({ novelLineHeight: item.key })}
                  >
                    {item.label}
                  </InkBrushButton>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-[#8b7348]/35" />

          {/* TRUYỆN TRANH · COMIC */}
          <div className="space-y-3">
            <p className="text-[11px] font-semibold tracking-[0.07em] text-[#7c5c22] uppercase">
              TRUYỆN TRANH · COMIC
            </p>

            <div className="space-y-1.5">
              <p className="text-[12.5px] font-medium text-[#5e5446]">Chế độ đọc</p>
              <div className="flex flex-wrap gap-2">
                <InkBrushButton
                  variant="lang"
                  shapeSeed={0}
                  active={settings.comicMode === 'vertical'}
                  onClick={() => onUpdateSettings({ comicMode: 'vertical' })}
                >
                  Cuộn dọc
                </InkBrushButton>
                <InkBrushButton
                  variant="lang"
                  shapeSeed={1}
                  active={settings.comicMode === 'paged'}
                  onClick={() => onUpdateSettings({ comicMode: 'paged' })}
                >
                  Lật trang
                </InkBrushButton>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-[13.5px] font-semibold text-[#1e1b18]">
                Ghi chú chống sao chép &amp; watermark
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.comicAntiCopyWatermark}
                aria-label="Ghi chú chống sao chép và watermark"
                onClick={() =>
                  onUpdateSettings({
                    comicAntiCopyWatermark: !settings.comicAntiCopyWatermark,
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors cursor-pointer ${
                  settings.comicAntiCopyWatermark
                    ? 'border-[#c8b695] bg-[#f5eee1]'
                    : 'border-[#a18c67] bg-[#d4c09b]'
                }`}
              >
                <span
                  className={`h-4.5 w-4.5 rounded-full transition-transform ${
                    settings.comicAntiCopyWatermark
                      ? 'translate-x-5 bg-[#1f1c18]'
                      : 'translate-x-0 bg-[#4e463c]'
                  }`}
                />
              </button>
            </div>
          </div>
        </ParchmentScrollBox>

        {/* Card: Thông báo (Matches Screenshot) */}
        <ParchmentScrollBox className="space-y-3 p-4 sm:p-5">
          <h3 className="font-serif-literary text-[16px] font-medium text-[#1e1b18]">Thông báo</h3>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13.5px] font-semibold text-[#1e1b18]">Bật thông báo</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.notificationsEnabled}
              aria-label="Bật thông báo"
              onClick={() =>
                onUpdateSettings({ notificationsEnabled: !settings.notificationsEnabled })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors cursor-pointer ${
                settings.notificationsEnabled
                  ? 'border-[#c8b695] bg-[#f5eee1]'
                  : 'border-[#a18c67] bg-[#d4c09b]'
              }`}
            >
              <span
                className={`h-4.5 w-4.5 rounded-full transition-transform ${
                  settings.notificationsEnabled
                    ? 'translate-x-5 bg-[#1f1c18]'
                    : 'translate-x-0 bg-[#4e463c]'
                }`}
              />
            </button>
          </div>
        </ParchmentScrollBox>
      </section>

      {/* Modal: Đăng nhập bằng Pi */}
      {showPiLoginModal && (
        <ParchmentModalShell
          title="Đăng nhập bằng Pi"
          subtitle="Kết nối ví Pi Testnet để đồng bộ hồ sơ InkBay"
          onClose={() => setShowPiLoginModal(false)}
          maxWidthClass="max-w-md"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onConnectPi(piNameInput.trim() || 'PioneerInkBay');
              setShowPiLoginModal(false);
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Tên tài khoản Pi Network
              </label>
              <input
                type="text"
                value={piNameInput}
                onChange={(e) => setPiNameInput(e.target.value)}
                placeholder="Ví dụ: MinhNguyenPi"
                className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14px]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <SumiBrushButton onClick={() => setShowPiLoginModal(false)}>Hủy</SumiBrushButton>
              <VermilionSealButton type="submit">Xác nhận kết nối Pi</VermilionSealButton>
            </div>
          </form>
        </ParchmentModalShell>
      )}

      {/* Modal: Chỉnh sửa hồ sơ */}
      {showEditProfileModal && (
        <ParchmentModalShell
          title="Chỉnh sửa hồ sơ"
          subtitle="Cập nhật tên hiển thị và giới thiệu tác giả"
          onClose={() => setShowEditProfileModal(false)}
          maxWidthClass="max-w-md"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateProfile(
                editNameInput.trim() || username || 'DocGiaInkBay',
                editBioInput.trim() || 'Tác giả trên InkBay.'
              );
              setShowEditProfileModal(false);
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Tên hiển thị
              </label>
              <input
                type="text"
                value={editNameInput}
                onChange={(e) => setEditNameInput(e.target.value)}
                placeholder="Tên tài khoản Pi..."
                className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[14px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Giới thiệu ngắn
              </label>
              <textarea
                rows={3}
                value={editBioInput}
                onChange={(e) => setEditBioInput(e.target.value)}
                className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <SumiBrushButton onClick={() => setShowEditProfileModal(false)}>Hủy</SumiBrushButton>
              <VermilionSealButton type="submit">Lưu hồ sơ</VermilionSealButton>
            </div>
          </form>
        </ParchmentModalShell>
      )}

      {/* Modal: UiLanguageSheet */}
      {showUiLangSheet && (
        <ParchmentModalShell
          title="Chọn ngôn ngữ ứng dụng"
          subtitle="Đổi ngôn ngữ giao diện ngay lập tức"
          onClose={() => setShowUiLangSheet(false)}
          maxWidthClass="max-w-md"
        >
          <div className="space-y-2">
            {UI_LANGUAGE_OPTIONS.map((opt) => (
              <ParchmentScrollBox
                key={opt.value}
                onClick={() => {
                  onUpdateSettings({ uiLanguage: opt.value });
                  setShowUiLangSheet(false);
                }}
                className="flex items-center justify-between p-3.5"
              >
                <div>
                  <p className="font-serif-literary text-[15px] font-bold text-[#1e1b18]">
                    {opt.label}
                  </p>
                  <p className="text-[12px] text-[#5e5446]">{opt.glossaryNote}</p>
                </div>
                {settings.uiLanguage === opt.value && <SealStampBadge text="Đang chọn" />}
              </ParchmentScrollBox>
            ))}
          </div>
        </ParchmentModalShell>
      )}
    </div>
  );
};
