/**
 * Plain-Vietnamese help tooltip copy for ImageForge (Public & Admin)
 * Shared by ImageForgeWorkspace.vue and AdminImagePresetModal.vue.
 */
export const FORGE_HELP = {
  // Admin Preset Library
  adminLibrary: {
    title: 'Thư viện Preset nội bộ',
    text: 'Preset là bộ mẫu cài đặt lưu sẵn (định dạng nén, cỡ ảnh, đổi tên SEO, bản quyền, GPS...) đồng bộ trên Firebase cho cả team. Chỉ tài khoản Admin đăng nhập mới thấy và chỉnh sửa được.',
  },
  presetDefault: {
    title: 'Preset mặc định',
    text: 'Khi bật, mỗi lần bạn kéo thả ảnh hoặc PDF mới vào mục Nén hình trong Admin, hệ thống sẽ tự điền sẵn toàn bộ cấu hình của Preset này mà không cần bấm chọn lại.',
  },
  presetApplyCompress: {
    title: 'Áp dụng cấu hình Nén & Resize',
    text: 'Bật mục này nếu muốn Preset tự đổi định dạng (JPEG/WebP/PNG), mức nén và kích thước ảnh/PDF. Tắt nếu Preset chỉ dùng để điền chữ Metadata.',
  },
  presetApplySeo: {
    title: 'Áp dụng Đổi tên file SEO',
    text: 'Bật mục này nếu muốn Preset tự động bật/tắt tính năng đổi tên file không dấu và điền sẵn tiền tố / hậu tố SEO.',
  },
  presetApplyMetadata: {
    title: 'Áp dụng Metadata & GPS',
    text: 'Bật mục này để Preset tự điền thông tin tác giả, từ khóa, bản quyền và tọa độ GPS vào ảnh. Các ô để trống như Tiêu đề sẽ không xóa tiêu đề riêng của từng ảnh.',
  },
  presetApplyWatermark: {
    title: 'Áp dụng Đóng dấu Logo / Watermark',
    text: 'Bật mục này để Preset tự động đóng dấu Logo thương hiệu (PNG trong suốt) hoặc chữ bản quyền với đúng vị trí, kích thước và độ mờ đã cài sẵn.',
  },

  // Batch Export & Selective Download
  batchExport: {
    title: 'Xuất hàng loạt & Chọn file muốn tải',
    text: 'Tải tất cả dạng ZIP gom toàn bộ file vào 1 gói nén duy nhất. Chọn file muốn tải mở bảng xem trước để bạn tích chọn đúng những ảnh/PDF cần lấy: chọn 1 file sẽ tải thẳng file đó, chọn từ 2 file trở lên sẽ tự động đóng gói thành 1 file ZIP.',
  },

  // Batch SEO Rename
  seoRename: {
    title: 'Chuẩn hóa tên file SEO',
    text: 'Tự bỏ dấu tiếng Việt, đổi sang chữ thường và nối bằng dấu gạch ngang (-), giúp Google hiểu nội dung ảnh tốt hơn. VD: "Ảnh Phòng Khách 01.PNG" → "anh-phong-khach-01.webp".',
  },
  seoPrefix: {
    title: 'Tiền tố SEO (Prefix)',
    text: 'Từ khóa đứng đầu tên file xuất ra (VD: "biet-thu-q2" → "biet-thu-q2-01.webp"). Nếu để trống, hệ thống sẽ giữ nguyên tên file gốc và chỉ bỏ dấu.',
  },
  seoSuffix: {
    title: 'Hậu tố SEO (Suffix)',
    text: 'Từ khóa gắn thêm vào cuối tên file trước đuôi mở rộng (VD: "web" hoặc "2026" → "...-2026.webp"). Có thể để trống nếu không cần.',
  },
  seoKeepOriginal: {
    title: 'Giữ tên gốc sau tiền tố',
    text: 'Thay vì đánh số 01, 02 sau tiền tố, hệ thống sẽ ghép tên file gốc không dấu vào sau tiền tố (VD: "du-an-phong-khach.webp").',
  },

  // Image Compression & Resize
  imageFormat: {
    title: 'Định dạng xuất ảnh',
    text: 'WebP nhẹ nhất (tối ưu tốc độ web, giữ nền trong suốt, có XMP VP8X). JPEG phổ biến nhất (tự tô nền trắng nếu ảnh trong suốt, có XMP + EXIF GPS). PNG nét tuyệt đối không nén mất nét (có XMP iTXt) nhưng dung lượng lớn hơn.',
  },
  imageQuality: {
    title: 'Chất lượng nén (1–100%)',
    text: 'Số càng thấp file càng nhẹ nhưng dễ mờ/vỡ hạt. Mức 80–85% là tối ưu nhất: giảm 60–80% dung lượng mà mắt thường gần như không phân biệt được với ảnh gốc.',
  },
  resizeMode: {
    title: 'Chế độ thay đổi kích thước (Resize)',
    text: 'Thu nhỏ kích thước điểm ảnh (pixel) để file nhẹ đi đáng kể. Đăng website khuyên dùng "Giới hạn chiều rộng tối đa" (1600px hoặc 1920px): ảnh lớn tự thu gọn, ảnh nhỏ giữ nguyên không bị phóng vỡ.',
  },
  aspectLock: {
    title: 'Khóa tỉ lệ khung hình',
    text: 'Khi khóa, bạn chỉ cần nhập Chiều rộng hoặc Chiều cao, chiều còn lại sẽ tự tính đúng tỉ lệ ảnh gốc để ảnh không bị bóp méo.',
  },
  resizePresets: {
    title: 'Kích thước & Tỉ lệ mẫu nhanh',
    text: 'Chọn nhanh các khung kích thước chuẩn phổ biến cho Website (16:9, 16:10, 4:3, OG 1200×630) hoặc Mạng xã hội (1:1, 4:5, 9:16). Khi khác tỉ lệ gốc, ảnh sẽ tự cắt giữa cân đối để không bị kéo méo.',
  },
  fitMode: {
    title: 'Kiểu khớp khung khi đổi tỉ lệ',
    text: 'Cắt giữa (Cover): lấp đầy khung mới, tự cắt đều phần thừa ở viền, không méo ảnh (khuyên dùng). Giữ đủ ảnh (Contain): hiển thị trọn vẹn ảnh gốc và chừa viền trống (trắng với JPEG, trong suốt với WebP/PNG). Kéo giãn (Stretch): ép đúng kích thước W×H.',
  },
  stripMetadata: {
    title: 'Ảnh/PDF sạch (Xóa toàn bộ EXIF · XMP · C2PA · GPS)',
    text: 'Khi bật, ảnh xuất ra được mã hóa lại hoàn toàn sạch sẽ — xóa trắng mọi dữ liệu ẩn trong file như tên máy ảnh/điện thoại, ngày giờ chụp, tọa độ GPS thật, thẻ XMP/IPTC cũ và chữ ký nguồn gốc C2PA của công cụ AI.',
  },
  cropTool: {
    title: 'Cắt khung (Crop) & Xoay / Lật ảnh',
    text: 'Mở khung cắt tương tác để kéo chọn vùng ảnh muốn giữ lại (cắt tự do hoặc khóa đúng tỉ lệ 16:9, 1:1, 4:5, 9:16...), cắt gọn viền/góc thừa, xoay trái/phải 90° hoặc lật ngang/dọc mà không giảm nét vùng ảnh chính.',
  },
  watermarkSection: {
    title: 'Đóng dấu Logo / Watermark thương hiệu',
    text: 'Tự động đóng dấu Logo PNG trong suốt hoặc dòng chữ bản quyền lên ảnh xuất ra để bảo vệ ảnh công trình, phối cảnh hoặc sản phẩm khi gửi khách hàng và đăng website.',
  },
  wmMode: {
    title: 'Chế độ Đóng dấu',
    text: 'Logo ảnh: chèn file logo PNG/WebP/SVG trong suốt vào 1 vị trí. Chữ bản quyền: ghi dòng chữ thương hiệu có bóng đổ nhẹ dễ đọc. Lặp chéo toàn ảnh (Tile): phủ đều logo/chữ nghiêng khắp ảnh để chống sao chép ảnh bản nháp.',
  },
  wmLogo: {
    title: 'File Logo (PNG / WebP / SVG trong suốt)',
    text: 'Nên dùng logo nền trong suốt (PNG hoặc SVG). Hệ thống tự tối ưu gọn nhẹ dưới 600px để lưu được luôn vào Preset Admin trên Firebase.',
  },
  wmText: {
    title: 'Nội dung chữ Watermark',
    text: 'Nhập tên thương hiệu, website hoặc thông báo bản quyền (VD: "© PH_47 DESIGN · ph47design.com"). Hệ thống tự thêm bóng mờ nhẹ để chữ rõ trên cả nền sáng và tối.',
  },
  wmPosition: {
    title: 'Kéo thả & Căn vị trí Watermark',
    text: 'Kéo thả trực tiếp Logo hoặc Chữ đến bất kỳ vị trí nào trên khung ảnh (tự hít giữa khung khi đi qua tâm), kéo chấm góc dưới-phải của khung dấu để phóng to/thu nhỏ trực tiếp, hoặc bấm nhanh các nút góc để căn chuẩn.',
  },
  wmScale: {
    title: 'Kích thước Watermark (% chiều rộng ảnh)',
    text: 'Tỉ lệ chiều rộng của logo/chữ so với chiều rộng ảnh xuất ra. Khuyên dùng 14%–22% để logo vừa tinh tế vừa đủ nhận diện.',
  },
  wmOpacity: {
    title: 'Độ rõ / Độ mờ (Opacity)',
    text: 'Mức hiển thị của dấu bản quyền từ 10% (rất mờ tinh tế) đến 100% (đậm rõ hoàn toàn). Mức đẹp cho ảnh phối cảnh thường là 45%–65% (hoặc 18%–30% cho kiểu lặp chéo).',
  },
  wmMargin: {
    title: 'Khoảng cách mép ảnh (Margin)',
    text: 'Khoảng đệm giữa logo/chữ với cạnh ngoài bức ảnh (tính theo % cạnh ngắn), giúp logo không dính sát viền.',
  },
  wmRadius: {
    title: 'Bo tròn góc ảnh Logo (0–50%)',
    text: 'Làm mềm góc ảnh logo từ vuông góc (0%), bo góc nhẹ (15–28%) cho tới bo tròn hoàn toàn (50% — ảnh logo vuông sẽ thành hình tròn gọn đẹp, ảnh chữ nhật thành dạng viên thuốc).',
  },

  // PDF Compression
  pdfDpi: {
    title: 'Độ phân giải render PDF (DPI)',
    text: 'Độ nét khi chuyển mỗi trang PDF thành ảnh. 72–100 DPI siêu nhẹ chỉ để xem nhanh; 120 DPI cân bằng để gửi Zalo/Email; 150 DPI để in văn phòng; 300 DPI cho in ấn sắc nét.',
  },
  pdfQuality: {
    title: 'Chất lượng JPEG mỗi trang PDF',
    text: 'Mức nén ảnh cho từng trang trong file PDF mới. Khuyên dùng 65–75% để chữ vẫn rõ ràng mà dung lượng giảm mạnh.',
  },

  // Metadata Toolbar & Estimate
  estimateStrip: {
    title: 'Ước tính dung lượng đầu ra',
    text: 'So sánh dung lượng trước và sau khi nén. Màu xanh là file nhẹ hơn bản gốc; màu cam cảnh báo file đầu ra đang nặng hơn bản gốc (hãy giảm chất lượng hoặc đổi sang WebP/JPEG).',
  },
  presetBar: {
    title: 'Mẫu cài đặt nhanh (Preset)',
    text: 'Lưu lại bộ thông số nén, đổi tên và thông tin tác giả/bản quyền hay dùng để lần sau chỉ cần chọn 1 lần là điền xong toàn bộ.',
  },

  // 16 Photoshop XMP Metadata Fields + GPS
  mTitle: {
    title: 'Tiêu đề tài liệu (Document Title)',
    text: 'Tên chính thức của ảnh hoặc tài liệu PDF. Hiển thị trong Photoshop (File → File Info), Windows/macOS Properties và giúp tìm kiếm file dễ dàng.',
  },
  mAuthor: {
    title: 'Tác giả (Author / Creator)',
    text: 'Tên cá nhân, kiến trúc sư, nhiếp ảnh gia hoặc công ty sở hữu tác phẩm. Nếu có nhiều tác giả, ngăn cách bằng dấu chấm phẩy (;) hoặc dấu phẩy (,).',
  },
  mAuthorTitle: {
    title: 'Chức danh tác giả (Author Title)',
    text: 'Vai trò hoặc nghề nghiệp của tác giả (VD: Kiến trúc sư chủ trì, Nhiếp ảnh gia, Design Studio).',
  },
  mDesc: {
    title: 'Mô tả (Description / Caption)',
    text: 'Chú thích ngắn mô tả nội dung bức ảnh (không gian, vật liệu, sản phẩm, bối cảnh...). Với PDF, mục này được lưu vào trường Subject.',
  },
  rating: {
    title: 'Đánh giá sao (Rating)',
    text: 'Chấm điểm từ 1 đến 5 sao theo chuẩn Adobe XMP — giúp lọc nhanh những ảnh đẹp nhất trong Adobe Bridge, Lightroom, Photoshop và Windows Explorer.',
  },
  mDescWriter: {
    title: 'Người viết mô tả (Description Writer)',
    text: 'Tên người biên tập hoặc nhập thông tin mô tả cho file ảnh (thường dùng trong quy trình làm việc nhóm/báo chí).',
  },
  mKeywords: {
    title: 'Từ khóa (Keywords / Tags)',
    text: 'Các từ khóa chính liên quan tới ảnh, cách nhau bằng dấu ; hoặc , — giúp tra cứu nhanh trong kho ảnh và bổ trợ ngữ cảnh SEO.',
  },
  mCopyrightStatus: {
    title: 'Trạng thái bản quyền',
    text: 'Khai báo quyền sử dụng ảnh: Copyrighted (được bảo hộ bản quyền), Public Domain (công cộng, dùng tự do), hoặc Unknown (chưa khai báo).',
  },
  mDate: {
    title: 'Ngày tạo (Date Created)',
    text: 'Ngày chụp ảnh hoặc ngày hoàn thiện thiết kế, ghi vào chuẩn DateCreated của Photoshop. (Trong Preset Admin: để trống sẽ tự lấy ngày hôm nay).',
  },
  mCopyright: {
    title: 'Thông báo bản quyền (Copyright Notice)',
    text: 'Dòng thông báo quyền sở hữu hiển thị khi mở File Info (VD: "© 2026 Tên Công Ty. All rights reserved.").',
  },
  mCopyrightURL: {
    title: 'URL thông tin bản quyền',
    text: 'Đường dẫn website chính thức của tác giả/công ty hoặc trang quy định bản quyền sử dụng hình ảnh.',
  },
  mCredit: {
    title: 'Nguồn cấp (Credit)',
    text: 'Tên thương hiệu hoặc đơn vị cần được ghi nhận nguồn (Photo credit) khi ảnh được đăng tải lại trên báo chí, mạng xã hội.',
  },
  mSource: {
    title: 'Nguồn ảnh (Source)',
    text: 'Nguồn gốc tạo ra file ảnh (VD: Chụp thực tế công trình, Render 3D nội bộ, Studio...).',
  },
  mCity: {
    title: 'Thành phố (City)',
    text: 'Tên tỉnh / thành phố nơi chụp ảnh hoặc địa điểm công trình — hỗ trợ phân loại ảnh và SEO địa phương (Local SEO).',
  },
  mCountry: {
    title: 'Quốc gia (Country)',
    text: 'Tên quốc gia gắn với địa điểm chụp ảnh hoặc trụ sở thương hiệu (VD: Việt Nam).',
  },
  mJob: {
    title: 'Mã công việc (Job Identifier)',
    text: 'Mã dự án, tên chiến dịch hoặc mã hồ sơ khách hàng (lưu vào TransmissionReference của Photoshop) giúp đội ngũ đối chiếu hồ sơ nhanh.',
  },
  gpsSection: {
    title: 'Tọa độ GPS (Geotag SEO)',
    text: 'Gắn trực tiếp kinh độ & vĩ độ vào file ảnh (EXIF GPS trên JPEG và XMP GPS trên JPEG/WebP/PNG), giúp Google Maps và công cụ SEO Local nhận diện đúng vị trí công trình / cửa hàng.',
  },
  gpsPaste: {
    title: 'Cách lấy tọa độ trên Google Maps',
    text: 'Mở Google Maps → chuột phải vào vị trí muốn gắn → nhấn vào dãy số tọa độ đầu tiên để copy → dán vào ô này, hệ thống sẽ tự tách thành Vĩ độ và Kinh độ.',
  },
  gpsLat: {
    title: 'Vĩ độ (Latitude)',
    text: 'Tọa độ Bắc – Nam dạng số thập phân từ -90 đến 90 (VD: TP.HCM khoảng 10.776889, Hà Nội khoảng 21.028511).',
  },
  gpsLng: {
    title: 'Kinh độ (Longitude)',
    text: 'Tọa độ Đông – Tây dạng số thập phân từ -180 đến 180 (VD: TP.HCM khoảng 106.700806, Hà Nội khoảng 105.854167).',
  },
}
