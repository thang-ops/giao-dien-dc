import {
  CertRecord,
  ExamQuestion,
  StoryComment,
  TranslationJob,
  TranslationLanguage,
  ViolationReport,
} from '../types';

export const WORLD_LANGUAGES: { code: string; name: TranslationLanguage | string; native: string }[] = [
  { code: 'vi', name: 'Tiếng Việt', native: 'Tiếng Việt' },
  { code: 'en', name: 'English', native: 'English' },
  { code: 'zh', name: '中文', native: '简体中文' },
  { code: 'ja', name: '日本語', native: '日本語' },
  { code: 'ko', name: '한국어', native: '한국어' },
  { code: 'es', name: 'Español', native: 'Español' },
  { code: 'fr', name: 'Français', native: 'Français' },
];

export const UI_LANGUAGE_OPTIONS: {
  value: 'Tiếng Việt' | 'English' | '中文' | '日本語' | '한국어';
  label: string;
  glossaryNote: string;
}[] = [
  { value: 'Tiếng Việt', label: 'Tiếng Việt', glossaryNote: 'Mặc định · Đọc · Viết · Sở hữu' },
  { value: 'English', label: 'English', glossaryNote: 'Read · Write · Own on Pi Testnet' },
  { value: '中文', label: '中文', glossaryNote: '阅读 · 创作 · 链上确权' },
  { value: '日本語', label: '日本語', glossaryNote: '読む · 書く · 所有する' },
  { value: '한국어', label: '한국어', glossaryNote: '읽기 · 쓰기 · 소유하기' },
];

export const INITIAL_COMMENTS: StoryComment[] = [
  {
    id: 'cmt-1',
    storyId: 'cuu-thien-mac-dao',
    author: 'ThanhPhongPi',
    roleTag: 'Hộ Đạo Giả',
    content:
      'Đoạn Thẩm Mặc chấm bút vào nghiên mực Chu Sa viết Đạo Quyển thực sự rất có khí chất tiên hiệp cổ điển. Đã stake 150 INK ủng hộ tác giả ra chương 3!',
    timestamp: '2 giờ trước',
    likes: 18,
  },
  {
    id: 'cmt-2',
    storyId: 'cuu-thien-mac-dao',
    author: 'MinhNguyet_Trans',
    roleTag: 'Dịch giả chứng nhận',
    content:
      'Bản dịch tiếng Anh của chương 1 giữ được nhịp câu thủy mặc rất mượt. Mình đang đăng ký nhận dịch tiếp chương 2.',
    timestamp: 'Hôm qua',
    likes: 11,
  },
  {
    id: 'cmt-3',
    storyId: 'kiem-hoa-ky-luc',
    author: 'KiemKhach99',
    content: 'Nét vẽ thủy mặc khung 2 giao tranh trước cổng đá cực kỳ sắc nét.',
    timestamp: '3 giờ trước',
    likes: 9,
  },
];

export const INITIAL_TRANSLATION_JOBS: TranslationJob[] = [
  {
    id: 'job-1',
    storyId: 'cuu-thien-mac-dao',
    storyTitle: 'Cửu Thiên Mặc Đạo',
    chapterNumber: 2,
    chapterTitle: 'Chương 2: Ấn Ký Trên Bia Đá',
    sourceLang: 'Tiếng Việt',
    targetLang: 'English',
    bountyInk: 85,
    wordCount: 1420,
    status: 'Mở nhận',
    sourceExcerpt:
      'Tin tức về một bộ tàn quyển tự sinh linh ấn nhanh chóng lan xuống tận bến đò Mặc Loan. Những lữ khách phương xa mang theo mảnh mực tinh khiết đặt lên tế đàn...',
  },
  {
    id: 'job-2',
    storyId: 'truc-lam-nguyet-anh',
    storyTitle: 'Trúc Lâm Nguyệt Ảnh',
    chapterNumber: 2,
    chapterTitle: 'Chương 2: Phong Thư Không Đổi',
    sourceLang: 'Tiếng Việt',
    targetLang: '한국어',
    bountyInk: 70,
    wordCount: 980,
    status: 'Đang dịch',
    translatorName: 'Bạn (Pi Testnet)',
    sourceExcerpt:
      'Ba năm sau, con thuyền gỗ cập bến giữa buổi sớm sương giăng. Chàng cầm mảnh thẻ ngọc xác nhận đúng chữ ký năm xưa...',
    draftTranslation:
      '삼 년 후, 안개가 자욱한 이른 아침 나룻배가 포구에 닿았다. 그는 옛 서명이 담긴 옥패를 손에 쥐었다...',
    aiAssisted: false,
  },
  {
    id: 'job-3',
    storyId: 'kiem-hoa-ky-luc',
    storyTitle: 'Kiếm Họa Ký Lục',
    chapterNumber: 1,
    chapterTitle: 'Hồi 1: Nhất Kiếm Phá Sương',
    sourceLang: 'Tiếng Việt',
    targetLang: '日本語',
    bountyInk: 95,
    wordCount: 840,
    status: 'Chờ duyệt',
    translatorName: 'HarutoPi',
    sourceExcerpt:
      'Bảy bức cổ họa đều mang linh hồn kiếm ý. Kẻ nào gom đủ sẽ mở lại cổng Thiên Kiều.',
    draftTranslation:
      '七枚の古画はすべて剣意の魂を宿している。すべてを集めし者が天橋の門を再び開くであろう。',
    aiAssisted: false,
  },
  {
    id: 'job-4',
    storyId: 'van-ly-dong-chu',
    storyTitle: 'Vạn Lý Đồng Chu',
    chapterNumber: 1,
    chapterTitle: 'Chương 1: Hải Đồ Chưa Khép Nét',
    sourceLang: 'Tiếng Việt',
    targetLang: 'Français',
    bountyInk: 65,
    wordCount: 1100,
    status: 'Mở nhận',
    sourceExcerpt:
      'Trên boong tàu gỗ thông còn vương mùi muối biển, nàng trải tấm da dê vẽ dở vùng biển phía Nam.',
  },
];

export const INITIAL_CERTIFICATIONS: CertRecord[] = [
  {
    track: 'language_exam',
    title: 'Khảo thí Năng lực Ngôn ngữ',
    certified: false,
    language: 'Tiếng Việt ↔ English',
  },
  {
    track: 'translator',
    title: 'Chứng chỉ Dịch giả InkBay',
    certified: false,
    language: 'Chưa cấp ấn',
  },
  {
    track: 'reviewer',
    title: 'Chứng chỉ Người thẩm định (Reviewer)',
    certified: false,
  },
  {
    track: 'moderator',
    title: 'Chứng chỉ Kiểm duyệt viên (Moderator)',
    certified: false,
    rankName: 'Chưa xếp hạng',
  },
];

export const EXAM_QUESTIONS: ExamQuestion[] = [
  // Language Exam
  {
    id: 'q-lang-1',
    track: 'language_exam',
    prompt: 'Trong văn phong tiên hiệp, cụm từ "Ấn triện chu sa" nên dịch sang tiếng Anh tự nhiên nhất là gì?',
    options: [
      'Vermilion ink seal',
      'Red stamp machine',
      'Pink ink box',
      'Scarlet plastic mark',
    ],
    correctIndex: 0,
    explanation: '"Vermilion ink seal" giữ đúng chất cổ phong và ngữ nghĩa của ấn triện mực chu sa.',
  },
  {
    id: 'q-lang-2',
    track: 'language_exam',
    prompt: 'Khi chuyển ngữ lời thoại cổ trang giữ ngôi xưng "ta - ngươi", cần chú ý yếu tố nào nhất?',
    options: [
      'Dùng tiếng lóng hiện đại để tạo sự gần gũi',
      'Giữ sắc thái trang trọng và nhất quán bối cảnh tác phẩm',
      'Lược bỏ toàn bộ đại từ nhân xưng',
      'Viết tắt tất cả các câu thoại dài',
    ],
    correctIndex: 1,
    explanation: 'Tính nhất quán văn phong và sắc thái thời đại là tiêu chuẩn cốt lõi của văn học dịch.',
  },
  {
    id: 'q-lang-3',
    track: 'language_exam',
    prompt: 'Câu "Sương mù cuộn quanh tán tùng cổ thụ" mang hình ảnh chủ đạo nào?',
    options: [
      'Mist coiling around ancient pine canopies',
      'Heavy rain flooding a modern street',
      'Wind blowing sand across a desert',
      'Snow melting on iron rooftops',
    ],
    correctIndex: 0,
    explanation: '"Mist coiling around ancient pine canopies" truyền tải chính xác cả "sương mù cuộn" và "tán tùng cổ thụ".',
  },

  // Translator Cert
  {
    id: 'q-trans-1',
    track: 'translator',
    prompt: 'Theo quy định InkBay, nếu dịch giả sử dụng công cụ AI hỗ trợ bản dịch nháp, cần thực hiện bước nào trước khi nộp?',
    options: [
      'Giữ nguyên bản thô và không cần khai báo',
      'Biên tập hoàn chỉnh ngữ nghĩa và gắn thẻ cảnh báo AI Translation theo quy chuẩn',
      'Xóa tên tác giả gốc',
      'Nộp thẳng lên blockchain để khóa vĩnh viễn không kiểm duyệt',
    ],
    correctIndex: 1,
    explanation: 'Minh bạch AI Translation và biên tập chuẩn xác là điều kiện bắt buộc để nhận thưởng INK.',
  },
  {
    id: 'q-trans-2',
    track: 'translator',
    prompt: 'Trong hệ thống Escrow bản dịch, tiền thưởng INK được giải ngân khi nào?',
    options: [
      'Ngay khi bấm nút nhận việc',
      'Sau khi tác giả hoặc Reviewer chứng nhận nghiệm thu bản dịch đạt chuẩn',
      'Sau 365 ngày kể từ ngày đăng ký tài khoản',
      'Chỉ khi người đọc tặng tip riêng',
    ],
    correctIndex: 1,
    explanation: 'Escrow bảo vệ cả tác giả và dịch giả, chỉ giải ngân khi bản dịch được nghiệm thu.',
  },
  {
    id: 'q-trans-3',
    track: 'translator',
    prompt: 'Để giữ nguyên tính bản quyền trên InkBay, dịch giả KHÔNG được phép làm gì?',
    options: [
      'Trao đổi thuật ngữ với tác giả',
      'Sao chép bản dịch của người khác hoặc tự ý đổi nội dung cốt truyện',
      'Nhận chia sẻ doanh thu theo chương dịch',
      'Sử dụng từ điển chuyên ngành cổ phong',
    ],
    correctIndex: 1,
    explanation: 'Đạo văn hoặc xuyên tạc nguyên tác sẽ bị thu hồi chứng chỉ và phạt INK từ quỹ ký quỹ.',
  },

  // Reviewer Cert
  {
    id: 'q-rev-1',
    track: 'reviewer',
    prompt: 'Nhiệm vụ chính của Reviewer trên InkBay khi chấm một bản dịch mới là gì?',
    options: [
      'Đánh giá độ trung thực ngữ nghĩa, văn phong, chính tả và tính nguyên bản',
      'Thay đổi giá bán chương của tác giả',
      'Xóa bình luận của độc giả',
      'Tự ý rút stake của người dùng khác',
    ],
    correctIndex: 0,
    explanation: 'Reviewer thẩm định chất lượng bản dịch theo rubric khách quan trước khi quyết toán Escrow.',
  },
  {
    id: 'q-rev-2',
    track: 'reviewer',
    prompt: 'Khi phát hiện bản dịch máy thô chưa qua biên tập có nhiều lỗi sai ngữ cảnh, Reviewer nên xử lý ra sao?',
    options: [
      'Chấm đạt để nhận phí nhanh',
      'Từ chối nghiệm thu, ghi rõ lỗi sai từng đoạn để dịch giả sửa hoặc mở lại job',
      'Bỏ qua không chấm',
      'Tự ý sửa hết rồi lấy 100% tiền thưởng',
    ],
    correctIndex: 1,
    explanation: 'Phản hồi cụ thể giúp đảm bảo chất lượng kho truyện đa ngôn ngữ của InkBay.',
  },

  // Moderator Cert
  {
    id: 'q-mod-1',
    track: 'moderator',
    prompt: 'Trong Trung tâm Báo cáo (Report Center), Moderator xử lý tranh chấp dựa trên nguyên tắc nào?',
    options: [
      'Cảm tính cá nhân hoặc quen biết',
      'Đối chiếu bằng chứng on-chain, nhật ký phiên bản và quy tắc cộng đồng InkBay',
      'Luôn phạt người bị báo cáo mà không cần xem xét',
      'Chỉ xử lý các truyện có dưới 100 INK stake',
    ],
    correctIndex: 1,
    explanation: 'Mọi quyết định phạt (Penalty Engine) đều phải dựa trên bằng chứng đối chiếu minh bạch.',
  },
  {
    id: 'q-mod-2',
    track: 'moderator',
    prompt: 'Khi một tài khoản bị xác minh vi phạm đạo văn nhiều lần, chế tài phù hợp nhất là gì?',
    options: [
      'Tặng thêm INK Testnet',
      'Khấu trừ ký quỹ vi phạm, gỡ chương vi phạm và hạ cấp uy tín',
      'Tăng APY stake cho truyện đó',
      'Không có biện pháp xử lý',
    ],
    correctIndex: 1,
    explanation: 'ViolationPenaltyEngine áp dụng khấu trừ ký quỹ và gỡ nội dung vi phạm để bảo vệ tác giả.',
  },
];

export const INITIAL_REPORTS: ViolationReport[] = [
  {
    id: 'rep-101',
    storyTitle: 'Huyền Môn Tàn Kiếm (Bản nháp cộng đồng)',
    targetType: 'Bản dịch',
    category: 'Dịch máy kém chất lượng',
    reporter: 'TieuLongNuPi',
    reason: 'Chương 1 bản tiếng Nhật sai hoàn toàn tên nhân vật chính và thiếu 2 đoạn cuối.',
    status: 'Chờ thẩm định',
    votesForPenalty: 3,
    votesAgainst: 1,
    penaltyInk: 25,
    createdAt: 'Hôm nay · 14:20',
  },
  {
    id: 'rep-102',
    storyTitle: 'Bến Mực Đêm Thu',
    targetType: 'Truyện',
    category: 'Đạo văn / Sao chép',
    reporter: 'LacVoTran',
    reason: 'Trùng khớp 85% mở đầu của chương 1 từ tác phẩm đã đăng ký hash trước đó 14 ngày.',
    status: 'Chờ thẩm định',
    votesForPenalty: 5,
    votesAgainst: 0,
    penaltyInk: 100,
    createdAt: 'Hôm qua · 19:05',
  },
  {
    id: 'rep-103',
    storyTitle: 'Cửu Thiên Mặc Đạo',
    targetType: 'Bình luận',
    category: 'Nội dung vi phạm',
    reporter: 'ThanhPhongPi',
    reason: 'Bình luận chứa liên kết quảng cáo lừa đảo ví bên ngoài Pi Network.',
    status: 'Đã xử lý',
    votesForPenalty: 6,
    votesAgainst: 0,
    penaltyInk: 50,
    createdAt: '2 ngày trước',
  },
];

export const WHITEPAPER_SECTIONS = [
  {
    id: 'wp-1',
    title: '01. Tầm nhìn: Đọc · Viết · Sở hữu trên Pi Network',
    body: 'InkBay xây dựng hệ sinh thái xuất bản phi tập trung, nơi mỗi chương truyện chữ và truyện tranh thủy mặc đều được gắn dấu thời gian trên sổ cái, bảo vệ quyền tác giả và chia sẻ giá trị minh bạch qua token INK.',
  },
  {
    id: 'wp-2',
    title: '02. Kinh tế học Token INK & Staking Hộ Đạo',
    body: 'Độc giả có thể dùng INK để mở khóa các ấn bản chương giới hạn (NFT Chapter Editions) hoặc stake INK vào bộ truyện yêu thích để hưởng chia sẻ doanh thu (APY) cùng tác giả.',
  },
  {
    id: 'wp-3',
    title: '03. Hệ thống Dịch thuật Đa ngôn ngữ & Chứng chỉ',
    body: 'Thông qua Cổng Dịch giả, Khảo thí Ngôn ngữ, Người thẩm định (Reviewer) và Kiểm duyệt viên (Moderator), InkBay đảm bảo mọi bản dịch đa ngôn ngữ đều đạt chất lượng văn học và được quyết toán an toàn qua Escrow.',
  },
  {
    id: 'wp-4',
    title: '04. Kho Vault & Cơ chế Waitlist 30 Ngày',
    body: 'Tài sản INK khóa trong Vault được hưởng hệ số thưởng nâng cao. Khi rút khỏi Vault dài hạn hoặc mở khóa tài sản ký quỹ, cơ chế Waitlist 30 ngày giúp ổn định thanh khoản cho toàn hệ sinh thái.',
  },
];
