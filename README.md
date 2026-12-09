# PH_47 DESIGN — Website Kiến trúc, Nội thất & Sản phẩm May đo (Chuẩn SEO & GEO)

Website kết hợp **Portfolio Dự án Kiến trúc + Danh mục Sản phẩm Nội thất May đo + Blog SEO/GEO 100/100 + Admin Upload Ảnh WebP**.

## Tech Stack
- **Frontend:** Vue 3 + Vite + Vue Router
- **Database & Auth:** Firebase (`ph47-a39c8` — Realtime Database `asia-southeast1`, Email/Password Auth)
- **Analytics:** Google Analytics 4 (`G-HCYFJEY5JE`)
- **Upload ảnh WebP:** Tự động nén & chuyển đổi sang WebP ngay trên trình duyệt Admin (`< 220KB`), lưu vào Firebase RTDB `/media/{id}` và phục vụ dưới dạng URL tĩnh cache Edge `/media/{id}.webp` (hoạt động miễn phí 100% không cần nâng gói Firebase Blaze, hỗ trợ chuẩn `og:image`, JSON-LD và Sitemap `<image:image>`).
- **Edge SSR & SEO/GEO:** Cloudflare Worker (`worker/index.js` với `HTMLRewriter`) — bơm HTML thật + Meta + Canonical + JSON-LD cho Googlebot & AI Crawlers, kèm động `/robots.txt`, `/sitemap_index.xml`, `/*-sitemap.xml`, `/llms.txt` và `/llms-full.txt`.

## Thiết lập lần đầu (3 phút)

### 1. Bật Admin Auth & Rules trên Firebase Console (`ph47-a39c8`)
1. Vào **Authentication → Sign-in method → Email/Password** → bật **Enable**.
2. Vào **Authentication → Users → Add user** → tạo 1 tài khoản Email & Mật khẩu cho Admin.
3. Vào **Realtime Database → Rules** → dán nội dung file [`database.rules.json`](./database.rules.json) rồi bấm **Publish**.

### 2. Chạy phát triển cục bộ
```bash
npm install
npm run dev
```
Truy cập `http://localhost:5173` (và `/admin` để đăng nhập quản trị).  
Lần đầu vào `/admin`, bấm nút **"Khởi tạo vào Firebase ngay"** để nạp sẵn bộ 4 Dự án, 6 Sản phẩm và 3 Bài Blog chuẩn 100/100 SEO vào Firebase RTDB.

### 3. Cấu hình Secret Cloudinary trên Cloudflare & Deploy (`*.workers.dev`)
1. Trong **Cloudflare Dashboard → Workers & Pages → `ph47-design` → Settings → Variables and Secrets → Add**:
   - Chọn **Type: Secret**
   - Variable name: `CLOUDINARY_API_SECRET`
   - Value: *(API Secret Cloudinary của bạn — không commit lên GitHub công khai)*
   *(Hoặc chạy 1 lần qua CLI: `npx wrangler secret put CLOUDINARY_API_SECRET`)*
2. Deploy:
```bash
npx wrangler login
npm run deploy
```

### 4. Khi gắn Domain chính thức sau này
- Gắn Custom Domain trong Cloudflare Workers Dashboard.
- Điền domain (VD `https://ph47design.vn`) vào mục **Admin → Cài đặt → Domain chính thức** (hoặc `SITE_ORIGIN` trong `wrangler.toml`). Toàn bộ Canonical, Sitemap XML, JSON-LD và `/llms.txt` sẽ tự động chuyển sang domain mới.
