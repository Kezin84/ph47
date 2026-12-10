/**
 * Shared 6-language SEO, GEO & FAQ content for /nen-hinh (Image & PDF Compression + XMP Metadata Tool)
 * Used identically by Vue frontend (ImageCompressView.vue) and Cloudflare Edge SSR Worker (worker/index.js).
 */
import { DEFAULT_LANG, normalizeLang } from './i18n.js'

export const IMAGE_COMPRESS_META = {
  vi: {
    eyebrow: 'CÔNG CỤ TỐI ƯU MEDIA',
    title: 'Nén Ảnh, PDF & Metadata',
    subtitle: 'Nén ảnh JPEG, WebP, PNG, PDF và nhúng XMP chuẩn Photoshop hoàn toàn trên trình duyệt.',
    seoTitle: 'Nén Ảnh, PDF & Nhúng Metadata XMP Photoshop Miễn Phí | PH_47 DESIGN',
    seoDescription:
      'Công cụ nén ảnh JPEG, WebP, PNG và nén file PDF miễn phí chạy 100% trên trình duyệt. Nhúng đầy đủ 16 trường Metadata XMP chuẩn Photoshop, GPS Geotag SEO, đổi tên file chuẩn SEO, so sánh trước/sau và xuất ZIP.',
    specs: [
      '100% Trình duyệt · Không upload server',
      'XMP chuẩn Photoshop · WebP VP8X · PNG iTXt',
      'Tối đa 30 file · So sánh Trước/Sau · Xuất ZIP',
    ],
    faqTitle: 'Câu hỏi thường gặp về Nén Ảnh, PDF & XMP Metadata',
    faqs: [
      {
        q: 'Ảnh và tài liệu PDF của tôi có bị tải lên máy chủ khi nén không?',
        a: 'Hoàn toàn không. Toàn bộ quá trình nén ảnh, thay đổi kích thước, nhúng XMP/EXIF GPS, nén PDF và đóng gói ZIP diễn ra 100% ngay trên trình duyệt thiết bị của bạn — bảo mật tuyệt đối cho bản vẽ kiến trúc, ảnh phối cảnh và hồ sơ khách hàng.',
      },
      {
        q: 'Metadata XMP nhúng vào JPEG, WebP và PNG có đọc được trong Adobe Photoshop không?',
        a: 'Có. Công cụ ghi đúng chuẩn Adobe XMP Packet cho cả 3 định dạng: segment APP1 trên JPEG, cấu trúc mở rộng VP8X + chunk XMP trên WebP và chunk iTXt (XML:com.adobe.xmp) trên PNG. Bạn có thể mở Adobe Photoshop → File → File Info hoặc dùng ExifTool để kiểm tra ngay.',
      },
      {
        q: 'Gắn tọa độ GPS và đổi tên file chuẩn SEO có tác dụng gì?',
        a: 'Đổi tên file không dấu dạng kebab-case kết hợp nhúng XMP tác giả, từ khóa, bản quyền và tọa độ GPS (EXIF GPS + XMP GPS) giúp đồng bộ thực thể thương hiệu (Entity NAP), tăng độ tin cậy cho ảnh công trình/sản phẩm khi đăng website và Google Maps.',
      },
      {
        q: 'Khi nào nên nén PDF và cần lưu ý điều gì?',
        a: 'Cơ chế nén PDF render từng trang thành ảnh JPEG ở mức DPI bạn chọn (khuyên dùng 120–150 DPI) rồi ghép lại, giúp giảm rất mạnh dung lượng cho hồ sơ scan, portfolio phối cảnh hoặc bản vẽ nhiều ảnh. Với PDF toàn chữ vector, hãy quan sát thanh ước tính trước khi xuất.',
      },
    ],
  },
  en: {
    eyebrow: 'MEDIA OPTIMIZER',
    title: 'Compress Images, PDF & Metadata',
    subtitle: 'Optimize JPEG, WebP, PNG, PDF and embed Photoshop XMP metadata 100% in your browser.',
    seoTitle: 'Free Image & PDF Compressor with Photoshop XMP Metadata | PH_47 DESIGN',
    seoDescription:
      'Free browser-based JPEG, WebP, PNG and PDF compressor with zero server uploads. Embed 16 Photoshop XMP metadata fields, GPS geotags, SEO filenames, before/after split preview, and ZIP batch export.',
    specs: [
      '100% Client-Side · Zero Server Upload',
      'Photoshop XMP · WebP VP8X · PNG iTXt',
      'Up to 30 Files · Split Compare · ZIP Export',
    ],
    faqTitle: 'Frequently Asked Questions',
    faqs: [
      {
        q: 'Are my images or PDF documents uploaded to any server?',
        a: 'No. All image resizing, compression, XMP/EXIF GPS embedding, PDF optimization, and ZIP packaging execute 100% locally inside your web browser.',
      },
      {
        q: 'Will Adobe Photoshop read the embedded XMP metadata on JPEG, WebP, and PNG?',
        a: 'Yes. The tool writes spec-compliant Adobe XMP packets into JPEG APP1, WebP VP8X + XMP chunks, and PNG iTXt (XML:com.adobe.xmp) chunks, readable in Photoshop File Info and ExifTool.',
      },
      {
        q: 'How does PDF compression work?',
        a: 'Each PDF page is rendered at your chosen DPI (120–150 DPI recommended) and re-encoded as optimized JPEG pages, delivering dramatic savings for scanned documents and image-heavy portfolios.',
      },
    ],
  },
  zh: {
    eyebrow: '媒体优化工具',
    title: '图片、PDF 压缩与元数据',
    subtitle: '在浏览器本地压缩 JPEG、WebP、PNG、PDF 并嵌入标准 Photoshop XMP 元数据。',
    seoTitle: '免费图片与 PDF 压缩及 Photoshop XMP 元数据工具 | PH_47 DESIGN',
    seoDescription:
      '免费在线图片（JPEG/WebP/PNG）与 PDF 压缩工具，全程本地浏览器运行不上传服务器，支持嵌入 16 项 Photoshop XMP 元数据、GPS 坐标与 ZIP 批量下载。',
    specs: [
      '100% 本地处理 · 不上传服务器',
      'Photoshop XMP · WebP VP8X · PNG iTXt',
      '最多 30 个文件 · 画质对比 · ZIP 打包',
    ],
    faqTitle: '常见问题',
    faqs: [
      {
        q: '压缩过程中文件会上传到服务器吗？',
        a: '不会。所有图片压缩、调整尺寸、XMP 元数据写入、PDF 优化与 ZIP 打包均在您的浏览器本地完成，充分保障设计图纸与隐私安全。',
      },
      {
        q: 'Photoshop 可以读取嵌入的 XMP 元数据吗？',
        a: '可以。工具严格遵循 JPEG APP1、WebP VP8X+XMP 及 PNG iTXt 规范写入 Adobe XMP 数据包，可在 Photoshop 文件简介中直接查看。',
      },
    ],
  },
  ko: {
    eyebrow: '미디어 최적화',
    title: '이미지·PDF 압축 및 메타데이터',
    subtitle: '브라우저에서 JPEG, WebP, PNG, PDF를 압축하고 Photoshop XMP 메타데이터를 삽입합니다.',
    seoTitle: '무료 이미지·PDF 압축 및 Photoshop XMP 메타데이터 도구 | PH_47 DESIGN',
    seoDescription:
      '서버 업로드 없이 브라우저에서 실행되는 무료 이미지(JPEG/WebP/PNG) 및 PDF 압축 도구. 16개 Photoshop XMP 필드, GPS 좌표, 전후 비교 및 ZIP 일괄 저장 지원.',
    specs: [
      '100% 브라우저 처리 · 서버 업로드 없음',
      'Photoshop XMP · WebP VP8X · PNG iTXt',
      '최대 30개 파일 · 전/후 비교 · ZIP 내보내기',
    ],
    faqTitle: '자주 묻는 질문',
    faqs: [
      {
        q: '압축 시 이미지나 PDF가 서버로 전송되나요?',
        a: '아니요. 모든 압축, 리사이즈, XMP/GPS 삽입 및 ZIP 생성은 사용자 브라우저 내부에서 100% 로컬로 실행됩니다.',
      },
      {
        q: 'Photoshop에서 XMP 메타데이터를 읽을 수 있나요?',
        a: '네. JPEG APP1, WebP VP8X+XMP, PNG iTXt 표준 형식으로 기록되어 Photoshop 파일 정보 및 ExifTool에서 정상 인식됩니다.',
      },
    ],
  },
  ja: {
    eyebrow: 'メディア最適化',
    title: '画像・PDF圧縮 & メタデータ',
    subtitle: 'ブラウザ上で JPEG・WebP・PNG・PDF を圧縮し、Photoshop 準拠の XMP を埋め込みます。',
    seoTitle: '無料 画像・PDF圧縮 & Photoshop XMPメタデータツール | PH_47 DESIGN',
    seoDescription:
      'サーバー送信不要のブラウザ完結型 画像（JPEG/WebP/PNG）・PDF圧縮ツール。Photoshop互換XMP 16項目、GPS座標、比較プレビュー、ZIP一括ダウンロード対応。',
    specs: [
      '100% ブラウザ処理 · サーバー送信なし',
      'Photoshop XMP · WebP VP8X · PNG iTXt',
      '最大30ファイル · 比較プレビュー · ZIP出力',
    ],
    faqTitle: 'よくある質問',
    faqs: [
      {
        q: '画像やPDFファイルはサーバーにアップロードされますか？',
        a: 'いいえ。圧縮・リサイズ・XMP埋め込み・PDF最適化・ZIP作成はすべてお使いのブラウザ内で完結します。',
      },
      {
        q: 'Photoshopで埋め込んだXMPメタデータを確認できますか？',
        a: 'はい。JPEG APP1、WebP VP8X+XMP、PNG iTXt規格に準拠して書き込むため、Photoshopのファイル情報やExifToolでそのまま読み取れます。',
      },
    ],
  },
  de: {
    eyebrow: 'MEDIEN-OPTIMIERER',
    title: 'Bilder, PDF & Metadaten',
    subtitle: 'JPEG, WebP, PNG und PDF lokal im Browser komprimieren und Photoshop-XMP einbetten.',
    seoTitle: 'Kostenloser Bild- & PDF-Komprimierer mit Photoshop XMP | PH_47 DESIGN',
    seoDescription:
      'Browserbasierter Bild- (JPEG/WebP/PNG) und PDF-Komprimierer ohne Server-Upload. 16 Photoshop-XMP-Felder, GPS-Geotags, Vorher/Nachher-Slider und ZIP-Batch-Export.',
    specs: [
      '100 % lokal im Browser · Kein Upload',
      'Photoshop XMP · WebP VP8X · PNG iTXt',
      'Bis zu 30 Dateien · Vergleich · ZIP-Export',
    ],
    faqTitle: 'Häufig gestellte Fragen',
    faqs: [
      {
        q: 'Werden meine Bilder oder PDFs auf einen Server hochgeladen?',
        a: 'Nein. Komprimierung, Größenänderung, XMP/GPS-Einbettung, PDF-Optimierung und ZIP-Erstellung erfolgen vollständig lokal in Ihrem Browser.',
      },
      {
        q: 'Liest Adobe Photoshop die eingebetteten XMP-Daten korrekt aus?',
        a: 'Ja. Alle XMP-Pakete werden normgerecht in JPEG APP1, WebP VP8X+XMP und PNG iTXt eingebettet und direkt in Photoshop Dateiinformationen erkannt.',
      },
    ],
  },
}

export function getImageCompressMeta(lang = DEFAULT_LANG) {
  const norm = normalizeLang(lang)
  return IMAGE_COMPRESS_META[norm] || IMAGE_COMPRESS_META[DEFAULT_LANG]
}
