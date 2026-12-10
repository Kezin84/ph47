/**
 * Curated Architectural Luxury Color Templates & Font Pairings for PH47 DESIGN
 * Pure JS — shared identically across Vue Frontend, Live Preview, Three.js, and Cloudflare Edge SSR Worker.
 */

export const DEFAULT_THEME_ID = 'limestone-atelier'
export const DEFAULT_FONT_PRESET_ID = 'editorial-luxury'

export const FONT_PRESETS = [
  {
    id: 'editorial-luxury',
    name: 'Editorial Luxury (Mặc định)',
    style: 'Sang trọng Đương đại',
    desc: 'Playfair Display kết hợp Manrope — cân bằng nét cổ điển thanh lịch và sự mạch lạc kiến trúc.',
    display: "'Playfair Display', Georgia, 'Times New Roman', serif",
    sans: "'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    googleFontsUrl: '', // Already loaded in index.html
  },
  {
    id: 'royal-classic',
    name: 'Royal Classic',
    style: 'Hoàng gia Cổ điển',
    desc: 'Cormorant Garamond kết hợp Be Vietnam Pro — nét serif thanh mảnh quý tộc, cực hợp biệt thự tân cổ điển.',
    display: "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
    sans: "'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&display=swap',
  },
  {
    id: 'modern-architect',
    name: 'Modern Architect',
    style: 'Hiện đại Sắc nét',
    desc: 'Be Vietnam Pro kết hợp Plus Jakarta Sans — không chân sắc cạnh, hiện đại kiểu studio kiến trúc đương đại.',
    display: "'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    sans: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
  },
  {
    id: 'atelier-serif',
    name: 'Atelier Editorial',
    style: 'Tạp chí Nội thất',
    desc: 'Lora kết hợp Manrope — chữ serif mềm mại, ấm cúng, tôn cảm xúc vật liệu gỗ – đá.',
    display: "'Lora', Georgia, 'Times New Roman', serif",
    sans: "'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;0,700;1,500&display=swap',
  },
]

export const SITE_THEMES = [
  {
    id: 'limestone-atelier',
    name: 'Limestone Atelier',
    tag: 'Quiet Luxury · Mặc định',
    desc: 'Kem đá vôi ấm, xám Greige, Navy kiến trúc và đồng Champagne — chuẩn mực tinh tế, hài hòa nhất với logo PH47.',
    isDark: false,
    swatches: ['#F4F0E8', '#EAE4DA', '#142030', '#B88E5C'],
    vars: {
      '--bg-cream': '#f4f0e8',
      '--bg-cream-alt': '#eae4da',
      '--bg-surface': '#faf7f2',
      '--bg-greige': '#dcd4c8',
      '--bg-greige-soft': '#e5ded3',
      '--navy': '#142030',
      '--navy-deep': '#0d1622',
      '--navy-soft': '#1f3047',
      '--band-dark': '#142030',
      '--band-deep': '#0d1622',
      '--btn-primary-bg': '#142030',
      '--btn-primary-ink': '#f4f0e8',
      '--bronze': '#b88e5c',
      '--bronze-light': '#d4b082',
      '--bronze-bright': '#e5c99f',
      '--bronze-grad': 'linear-gradient(135deg, #d8b588 0%, #b48857 52%, #8d6840 100%)',
      '--taupe': '#73573d',
      '--taupe-dark': '#543e2b',
      '--ink': '#1b2027',
      '--ink-muted': '#5a544c',
      '--ink-subtle': '#847c72',
      '--ink-on-dark': '#f4f0e8',
      '--ink-on-dark-muted': '#c8c0b4',
      '--border': 'rgba(20, 32, 48, 0.11)',
      '--border-strong': 'rgba(20, 32, 48, 0.2)',
      '--border-bronze': 'rgba(184, 142, 92, 0.38)',
      '--border-dark': 'rgba(212, 176, 130, 0.2)',
      '--header-bg': 'rgba(244, 240, 232, 0.96)',
      '--header-top-grad': 'linear-gradient(180deg, rgba(13, 22, 34, 0.72) 0%, rgba(13, 22, 34, 0) 100%)',
      '--hero-scrim': 'radial-gradient(circle at 76% 48%, rgba(184, 142, 92, 0.14) 0%, transparent 46%), linear-gradient(104deg, rgba(10, 17, 27, 0.96) 0%, rgba(14, 23, 36, 0.88) 46%, rgba(16, 26, 40, 0.56) 100%)',
      '--metrics-bg': 'rgba(250, 247, 242, 0.92)',
      '--sec-cream-bg': 'rgba(244, 240, 232, 0.62)',
      '--sec-greige-bg': 'rgba(234, 228, 218, 0.68)',
      '--card-bg': 'rgba(250, 247, 242, 0.96)',
      '--process-card-bg': 'rgba(13, 22, 34, 0.78)',
      '--cta-band-bg': 'rgba(234, 228, 218, 0.86)',
      '--badge-bg': 'rgba(13, 22, 34, 0.88)',
    },
    three: {
      heroGold: '#dfbc8c',
      heroBronze: '#b68a58',
      heroGlow: '#ffe2b3',
      heroParticle: '#d4aa7d',
      lightAccent: '#8e6b46',
      lightStruct: '#1a2a3e',
    },
  },
  {
    id: 'royal-obsidian',
    name: 'Royal Obsidian & 24K Gold',
    tag: 'Hoàng Gia · Nền Tối Siêu Sang',
    desc: 'Đen Obsidian quyền lực kết hợp ánh vàng Hoàng gia 24K — phong cách penthouse, biệt thự triệu đô & showroom xa xỉ.',
    isDark: true,
    swatches: ['#0C0D10', '#171A21', '#D4AF37', '#F5F2EB'],
    vars: {
      '--bg-cream': '#0c0d10',
      '--bg-cream-alt': '#13151b',
      '--bg-surface': '#191c24',
      '--bg-greige': '#232732',
      '--bg-greige-soft': '#1d212b',
      '--navy': '#f5f2eb',
      '--navy-deep': '#ffffff',
      '--navy-soft': '#dcd4c5',
      '--band-dark': '#13161e',
      '--band-deep': '#07080a',
      '--btn-primary-bg': '#d4af37',
      '--btn-primary-ink': '#0c0d10',
      '--bronze': '#d4af37',
      '--bronze-light': '#e6c766',
      '--bronze-bright': '#f5de93',
      '--bronze-grad': 'linear-gradient(135deg, #f0d37a 0%, #d4af37 52%, #a68320 100%)',
      '--taupe': '#e2c05d',
      '--taupe-dark': '#b6922c',
      '--ink': '#e9e4d9',
      '--ink-muted': '#b5aea0',
      '--ink-subtle': '#8d8679',
      '--ink-on-dark': '#f5f2eb',
      '--ink-on-dark-muted': '#beb7a9',
      '--border': 'rgba(212, 175, 55, 0.16)',
      '--border-strong': 'rgba(212, 175, 55, 0.3)',
      '--border-bronze': 'rgba(212, 175, 55, 0.48)',
      '--border-dark': 'rgba(212, 175, 55, 0.24)',
      '--header-bg': 'rgba(12, 13, 16, 0.94)',
      '--header-top-grad': 'linear-gradient(180deg, rgba(7, 8, 10, 0.82) 0%, rgba(7, 8, 10, 0) 100%)',
      '--hero-scrim': 'radial-gradient(circle at 76% 48%, rgba(212, 175, 55, 0.16) 0%, transparent 48%), linear-gradient(104deg, rgba(7, 8, 10, 0.96) 0%, rgba(12, 14, 18, 0.88) 48%, rgba(12, 14, 18, 0.62) 100%)',
      '--metrics-bg': 'rgba(20, 23, 30, 0.94)',
      '--sec-cream-bg': 'rgba(12, 13, 16, 0.78)',
      '--sec-greige-bg': 'rgba(19, 21, 27, 0.82)',
      '--card-bg': 'rgba(24, 27, 35, 0.96)',
      '--process-card-bg': 'rgba(10, 12, 16, 0.82)',
      '--cta-band-bg': 'rgba(20, 23, 30, 0.92)',
      '--badge-bg': 'rgba(7, 8, 10, 0.9)',
      '--card-shadow-hover': '0 28px 62px -12px rgba(0, 0, 0, 0.72), 0 12px 26px -6px rgba(0, 0, 0, 0.52), 0 0 32px -4px rgba(212, 175, 55, 0.34)',
      '--card-shadow-hover-sm': '0 18px 40px -10px rgba(0, 0, 0, 0.64), 0 8px 18px -6px rgba(0, 0, 0, 0.46), 0 0 24px -4px rgba(212, 175, 55, 0.28)',
      '--card-shadow-hover-dark': '0 30px 66px -12px rgba(0, 0, 0, 0.78), 0 12px 28px -6px rgba(0, 0, 0, 0.58), 0 0 36px -4px rgba(212, 175, 55, 0.38)',
      '--btn-primary-trace-deep': '#5a4210',
      '--btn-primary-trace-mid': '#9c741d',
      '--btn-primary-trace-bright': '#fff3bf',
      '--btn-primary-trace-spark': '#ffffff',
    },
    three: {
      heroGold: '#e9c85e',
      heroBronze: '#c39c2e',
      heroGlow: '#ffea9f',
      heroParticle: '#d4af37',
      lightAccent: '#d4af37',
      lightStruct: '#7a6530',
    },
  },
  {
    id: 'imperial-emerald',
    name: 'Imperial Emerald',
    tag: 'Hoàng Gia · Tân Cổ Điển',
    desc: 'Xanh Ngọc Lục Bảo sâu thẳm phối Kem Ngọc Trai và Vàng Đồng cổ — đẳng cấp biệt thự tân cổ điển & dinh thự sân vườn.',
    isDark: false,
    swatches: ['#F6F3EC', '#EBE5D8', '#0E2A22', '#C49B4E'],
    vars: {
      '--bg-cream': '#f6f3ec',
      '--bg-cream-alt': '#ebe5d8',
      '--bg-surface': '#fbf9f4',
      '--bg-greige': '#ddd6c6',
      '--bg-greige-soft': '#e6e0d2',
      '--navy': '#0e2a22',
      '--navy-deep': '#071914',
      '--navy-soft': '#1a4236',
      '--band-dark': '#0e2a22',
      '--band-deep': '#071914',
      '--btn-primary-bg': '#0e2a22',
      '--btn-primary-ink': '#f6f3ec',
      '--bronze': '#c49b4e',
      '--bronze-light': '#ddb870',
      '--bronze-bright': '#efd398',
      '--bronze-grad': 'linear-gradient(135deg, #e2be76 0%, #c49b4e 52%, #977432 100%)',
      '--taupe': '#7c612c',
      '--taupe-dark': '#5b451c',
      '--ink': '#16211d',
      '--ink-muted': '#515c56',
      '--ink-subtle': '#7b857f',
      '--ink-on-dark': '#f6f3ec',
      '--ink-on-dark-muted': '#c6cfc9',
      '--border': 'rgba(14, 42, 34, 0.12)',
      '--border-strong': 'rgba(14, 42, 34, 0.22)',
      '--border-bronze': 'rgba(196, 155, 78, 0.42)',
      '--border-dark': 'rgba(221, 184, 112, 0.22)',
      '--header-bg': 'rgba(246, 243, 236, 0.96)',
      '--header-top-grad': 'linear-gradient(180deg, rgba(7, 25, 20, 0.78) 0%, rgba(7, 25, 20, 0) 100%)',
      '--hero-scrim': 'radial-gradient(circle at 76% 48%, rgba(196, 155, 78, 0.16) 0%, transparent 46%), linear-gradient(104deg, rgba(6, 22, 17, 0.96) 0%, rgba(11, 35, 28, 0.88) 46%, rgba(14, 42, 34, 0.58) 100%)',
      '--metrics-bg': 'rgba(251, 249, 244, 0.93)',
      '--sec-cream-bg': 'rgba(246, 243, 236, 0.64)',
      '--sec-greige-bg': 'rgba(235, 229, 216, 0.7)',
      '--card-bg': 'rgba(251, 249, 244, 0.96)',
      '--process-card-bg': 'rgba(7, 25, 20, 0.8)',
      '--cta-band-bg': 'rgba(235, 229, 216, 0.88)',
      '--badge-bg': 'rgba(7, 25, 20, 0.88)',
    },
    three: {
      heroGold: '#e0ba6f',
      heroBronze: '#b88f42',
      heroGlow: '#f9e1ae',
      heroParticle: '#d4ae62',
      lightAccent: '#967638',
      lightStruct: '#143b2f',
    },
  },
  {
    id: 'palazzo-burgundy',
    name: 'Palazzo Burgundy',
    tag: 'Hoàng Tộc · Cung Điện Ý',
    desc: 'Đỏ Rượu Vang sẫm phối Kem Alabaster và Vàng Hồng Champagne — quý phái, nghệ thuật, tạo dấu ấn thượng lưu khác biệt.',
    isDark: false,
    swatches: ['#F7F2EC', '#ECE3DA', '#32101A', '#C49363'],
    vars: {
      '--bg-cream': '#f7f2ec',
      '--bg-cream-alt': '#ece3da',
      '--bg-surface': '#fcf9f5',
      '--bg-greige': '#dfd3c8',
      '--bg-greige-soft': '#e8dfd6',
      '--navy': '#32101a',
      '--navy-deep': '#1e080f',
      '--navy-soft': '#4d1b2a',
      '--band-dark': '#32101a',
      '--band-deep': '#1e080f',
      '--btn-primary-bg': '#32101a',
      '--btn-primary-ink': '#f7f2ec',
      '--bronze': '#c49363',
      '--bronze-light': '#ddb286',
      '--bronze-bright': '#f0d2b1',
      '--bronze-grad': 'linear-gradient(135deg, #e2b98e 0%, #c49363 52%, #976a3f 100%)',
      '--taupe': '#7e4e3a',
      '--taupe-dark': '#5c3626',
      '--ink': '#26181c',
      '--ink-muted': '#635156',
      '--ink-subtle': '#8d7b80',
      '--ink-on-dark': '#f7f2ec',
      '--ink-on-dark-muted': '#d6c6c9',
      '--border': 'rgba(50, 16, 26, 0.12)',
      '--border-strong': 'rgba(50, 16, 26, 0.22)',
      '--border-bronze': 'rgba(196, 147, 99, 0.4)',
      '--border-dark': 'rgba(221, 178, 134, 0.22)',
      '--header-bg': 'rgba(247, 242, 236, 0.96)',
      '--header-top-grad': 'linear-gradient(180deg, rgba(30, 8, 15, 0.78) 0%, rgba(30, 8, 15, 0) 100%)',
      '--hero-scrim': 'radial-gradient(circle at 76% 48%, rgba(196, 147, 99, 0.16) 0%, transparent 46%), linear-gradient(104deg, rgba(28, 7, 13, 0.96) 0%, rgba(44, 14, 23, 0.88) 46%, rgba(50, 16, 26, 0.58) 100%)',
      '--metrics-bg': 'rgba(252, 249, 245, 0.93)',
      '--sec-cream-bg': 'rgba(247, 242, 236, 0.64)',
      '--sec-greige-bg': 'rgba(236, 227, 218, 0.7)',
      '--card-bg': 'rgba(252, 249, 245, 0.96)',
      '--process-card-bg': 'rgba(30, 8, 15, 0.8)',
      '--cta-band-bg': 'rgba(236, 227, 218, 0.88)',
      '--badge-bg': 'rgba(30, 8, 15, 0.88)',
    },
    three: {
      heroGold: '#e3b88c',
      heroBronze: '#b58456',
      heroGlow: '#f9ddc1',
      heroParticle: '#d8ab7e',
      lightAccent: '#8e5a44',
      lightStruct: '#4a1b29',
    },
  },
  {
    id: 'royal-sapphire',
    name: 'Royal Sapphire',
    tag: 'Hoàng Gia · Xanh Sapphire',
    desc: 'Xanh Sapphire hoàng tộc sâu lắng kết hợp Vàng Champagne & Đá trắng ngà — sang trọng, tin cậy và đẳng cấp quốc tế.',
    isDark: false,
    swatches: ['#F4F4F1', '#E7E7E1', '#0F2347', '#C59D56'],
    vars: {
      '--bg-cream': '#f4f4f1',
      '--bg-cream-alt': '#e7e7e1',
      '--bg-surface': '#fbfbf9',
      '--bg-greige': '#d9dad3',
      '--bg-greige-soft': '#e3e4de',
      '--navy': '#0f2347',
      '--navy-deep': '#08152e',
      '--navy-soft': '#1c3a6e',
      '--band-dark': '#0f2347',
      '--band-deep': '#08152e',
      '--btn-primary-bg': '#0f2347',
      '--btn-primary-ink': '#f4f4f1',
      '--bronze': '#c59d56',
      '--bronze-light': '#dfbd7b',
      '--bronze-bright': '#f1d8a3',
      '--bronze-grad': 'linear-gradient(135deg, #e4c280 0%, #c59d56 52%, #977434 100%)',
      '--taupe': '#735a30',
      '--taupe-dark': '#54401f',
      '--ink': '#161f2e',
      '--ink-muted': '#515b6d',
      '--ink-subtle': '#7c8596',
      '--ink-on-dark': '#f4f4f1',
      '--ink-on-dark-muted': '#c3ccdb',
      '--border': 'rgba(15, 35, 71, 0.12)',
      '--border-strong': 'rgba(15, 35, 71, 0.22)',
      '--border-bronze': 'rgba(197, 157, 86, 0.4)',
      '--border-dark': 'rgba(223, 189, 123, 0.22)',
      '--header-bg': 'rgba(244, 244, 241, 0.96)',
      '--header-top-grad': 'linear-gradient(180deg, rgba(8, 21, 46, 0.78) 0%, rgba(8, 21, 46, 0) 100%)',
      '--hero-scrim': 'radial-gradient(circle at 76% 48%, rgba(197, 157, 86, 0.16) 0%, transparent 46%), linear-gradient(104deg, rgba(7, 18, 40, 0.96) 0%, rgba(13, 31, 65, 0.88) 46%, rgba(15, 35, 71, 0.56) 100%)',
      '--metrics-bg': 'rgba(251, 251, 249, 0.93)',
      '--sec-cream-bg': 'rgba(244, 244, 241, 0.64)',
      '--sec-greige-bg': 'rgba(231, 231, 225, 0.7)',
      '--card-bg': 'rgba(251, 251, 249, 0.96)',
      '--process-card-bg': 'rgba(8, 21, 46, 0.8)',
      '--cta-band-bg': 'rgba(231, 231, 225, 0.88)',
      '--badge-bg': 'rgba(8, 21, 46, 0.88)',
    },
    three: {
      heroGold: '#e4c280',
      heroBronze: '#b88f49',
      heroGlow: '#fae3b4',
      heroParticle: '#d8b46d',
      lightAccent: '#8e6f3a',
      lightStruct: '#173466',
    },
  },
  {
    id: 'carrara-architect',
    name: 'Carrara Architect',
    tag: 'Hiện Đại · Tối Giản Gallery',
    desc: 'Trắng Cẩm Thạch Carrara, Xám đá lạnh và Đen Titan sắc nét — phong cách triển lãm kiến trúc đương đại & nhà phố hiện đại.',
    isDark: false,
    swatches: ['#F8F8F6', '#ECECE8', '#141517', '#8F8374'],
    vars: {
      '--bg-cream': '#f8f8f6',
      '--bg-cream-alt': '#efefe9',
      '--bg-surface': '#ffffff',
      '--bg-greige': '#e1e0da',
      '--bg-greige-soft': '#eae9e3',
      '--navy': '#141517',
      '--navy-deep': '#0a0b0d',
      '--navy-soft': '#2b2d32',
      '--band-dark': '#141517',
      '--band-deep': '#0a0b0d',
      '--btn-primary-bg': '#141517',
      '--btn-primary-ink': '#f8f8f6',
      '--bronze': '#8f8374',
      '--bronze-light': '#b3a798',
      '--bronze-bright': '#d4cabd',
      '--bronze-grad': 'linear-gradient(135deg, #bfb3a4 0%, #8f8374 52%, #685f53 100%)',
      '--taupe': '#5e554a',
      '--taupe-dark': '#403a32',
      '--ink': '#18191c',
      '--ink-muted': '#5b5c60',
      '--ink-subtle': '#86878c',
      '--ink-on-dark': '#f8f8f6',
      '--ink-on-dark-muted': '#c4c5c8',
      '--border': 'rgba(20, 21, 23, 0.1)',
      '--border-strong': 'rgba(20, 21, 23, 0.2)',
      '--border-bronze': 'rgba(143, 131, 116, 0.38)',
      '--border-dark': 'rgba(212, 202, 189, 0.2)',
      '--header-bg': 'rgba(248, 248, 246, 0.96)',
      '--header-top-grad': 'linear-gradient(180deg, rgba(10, 11, 13, 0.74) 0%, rgba(10, 11, 13, 0) 100%)',
      '--hero-scrim': 'radial-gradient(circle at 76% 48%, rgba(179, 167, 152, 0.13) 0%, transparent 46%), linear-gradient(104deg, rgba(10, 11, 13, 0.96) 0%, rgba(18, 19, 22, 0.88) 46%, rgba(20, 21, 23, 0.56) 100%)',
      '--metrics-bg': 'rgba(255, 255, 255, 0.94)',
      '--sec-cream-bg': 'rgba(248, 248, 246, 0.66)',
      '--sec-greige-bg': 'rgba(239, 239, 233, 0.72)',
      '--card-bg': 'rgba(255, 255, 255, 0.96)',
      '--process-card-bg': 'rgba(10, 11, 13, 0.8)',
      '--cta-band-bg': 'rgba(239, 239, 233, 0.9)',
      '--badge-bg': 'rgba(10, 11, 13, 0.88)',
    },
    three: {
      heroGold: '#d5cdc2',
      heroBronze: '#9e958a',
      heroGlow: '#f2ede6',
      heroParticle: '#c6beb3',
      lightAccent: '#6f675d',
      lightStruct: '#1f2124',
    },
  },
  {
    id: 'walnut-brass',
    name: 'Walnut & Brushed Brass',
    tag: 'Nội Thất · Gỗ Óc Chó & Đồng',
    desc: 'Nâu Gỗ Óc Chó trầm ấm, Kem cát Travertine và Đồng ánh kim, tôn vật liệu tự nhiên, lý tưởng cho thiết kế kiến trúc nhà ở và nội thất.',
    isDark: false,
    swatches: ['#F5EFE6', '#E8DDD0', '#241812', '#C58B4B'],
    vars: {
      '--bg-cream': '#f5efe6',
      '--bg-cream-alt': '#e8ddd0',
      '--bg-surface': '#fcf8f2',
      '--bg-greige': '#dbcbbd',
      '--bg-greige-soft': '#e5d8ca',
      '--navy': '#241812',
      '--navy-deep': '#160e0a',
      '--navy-soft': '#3b281f',
      '--band-dark': '#241812',
      '--band-deep': '#160e0a',
      '--btn-primary-bg': '#241812',
      '--btn-primary-ink': '#f5efe6',
      '--bronze': '#c58b4b',
      '--bronze-light': '#ddaa70',
      '--bronze-bright': '#eecaa0',
      '--bronze-grad': 'linear-gradient(135deg, #e2b178 0%, #c58b4b 52%, #97642d 100%)',
      '--taupe': '#7c512a',
      '--taupe-dark': '#5b391c',
      '--ink': '#231b16',
      '--ink-muted': '#615349',
      '--ink-subtle': '#8a7a6e',
      '--ink-on-dark': '#f5efe6',
      '--ink-on-dark-muted': '#d3c5b8',
      '--border': 'rgba(36, 24, 18, 0.12)',
      '--border-strong': 'rgba(36, 24, 18, 0.22)',
      '--border-bronze': 'rgba(197, 139, 75, 0.42)',
      '--border-dark': 'rgba(221, 170, 112, 0.22)',
      '--header-bg': 'rgba(245, 239, 230, 0.96)',
      '--header-top-grad': 'linear-gradient(180deg, rgba(22, 14, 10, 0.78) 0%, rgba(22, 14, 10, 0) 100%)',
      '--hero-scrim': 'radial-gradient(circle at 76% 48%, rgba(197, 139, 75, 0.16) 0%, transparent 46%), linear-gradient(104deg, rgba(20, 12, 8, 0.96) 0%, rgba(34, 22, 16, 0.88) 46%, rgba(36, 24, 18, 0.56) 100%)',
      '--metrics-bg': 'rgba(252, 248, 242, 0.93)',
      '--sec-cream-bg': 'rgba(245, 239, 230, 0.64)',
      '--sec-greige-bg': 'rgba(232, 221, 208, 0.7)',
      '--card-bg': 'rgba(252, 248, 242, 0.96)',
      '--process-card-bg': 'rgba(22, 14, 10, 0.8)',
      '--cta-band-bg': 'rgba(232, 221, 208, 0.88)',
      '--badge-bg': 'rgba(22, 14, 10, 0.88)',
    },
    three: {
      heroGold: '#e4b37a',
      heroBronze: '#ba7e3f',
      heroGlow: '#f9d8ae',
      heroParticle: '#d8a264',
      lightAccent: '#8c5c32',
      lightStruct: '#2d1e16',
    },
  },
  {
    id: 'concrete-noir',
    name: 'Graphite Industrial',
    tag: 'Xây Dựng · Bê Tông & Đồng Đỏ',
    desc: 'Xám bê tông kiến trúc, Thép Graphite và Đồng đỏ ấm — mạnh mẽ, hiện đại, nổi bật bản lĩnh nhà thầu kiến trúc & xây dựng.',
    isDark: false,
    swatches: ['#F1F0EE', '#E4E2DE', '#1E2328', '#B86B43'],
    vars: {
      '--bg-cream': '#f1f0ee',
      '--bg-cream-alt': '#e4e2de',
      '--bg-surface': '#faf9f7',
      '--bg-greige': '#d6d4cf',
      '--bg-greige-soft': '#e0ded9',
      '--navy': '#1e2328',
      '--navy-deep': '#121519',
      '--navy-soft': '#313941',
      '--band-dark': '#1e2328',
      '--band-deep': '#121519',
      '--btn-primary-bg': '#1e2328',
      '--btn-primary-ink': '#f1f0ee',
      '--bronze': '#b86b43',
      '--bronze-light': '#d18a64',
      '--bronze-bright': '#e7ae8f',
      '--bronze-grad': 'linear-gradient(135deg, #d7916c 0%, #b86b43 52%, #8b4c2b 100%)',
      '--taupe': '#7d462b',
      '--taupe-dark': '#5c321d',
      '--ink': '#1c2024',
      '--ink-muted': '#555b62',
      '--ink-subtle': '#7f868d',
      '--ink-on-dark': '#f1f0ee',
      '--ink-on-dark-muted': '#c3c8ce',
      '--border': 'rgba(30, 35, 40, 0.12)',
      '--border-strong': 'rgba(30, 35, 40, 0.22)',
      '--border-bronze': 'rgba(184, 107, 67, 0.4)',
      '--border-dark': 'rgba(209, 138, 100, 0.22)',
      '--header-bg': 'rgba(241, 240, 238, 0.96)',
      '--header-top-grad': 'linear-gradient(180deg, rgba(18, 21, 25, 0.76) 0%, rgba(18, 21, 25, 0) 100%)',
      '--hero-scrim': 'radial-gradient(circle at 76% 48%, rgba(184, 107, 67, 0.15) 0%, transparent 46%), linear-gradient(104deg, rgba(16, 19, 23, 0.96) 0%, rgba(28, 33, 38, 0.88) 46%, rgba(30, 35, 40, 0.56) 100%)',
      '--metrics-bg': 'rgba(250, 249, 247, 0.93)',
      '--sec-cream-bg': 'rgba(241, 240, 238, 0.64)',
      '--sec-greige-bg': 'rgba(228, 226, 222, 0.72)',
      '--card-bg': 'rgba(250, 249, 247, 0.96)',
      '--process-card-bg': 'rgba(18, 21, 25, 0.8)',
      '--cta-band-bg': 'rgba(228, 226, 222, 0.88)',
      '--badge-bg': 'rgba(18, 21, 25, 0.88)',
    },
    three: {
      heroGold: '#dc9670',
      heroBronze: '#b4653d',
      heroGlow: '#f5c2a6',
      heroParticle: '#cf865f',
      lightAccent: '#8c5335',
      lightStruct: '#262d34',
    },
  },
]

function parseHex(hex) {
  const clean = String(hex || '').trim().replace(/^#/, '')
  if (!/^[0-9a-f]{6}$/i.test(clean)) return null
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  }
}

function toHex({ r, g, b }) {
  const c = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
  return `#${c(r)}${c(g)}${c(b)}`
}

function mixRgb(rgb, target, amount) {
  return {
    r: rgb.r + (target.r - rgb.r) * amount,
    g: rgb.g + (target.g - rgb.g) * amount,
    b: rgb.b + (target.b - rgb.b) * amount,
  }
}

export function getThemeById(themeId) {
  return SITE_THEMES.find((t) => t.id === themeId) || SITE_THEMES[0]
}

export function getFontPresetById(fontId) {
  return FONT_PRESETS.find((f) => f.id === fontId) || FONT_PRESETS[0]
}

export function resolveThemeConfig(settings = {}) {
  const base = getThemeById(settings?.themeId || DEFAULT_THEME_ID)
  const font = getFontPresetById(settings?.fontPreset || DEFAULT_FONT_PRESET_ID)
  const vars = {
    ...base.vars,
    '--font-display': font.display,
    '--font-sans': font.sans,
  }
  const three = { ...base.three }

  const customRgb = parseHex(settings?.customAccent)
  if (customRgb) {
    const mainHex = toHex(customRgb)
    const lightHex = toHex(mixRgb(customRgb, { r: 255, g: 255, b: 255 }, 0.25))
    const brightHex = toHex(mixRgb(customRgb, { r: 255, g: 255, b: 255 }, 0.45))
    const darkHex = toHex(mixRgb(customRgb, { r: 0, g: 0, b: 0 }, 0.28))
    const deepHex = toHex(mixRgb(customRgb, { r: 0, g: 0, b: 0 }, 0.45))

    vars['--bronze'] = mainHex
    vars['--bronze-light'] = lightHex
    vars['--bronze-bright'] = brightHex
    vars['--bronze-grad'] = `linear-gradient(135deg, ${lightHex} 0%, ${mainHex} 52%, ${darkHex} 100%)`
    vars['--border-bronze'] = `rgba(${customRgb.r}, ${customRgb.g}, ${customRgb.b}, 0.44)`
    vars['--card-shadow-hover'] = base.isDark
      ? `0 28px 62px -12px rgba(0, 0, 0, 0.72), 0 12px 26px -6px rgba(0, 0, 0, 0.52), 0 0 32px -4px rgba(${customRgb.r}, ${customRgb.g}, ${customRgb.b}, 0.36)`
      : `0 26px 58px -14px rgba(13, 22, 34, 0.28), 0 12px 24px -8px rgba(13, 22, 34, 0.16), 0 0 26px -4px rgba(${customRgb.r}, ${customRgb.g}, ${customRgb.b}, 0.28)`
    vars['--card-shadow-hover-sm'] = base.isDark
      ? `0 18px 40px -10px rgba(0, 0, 0, 0.64), 0 8px 18px -6px rgba(0, 0, 0, 0.46), 0 0 24px -4px rgba(${customRgb.r}, ${customRgb.g}, ${customRgb.b}, 0.3)`
      : `0 18px 38px -10px rgba(13, 22, 34, 0.22), 0 8px 16px -6px rgba(13, 22, 34, 0.14), 0 0 20px -4px rgba(${customRgb.r}, ${customRgb.g}, ${customRgb.b}, 0.24)`
    vars['--card-shadow-hover-dark'] = `0 28px 62px -12px rgba(0, 0, 0, 0.66), 0 12px 26px -6px rgba(0, 0, 0, 0.46), 0 0 34px -4px rgba(${customRgb.r}, ${customRgb.g}, ${customRgb.b}, 0.36)`
    vars['--taupe'] = base.isDark ? lightHex : darkHex
    vars['--taupe-dark'] = base.isDark ? mainHex : deepHex
    if (base.isDark) {
      vars['--btn-primary-bg'] = mainHex
    }

    three.heroGold = lightHex
    three.heroBronze = mainHex
    three.heroGlow = brightHex
    three.heroParticle = lightHex
    three.lightAccent = base.isDark ? mainHex : darkHex
  }

  return {
    id: base.id,
    name: base.name,
    isDark: base.isDark,
    font,
    vars,
    three,
  }
}

export function buildThemeStyleCss(settings = {}) {
  const resolved = resolveThemeConfig(settings)
  const decls = Object.entries(resolved.vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')
  return `:root[data-site-theme="active"] {\n${decls}\n}`
}
