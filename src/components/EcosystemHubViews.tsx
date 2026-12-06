import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  FlaskConical,
  Gavel,
  Globe2,
  Scale,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  CertRecord,
  CertTrack,
  TranslationJob,
  ViolationReport,
} from '../types';
import { EXAM_QUESTIONS, WORLD_LANGUAGES } from '../data/ecosystemData';
import {
  InkBrushButton,
  InkSegmentedTabs,
  ParchmentModalShell,
  ParchmentScrollBox,
  ScreenHeader,
  SealStampBadge,
  SumiBrushButton,
  VermilionSealButton,
} from './ParchmentUI';

/* =========================================================
   1. MTranslatorView (Cổng Dịch giả, Marketplace, Case UI, Stats)
   ========================================================= */
export const TranslatorPortalView: React.FC<{
  jobs: TranslationJob[];
  onClaimJob: (jobId: string) => void;
  onSubmitJob: (jobId: string, translatedText: string, aiAssisted: boolean) => void;
  onBack: () => void;
}> = ({ jobs, onClaimJob, onSubmitJob, onBack }) => {
  const [tab, setTab] = useState<'marketplace' | 'workspace' | 'stats'>('marketplace');
  const [langFilter, setLangFilter] = useState<string>('all');
  const [activeJob, setActiveJob] = useState<TranslationJob | null>(null);
  const [draftText, setDraftText] = useState('');
  const [aiAssisted, setAiAssisted] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const openJobs = jobs.filter(
    (j) =>
      j.status === 'Mở nhận' &&
      (langFilter === 'all' || j.targetLang === langFilter)
  );
  const myJobs = jobs.filter((j) => j.status === 'Đang dịch' || j.status === 'Chờ duyệt' || j.status === 'Đã nghiệm thu');
  const completedCount = jobs.filter((j) => j.status === 'Đã nghiệm thu').length;
  const earnedInk = jobs
    .filter((j) => j.status === 'Đã nghiệm thu')
    .reduce((acc, j) => acc + j.bountyInk, 0);

  const showMsg = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 3200);
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-3 pb-28 sm:px-8">
      <ScreenHeader
        title="Cổng Dịch Giả InkBay (Translator Portal)"
        subtitle="Nhận gói dịch đa ngôn ngữ, làm việc trên bảng đối chiếu và nhận thưởng INK qua Escrow."
        onBack={onBack}
        backLabel="Quay lại Hồ sơ"
      />

      {feedback && (
        <ParchmentScrollBox className="p-3 text-[13.5px] font-medium text-[#2d5a3b]">
          {feedback}
        </ParchmentScrollBox>
      )}

      <InkSegmentedTabs
        tabs={[
          { key: 'marketplace', label: `Sàn nhận dịch (${openJobs.length})` },
          { key: 'workspace', label: `Bàn dịch của tôi (${myJobs.length})` },
          { key: 'stats', label: 'Thống kê & Thu nhập' },
        ]}
        activeKey={tab}
        onChange={(k) => setTab(k as typeof tab)}
      />

      {tab === 'marketplace' && (
        <div className="space-y-3">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <InkBrushButton
              variant="lang"
              active={langFilter === 'all'}
              onClick={() => setLangFilter('all')}
            >
              Tất cả đích
            </InkBrushButton>
            {['English', '한국어', '日本語', 'Français'].map((l, idx) => (
              <InkBrushButton
                key={l}
                variant="lang"
                shapeSeed={idx + 1}
                active={langFilter === l}
                onClick={() => setLangFilter(l)}
              >
                {l}
              </InkBrushButton>
            ))}
          </div>

          {openJobs.length === 0 ? (
            <ParchmentScrollBox className="p-4 text-[14px] text-[#4e463c]">
              Không có gói dịch mở nhận nào khớp ngôn ngữ đã chọn.
            </ParchmentScrollBox>
          ) : (
            openJobs.map((job) => (
              <ParchmentScrollBox key={job.id} className="space-y-2.5 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-serif-literary text-[16px] font-bold text-[#1e1b18]">
                      {job.storyTitle} · {job.chapterTitle}
                    </p>
                    <p className="text-[12.5px] text-[#4e463c]">
                      {job.sourceLang} → <strong>{job.targetLang}</strong> · {job.wordCount} từ
                    </p>
                  </div>
                  <span className="font-mono-web3 text-[14px] font-bold text-[#8e1711]">
                    +{job.bountyInk} INK
                  </span>
                </div>
                <p className="rounded border border-[#2a241e]/15 bg-[#fbf7ee]/70 p-2.5 font-serif-literary text-[13px] italic text-[#3a332b]">
                  &ldquo;{job.sourceExcerpt}&rdquo;
                </p>
                <div className="flex justify-end">
                  <VermilionSealButton
                    onClick={() => {
                      onClaimJob(job.id);
                      setTab('workspace');
                      showMsg(`Đã nhận gói dịch "${job.chapterTitle}" (${job.targetLang}).`);
                    }}
                  >
                    <Globe2 className="h-4 w-4" />
                    <span>Nhận dịch ngay</span>
                  </VermilionSealButton>
                </div>
              </ParchmentScrollBox>
            ))
          )}
        </div>
      )}

      {tab === 'workspace' && (
        <div className="space-y-3">
          {myJobs.map((job) => (
            <ParchmentScrollBox key={job.id} className="space-y-2.5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-serif-literary text-[16px] font-bold text-[#1e1b18]">
                    {job.storyTitle} · {job.chapterTitle}
                  </p>
                  <p className="text-[12.5px] text-[#4e463c]">
                    {job.sourceLang} → {job.targetLang} · Thưởng {job.bountyInk} INK
                  </p>
                </div>
                <SealStampBadge text={job.status} />
              </div>

              {job.status === 'Đang dịch' && (
                <div className="flex justify-end">
                  <VermilionSealButton
                    onClick={() => {
                      setActiveJob(job);
                      setDraftText(job.draftTranslation || '');
                      setAiAssisted(Boolean(job.aiAssisted));
                    }}
                  >
                    Mở bàn dịch đối chiếu
                  </VermilionSealButton>
                </div>
              )}
            </ParchmentScrollBox>
          ))}
        </div>
      )}

      {tab === 'stats' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <ParchmentScrollBox className="p-4">
              <p className="text-[12px] text-[#5e5446]">Tổng thưởng đã nhận</p>
              <p className="font-mono-web3 mt-1 text-[22px] font-bold text-[#2d5a3b]">
                {earnedInk} INK
              </p>
            </ParchmentScrollBox>
            <ParchmentScrollBox className="p-4">
              <p className="text-[12px] text-[#5e5446]">Chương đã nghiệm thu</p>
              <p className="font-mono-web3 mt-1 text-[22px] font-bold text-[#1e1b18]">
                {completedCount}
              </p>
            </ParchmentScrollBox>
            <ParchmentScrollBox className="p-4">
              <p className="text-[12px] text-[#5e5446]">Đang thực hiện</p>
              <p className="font-mono-web3 mt-1 text-[22px] font-bold text-[#8e1711]">
                {jobs.filter((j) => j.status === 'Đang dịch').length}
              </p>
            </ParchmentScrollBox>
          </div>
          <ParchmentScrollBox className="p-4 text-[13.5px] text-[#3a332b]">
            Hệ thống TranslatorStatsEngine tự động cộng thưởng INK vào Ví ngay khi Tác giả hoặc
            Reviewer phê duyệt bản dịch.
          </ParchmentScrollBox>
        </div>
      )}

      {/* TranslationCaseUI Modal */}
      {activeJob && (
        <ParchmentModalShell
          title={`Bàn dịch đối chiếu · ${activeJob.targetLang}`}
          subtitle={`${activeJob.storyTitle} · ${activeJob.chapterTitle}`}
          onClose={() => setActiveJob(null)}
          maxWidthClass="max-w-2xl"
        >
          <div className="space-y-4">
            <div className="rounded border border-[#2a241e]/25 bg-[#f7efe0] p-3.5">
              <p className="mb-1 text-[11px] font-semibold tracking-wide text-[#5e5446]">
                NGUYÊN TÁC ({activeJob.sourceLang})
              </p>
              <p className="font-serif-literary text-[14.5px] leading-relaxed text-[#1e1b18]">
                {activeJob.sourceExcerpt}
              </p>
            </div>

            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Bản dịch của bạn ({activeJob.targetLang})
              </label>
              <textarea
                rows={5}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                placeholder="Nhập bản dịch hoàn chỉnh tại đây..."
                className="font-serif-literary w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2.5 text-[14.5px] leading-relaxed text-[#1e1b18]"
              />
            </div>

            <label className="flex items-start gap-2.5 rounded border border-[#2a241e]/20 bg-[#f6ebd5] p-3 text-[12.5px] text-[#3a332b] cursor-pointer">
              <input
                type="checkbox"
                checked={aiAssisted}
                onChange={(e) => setAiAssisted(e.target.checked)}
                className="mt-0.5 accent-[#a41d17]"
              />
              <span>
                Khai báo minh bạch: Bản dịch có sử dụng công cụ AI hỗ trợ dịch nháp và đã được tôi
                biên tập lại thủ công.
              </span>
            </label>

            <div className="flex justify-end gap-2">
              <SumiBrushButton onClick={() => setActiveJob(null)}>Lưu nháp &amp; Đóng</SumiBrushButton>
              <VermilionSealButton
                onClick={() => {
                  if (!draftText.trim()) return;
                  onSubmitJob(activeJob.id, draftText.trim(), aiAssisted);
                  setActiveJob(null);
                  showMsg('Đã nộp bản dịch lên hàng chờ nghiệm thu Escrow!');
                }}
              >
                <Send className="h-4 w-4" />
                <span>Nộp duyệt nghiệm thu</span>
              </VermilionSealButton>
            </div>
          </div>
        </ParchmentModalShell>
      )}
    </div>
  );
};

/* =========================================================
   2. MAssessmentView + MLanguageExamView + MTranslatorCertView
      + MReviewerCertView + MModeratorCertView + CertificateDetailsSheet
   ========================================================= */
export const AssessmentAndCertsView: React.FC<{
  certs: CertRecord[];
  onCompleteExam: (track: CertTrack, score: number, passed: boolean, language?: string) => void;
  onBack: () => void;
}> = ({ certs, onCompleteExam, onBack }) => {
  const [activeTrack, setActiveTrack] = useState<CertTrack | null>(null);
  const [selectedLangPair, setSelectedLangPair] = useState('Tiếng Việt ↔ English');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [examResult, setExamResult] = useState<{ score: number; passed: boolean } | null>(null);
  const [inspectCert, setInspectCert] = useState<CertRecord | null>(null);

  const trackQuestions = activeTrack
    ? EXAM_QUESTIONS.filter((q) => q.track === activeTrack)
    : [];

  const handleGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrack) return;
    let correct = 0;
    trackQuestions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });
    const score = Math.round((correct / Math.max(1, trackQuestions.length)) * 100);
    const passed = score >= 60;
    setExamResult({ score, passed });
    onCompleteExam(
      activeTrack,
      score,
      passed,
      activeTrack === 'language_exam' ? selectedLangPair : undefined
    );
  };

  /* Sub-Screen: Interactive Exam (MLanguageExamView / MTranslatorCertView / MReviewerCertView / MModeratorCertView) */
  if (activeTrack) {
    const certMeta = certs.find((c) => c.track === activeTrack);
    return (
      <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-3 pb-28 sm:px-8">
        <ScreenHeader
          title={certMeta?.title || 'Kỳ Khảo Thí Chứng Chỉ'}
          subtitle="Đạt tối thiểu 60/100 điểm để được đóng ấn chứng nhận trên hồ sơ InkBay."
          onBack={() => {
            setActiveTrack(null);
            setExamResult(null);
            setAnswers({});
          }}
          backLabel="Quay lại Trung tâm Khảo thí"
        />

        {activeTrack === 'language_exam' && (
          <ParchmentScrollBox className="p-4">
            <label className="mb-2 block text-[13px] font-semibold text-[#1e1b18]">
              Chọn cặp ngôn ngữ khảo thí (WorldLanguages)
            </label>
            <select
              value={selectedLangPair}
              onChange={(e) => setSelectedLangPair(e.target.value)}
              className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px] text-[#1e1b18]"
            >
              {WORLD_LANGUAGES.filter((l) => l.code !== 'vi').map((l) => (
                <option key={l.code} value={`Tiếng Việt ↔ ${l.name}`}>
                  Tiếng Việt ↔ {l.name} ({l.native})
                </option>
              ))}
            </select>
          </ParchmentScrollBox>
        )}

        {examResult && (
          <ParchmentScrollBox className="space-y-2 p-4">
            <div className="flex items-center justify-between">
              <p className="font-serif-literary text-[18px] font-bold text-[#1e1b18]">
                Kết quả: {examResult.score}/100 điểm
              </p>
              <SealStampBadge text={examResult.passed ? 'ĐẠT ẤN CHỨNG CHỈ' : 'CHƯA ĐẠT'} size="md" />
            </div>
            <p className="text-[13.5px] text-[#3a332b]">
              {examResult.passed
                ? 'Chúc mừng! Chứng chỉ đã được ghi nhận vào hồ sơ Web3 của bạn.'
                : 'Bạn cần đạt ít nhất 60 điểm. Hãy xem lại giải thích bên dưới và thử lại.'}
            </p>
          </ParchmentScrollBox>
        )}

        <form onSubmit={handleGrade} className="space-y-4">
          {trackQuestions.map((q, idx) => (
            <ParchmentScrollBox key={q.id} className="space-y-2.5 p-4">
              <p className="font-serif-literary text-[15.5px] font-semibold text-[#1e1b18]">
                Câu {idx + 1}. {q.prompt}
              </p>
              <div className="space-y-2">
                {q.options.map((opt, optIdx) => (
                  <label
                    key={optIdx}
                    className={`flex items-center gap-2.5 rounded border px-3 py-2 text-[13.5px] transition-colors cursor-pointer ${
                      answers[q.id] === optIdx
                        ? 'border-[#8e1711] bg-[#a41d17]/10 font-medium text-[#1e1b18]'
                        : 'border-[#2a241e]/20 bg-[#fbf7ee]/70 text-[#2c2620]'
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      checked={answers[q.id] === optIdx}
                      onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className="accent-[#a41d17]"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
              {examResult && (
                <p className="border-t border-[#2a241e]/15 pt-2 text-[12.5px] text-[#2d5a3b]">
                  Giải thích: {q.explanation}
                </p>
              )}
            </ParchmentScrollBox>
          ))}

          <div className="flex justify-end gap-2">
            <SumiBrushButton
              onClick={() => {
                setAnswers({});
                setExamResult(null);
              }}
            >
              Làm lại
            </SumiBrushButton>
            <VermilionSealButton type="submit">
              <CheckCircle2 className="h-4 w-4" />
              <span>Nộp bài &amp; Chấm điểm</span>
            </VermilionSealButton>
          </div>
        </form>
      </div>
    );
  }

  /* Hub: MAssessmentView */
  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-3 pb-28 sm:px-8">
      <ScreenHeader
        title="Trung tâm Khảo thí & Chứng chỉ (Assessment)"
        subtitle="Hoàn thành bài kiểm tra để mở khóa quyền Dịch giả, Người thẩm định và Kiểm duyệt viên."
        onBack={onBack}
        backLabel="Quay lại Hồ sơ"
      />

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {certs.map((cert) => (
          <ParchmentScrollBox key={cert.track} className="flex flex-col justify-between gap-3 p-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-[#9a7736]" />
                  <h2 className="font-serif-literary text-[16.5px] font-bold text-[#1e1b18]">
                    {cert.title}
                  </h2>
                </div>
                <SealStampBadge text={cert.certified ? 'Đã cấp ấn' : 'Chưa thi'} />
              </div>

              <p className="mt-2 text-[13px] text-[#4e463c]">
                {cert.certified
                  ? `Điểm: ${cert.score}/100 · Mã ấn: ${cert.certCode}`
                  : 'Vượt qua bài khảo thí trắc nghiệm để nhận chứng nhận chính thức.'}
              </p>
              {cert.language && (
                <p className="mt-1 text-[12px] text-[#7c5c22]">Phạm vi: {cert.language}</p>
              )}
              {cert.rankName && (
                <p className="mt-1 text-[12px] text-[#8e1711]">Cấp bậc: {cert.rankName}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <VermilionSealButton
                onClick={() => {
                  setAnswers({});
                  setExamResult(null);
                  setActiveTrack(cert.track);
                }}
              >
                {cert.certified ? 'Thi nâng điểm' : 'Bắt đầu thi'}
              </VermilionSealButton>

              {cert.certified && (
                <SumiBrushButton onClick={() => setInspectCert(cert)}>
                  Xem văn bằng
                </SumiBrushButton>
              )}
            </div>
          </ParchmentScrollBox>
        ))}
      </div>

      {/* CertificateDetailsSheet */}
      {inspectCert && (
        <ParchmentModalShell
          title="Văn Bằng Chứng Chỉ InkBay"
          subtitle={inspectCert.certCode}
          onClose={() => setInspectCert(null)}
          maxWidthClass="max-w-md"
          headerRight={<SealStampBadge text="Hợp lệ" size="md" />}
        >
          <ParchmentScrollBox className="space-y-3 p-5 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-sm border-2 border-[#8e1711] bg-[#a41d17] font-serif-literary text-[22px] font-bold text-[#faf4e8]">
              Ấn
            </div>
            <h3 className="font-serif-literary text-[19px] font-bold text-[#1e1b18]">
              {inspectCert.title}
            </h3>
            <p className="text-[13px] text-[#4e463c]">
              Điểm khảo thí:{' '}
              <strong className="font-mono-web3 text-[#8e1711]">{inspectCert.score}/100</strong> ·
              Ngày cấp: {inspectCert.issuedAt}
            </p>
            {inspectCert.language && (
              <p className="text-[13px] text-[#2c2620]">Chuyên môn: {inspectCert.language}</p>
            )}
            <p className="font-mono-web3 border-t border-[#2a241e]/15 pt-3 text-[11.5px] text-[#5e5446]">
              Chứng thực trên Pi Testnet · {inspectCert.certCode}
            </p>
          </ParchmentScrollBox>
        </ParchmentModalShell>
      )}
    </div>
  );
};

/* =========================================================
   3. MReportCenterView (Trung tâm Báo cáo & Xử lý vi phạm)
   ========================================================= */
export const ReportCenterView: React.FC<{
  reports: ViolationReport[];
  isModCertified: boolean;
  onCreateReport: (
    storyTitle: string,
    targetType: ViolationReport['targetType'],
    category: ViolationReport['category'],
    reason: string
  ) => void;
  onVoteReport: (reportId: string, approvePenalty: boolean) => void;
  onBack: () => void;
}> = ({ reports, isModCertified, onCreateReport, onVoteReport, onBack }) => {
  const [showNewModal, setShowNewModal] = useState(false);
  const [storyTitle, setStoryTitle] = useState('');
  const [targetType, setTargetType] = useState<ViolationReport['targetType']>('Truyện');
  const [category, setCategory] =
    useState<ViolationReport['category']>('Đạo văn / Sao chép');
  const [reason, setReason] = useState('');

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-3 pb-28 sm:px-8">
      <ScreenHeader
        title="Trung tâm Báo cáo & Kiểm duyệt (Report Center)"
        subtitle="Giám sát bản quyền, chất lượng bản dịch và biểu quyết xử lý vi phạm cộng đồng."
        onBack={onBack}
        backLabel="Quay lại Hồ sơ"
        rightSlot={
          <VermilionSealButton onClick={() => setShowNewModal(true)}>
            <ShieldAlert className="h-4 w-4" />
            <span>Gửi báo cáo mới</span>
          </VermilionSealButton>
        }
      />

      {!isModCertified && (
        <ParchmentScrollBox className="flex items-start gap-2.5 p-3.5 text-[13px] text-[#75110c]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#a41d17]" />
          <span>
            Bạn chưa có Chứng chỉ Kiểm duyệt viên. Bạn vẫn có thể gửi báo cáo vi phạm; hoàn thành
            khảo thí Moderator để mở quyền bỏ phiếu xử phạt.
          </span>
        </ParchmentScrollBox>
      )}

      <div className="space-y-3">
        {reports.map((rep) => (
          <ParchmentScrollBox key={rep.id} className="space-y-2.5 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-serif-literary text-[16px] font-bold text-[#1e1b18]">
                  {rep.storyTitle}
                </p>
                <p className="text-[12px] text-[#4e463c]">
                  {rep.targetType} · {rep.category} · Người báo cáo: @{rep.reporter} · {rep.createdAt}
                </p>
              </div>
              <SealStampBadge text={rep.status} />
            </div>

            <p className="text-[13.5px] leading-relaxed text-[#2c2620]">{rep.reason}</p>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2a241e]/15 pt-2.5 text-[12.5px]">
              <span className="font-mono-web3 text-[#5e5446]">
                Phiếu phạt: {rep.votesForPenalty} · Phiếu bác bỏ: {rep.votesAgainst} · Mức phạt:{' '}
                <strong className="text-[#8e1711]">{rep.penaltyInk} INK</strong>
              </span>

              {rep.status === 'Chờ thẩm định' && (
                <div className="flex gap-2">
                  <SumiBrushButton
                    onClick={() => onVoteReport(rep.id, false)}
                    className="!min-h-[34px] !px-3 !text-[12px]"
                  >
                    Bác bỏ
                  </SumiBrushButton>
                  <VermilionSealButton
                    onClick={() => onVoteReport(rep.id, true)}
                    className="!min-h-[34px] !px-3 !text-[12px]"
                  >
                    <Gavel className="h-3.5 w-3.5" />
                    <span>Xác nhận vi phạm</span>
                  </VermilionSealButton>
                </div>
              )}
            </div>
          </ParchmentScrollBox>
        ))}
      </div>

      {showNewModal && (
        <ParchmentModalShell
          title="Gửi Báo cáo Vi phạm"
          subtitle="Bằng chứng sẽ được đối chiếu với sổ cái InkBay"
          onClose={() => setShowNewModal(false)}
          maxWidthClass="max-w-md"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!storyTitle.trim() || !reason.trim()) return;
              onCreateReport(storyTitle.trim(), targetType, category, reason.trim());
              setStoryTitle('');
              setReason('');
              setShowNewModal(false);
            }}
            className="space-y-3.5"
          >
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Tên truyện / đối tượng
              </label>
              <input
                type="text"
                value={storyTitle}
                onChange={(e) => setStoryTitle(e.target.value)}
                placeholder="Ví dụ: Cửu Thiên Mặc Đạo - Chương 2"
                className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[#1e1b18]">Loại</label>
                <select
                  value={targetType}
                  onChange={(e) => setTargetType(e.target.value as ViolationReport['targetType'])}
                  className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-2.5 py-2 text-[13px]"
                >
                  <option value="Truyện">Truyện</option>
                  <option value="Bản dịch">Bản dịch</option>
                  <option value="Bình luận">Bình luận</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[#1e1b18]">Lỗi</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ViolationReport['category'])}
                  className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-2.5 py-2 text-[13px]"
                >
                  <option value="Đạo văn / Sao chép">Đạo văn / Sao chép</option>
                  <option value="Dịch máy kém chất lượng">Dịch máy kém chất lượng</option>
                  <option value="Nội dung vi phạm">Nội dung vi phạm</option>
                  <option value="Gian lận Stake">Gian lận Stake</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-[#1e1b18]">
                Mô tả chi tiết &amp; bằng chứng
              </label>
              <textarea
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ghi rõ chương, đoạn văn hoặc liên kết đối chiếu..."
                className="w-full rounded border border-[#2a241e] bg-[#fbf7ee] px-3 py-2 text-[13.5px]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <SumiBrushButton onClick={() => setShowNewModal(false)}>Hủy</SumiBrushButton>
              <VermilionSealButton type="submit">Gửi hồ sơ báo cáo</VermilionSealButton>
            </div>
          </form>
        </ParchmentModalShell>
      )}
    </div>
  );
};

/* =========================================================
   4. MSimulationLabView (Phòng Mô phỏng Kinh tế Tokenomics)
   ========================================================= */
export const SimulationLabView: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [stakeAmount, setStakeAmount] = useState(500);
  const [days, setDays] = useState(90);
  const [monthlyReaders, setMonthlyReaders] = useState(1200);
  const [chapterPrice, setChapterPrice] = useState(15);

  const baseApy = 14 + Math.min(10, Math.round(monthlyReaders / 400));
  const stakerReward = (stakeAmount * (baseApy / 100) * days) / 365;
  const grossChapterRevenue = monthlyReaders * 0.18 * chapterPrice;
  const authorShare = grossChapterRevenue * 0.7;
  const translatorShare = grossChapterRevenue * 0.15;
  const stakerPoolShare = grossChapterRevenue * 0.1;
  const burnReserve = grossChapterRevenue * 0.05;

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl space-y-5 px-4 pt-3 pb-28 sm:px-8">
      <ScreenHeader
        title="Phòng Mô Phỏng Kinh Tế (Simulation Lab)"
        subtitle="Thử nghiệm phân bổ dòng tiền INK giữa Tác giả, Dịch giả, Người Stake và Quỹ đốt."
        onBack={onBack}
        backLabel="Quay lại Hồ sơ"
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ParchmentScrollBox className="space-y-4 p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-[#8e1711]" />
            <h2 className="font-serif-literary text-[17px] font-bold text-[#1e1b18]">
              Tham số đầu vào
            </h2>
          </div>

          <div>
            <div className="flex justify-between text-[13px]">
              <span>Lượng INK Stake</span>
              <strong className="font-mono-web3 text-[#8e1711]">{stakeAmount} INK</strong>
            </div>
            <input
              type="range"
              min="50"
              max="5000"
              step="50"
              value={stakeAmount}
              onChange={(e) => setStakeAmount(Number(e.target.value))}
              className="mt-1 w-full accent-[#a41d17]"
            />
          </div>

          <div>
            <div className="flex justify-between text-[13px]">
              <span>Thời gian khóa Stake</span>
              <strong className="font-mono-web3">{days} ngày</strong>
            </div>
            <input
              type="range"
              min="30"
              max="365"
              step="15"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="mt-1 w-full accent-[#a41d17]"
            />
          </div>

          <div>
            <div className="flex justify-between text-[13px]">
              <span>Độc giả trả phí / tháng</span>
              <strong className="font-mono-web3">{monthlyReaders.toLocaleString('en-US')}</strong>
            </div>
            <input
              type="range"
              min="100"
              max="5000"
              step="100"
              value={monthlyReaders}
              onChange={(e) => setMonthlyReaders(Number(e.target.value))}
              className="mt-1 w-full accent-[#a41d17]"
            />
          </div>

          <div>
            <div className="flex justify-between text-[13px]">
              <span>Giá mở khóa trung bình</span>
              <strong className="font-mono-web3">{chapterPrice} INK</strong>
            </div>
            <input
              type="range"
              min="5"
              max="50"
              step="5"
              value={chapterPrice}
              onChange={(e) => setChapterPrice(Number(e.target.value))}
              className="mt-1 w-full accent-[#a41d17]"
            />
          </div>
        </ParchmentScrollBox>

        <ParchmentScrollBox className="space-y-3.5 p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-[#9a7736]" />
            <h2 className="font-serif-literary text-[17px] font-bold text-[#1e1b18]">
              Kết quả dự phóng (30 ngày &amp; Kỳ Stake)
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 border-b border-[#2a241e]/15 pb-3">
            <div>
              <p className="text-[12px] text-[#5e5446]">APY ước tính</p>
              <p className="font-mono-web3 text-[22px] font-bold text-[#9a7736]">{baseApy}%</p>
            </div>
            <div>
              <p className="text-[12px] text-[#5e5446]">Lợi nhuận người Stake</p>
              <p className="font-mono-web3 text-[22px] font-bold text-[#2d5a3b]">
                +{stakerReward.toFixed(1)} INK
              </p>
            </div>
          </div>

          <div className="space-y-2 text-[13.5px]">
            <div className="flex justify-between">
              <span>Phần Tác giả (70%)</span>
              <strong className="font-mono-web3 text-[#1e1b18]">
                {authorShare.toFixed(0)} INK/tháng
              </strong>
            </div>
            <div className="flex justify-between">
              <span>Phần Dịch giả (15%)</span>
              <strong className="font-mono-web3 text-[#1e1b18]">
                {translatorShare.toFixed(0)} INK/tháng
              </strong>
            </div>
            <div className="flex justify-between">
              <span>Bể thưởng Staker (10%)</span>
              <strong className="font-mono-web3 text-[#8e1711]">
                {stakerPoolShare.toFixed(0)} INK/tháng
              </strong>
            </div>
            <div className="flex justify-between">
              <span>Giảm phát / Đốt token (5%)</span>
              <strong className="font-mono-web3 text-[#5e5446]">
                {burnReserve.toFixed(0)} INK/tháng
              </strong>
            </div>
          </div>

          <p className="inline-flex items-center gap-1.5 pt-2 text-[12px] text-[#4e463c]">
            <Sparkles className="h-3.5 w-3.5 text-[#8e1711]" />
            <span>Mô phỏng theo công thức EnSimulationLab của InkBay.</span>
          </p>
        </ParchmentScrollBox>
      </div>
    </div>
  );
};
