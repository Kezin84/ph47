/**
 * PH_47 DESIGN — Architectural Feng Shui (Bát Trạch Minh Cảnh, Ngũ Hành Nạp Âm & Hà Đồ) Engine
 * Supports:
 * - Exact Gregorian Date of Birth (Day/Month/Year) adjusted by Start of Spring (Lập Xuân ~ Feb 4)
 * - Personal Character & Architectural Living Style from Date of Birth + Gender + Kua + Nạp Âm
 * - Solo homeowner OR Couple with 3 ownership roles: Primary Partner 1, Primary Partner 2, or Co-owners (50/50)
 * - Both Landed House (Villa / Townhouse) AND Apartment / Condo (Balcony + Entry Door + Floor Number Element)
 * - 6 Languages: vi, en, zh, ko, ja, de
 */

import { buildPersonalityProfile, buildCouplePersonalitySynergy } from './fengShuiPersonality.js'

const CAN_LIST = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ']
const CHI_LIST = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi']

const CAN_INTL = {
  vi: CAN_LIST,
  en: ['Geng', 'Xin', 'Ren', 'Gui', 'Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji'],
  zh: ['庚', '辛', '壬', '癸', '甲', '乙', '丙', '丁', '戊', '己'],
  ko: ['경', '신', '임', '계', '갑', '을', '병', '정', '무', '기'],
  ja: ['庚', '辛', '壬', '癸', '甲', '乙', '丙', '丁', '戊', '己'],
  de: ['Geng', 'Xin', 'Ren', 'Gui', 'Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji'],
}

const CHI_INTL = {
  vi: CHI_LIST,
  en: ['Monkey', 'Rooster', 'Dog', 'Pig', 'Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat'],
  zh: ['申', '酉', '戌', '亥', '子', '丑', '寅', '卯', '辰', '巳', '午', '未'],
  ko: ['신', '유', '술', '해', '자', '축', '인', '묘', '진', '사', '오', '미'],
  ja: ['申', '酉', '戌', '亥', '子', '丑', '寅', '卯', '辰', '巳', '午', '未'],
  de: ['Affe', 'Hahn', 'Hund', 'Schwein', 'Ratte', 'Büffel', 'Tiger', 'Hase', 'Drache', 'Schlange', 'Pferd', 'Ziege'],
}

const NAP_AM_PAIRS = [
  { el: 'kim', vi: 'Hải Trung Kim', en: 'Gold in the Sea', zh: '海中金', ko: '해중금', ja: '海中金', de: 'Meeresgold (Metall)' },
  { el: 'hoa', vi: 'Lư Trung Hỏa', en: 'Fire in the Furnace', zh: '炉中火', ko: '노중화', ja: '炉中火', de: 'Ofenfeuer (Feuer)' },
  { el: 'moc', vi: 'Đại Lâm Mộc', en: 'Great Forest Wood', zh: '大林木', ko: '대림목', ja: '大林木', de: 'Urwaldholz (Holz)' },
  { el: 'tho', vi: 'Lộ Bàng Thổ', en: 'Roadside Earth', zh: '路旁土', ko: '노방토', ja: '路傍土', de: 'Wegrand-Erde (Erde)' },
  { el: 'kim', vi: 'Kiếm Phong Kim', en: 'Sword-Edge Metal', zh: '剑锋金', ko: '검봉금', ja: '剣鋒金', de: 'Schwertmetall (Metall)' },
  { el: 'hoa', vi: 'Sơn Đầu Hỏa', en: 'Mountain-Peak Fire', zh: '山头火', ko: '산두화', ja: '山頭火', de: 'Gipfelfeuer (Feuer)' },
  { el: 'thuy', vi: 'Giản Hạ Thủy', en: 'Ravine Stream Water', zh: '涧下水', ko: '간하수', ja: '澗下水', de: 'Quellwasser (Wasser)' },
  { el: 'tho', vi: 'Thành Đầu Thổ', en: 'City-Wall Earth', zh: '城头土', ko: '성두토', ja: '城頭土', de: 'Wall-Erde (Erde)' },
  { el: 'kim', vi: 'Bạch Lạp Kim', en: 'White-Wax Metal', zh: '白蜡金', ko: '백랍금', ja: '白蠟金', de: 'Weißmetall (Metall)' },
  { el: 'moc', vi: 'Dương Liễu Mộc', en: 'Willow Wood', zh: '杨柳木', ko: '양류목', ja: '楊柳木', de: 'Weidenholz (Holz)' },
  { el: 'thuy', vi: 'Tuyền Trung Thủy', en: 'Spring-Well Water', zh: '泉中水', ko: '천중수', ja: '泉中水', de: 'Brunnenwasser (Wasser)' },
  { el: 'tho', vi: 'Ốc Thượng Thổ', en: 'Rooftop Earth', zh: '屋上土', ko: '옥상토', ja: '屋上土', de: 'Dach-Erde (Erde)' },
  { el: 'hoa', vi: 'Tích Lịch Hỏa', en: 'Thunderbolt Fire', zh: '霹雳火', ko: '벽력화', ja: '霹靂火', de: 'Blitzfeuer (Feuer)' },
  { el: 'moc', vi: 'Tùng Bách Mộc', en: 'Pine & Cypress Wood', zh: '松柏木', ko: '송백목', ja: '松柏木', de: 'Zypressenholz (Holz)' },
  { el: 'thuy', vi: 'Trường Lưu Thủy', en: 'Long River Water', zh: '长流水', ko: '장류수', ja: '長流水', de: 'Flusswasser (Wasser)' },
  { el: 'kim', vi: 'Sa Trung Kim', en: 'Gold in the Sand', zh: '沙中金', ko: '사중금', ja: '砂中金', de: 'Sandgold (Metall)' },
  { el: 'hoa', vi: 'Sơn Hạ Hỏa', en: 'Foothill Fire', zh: '山下火', ko: '산하화', ja: '山下火', de: 'Talfeuer (Feuer)' },
  { el: 'moc', vi: 'Bình Địa Mộc', en: 'Plains Wood', zh: '平地木', ko: '평지목', ja: '平地木', de: 'Ebenenholz (Holz)' },
  { el: 'tho', vi: 'Bích Thượng Thổ', en: 'Wall-Plaster Earth', zh: '壁上土', ko: '벽상토', ja: '壁上土', de: 'Mauer-Erde (Erde)' },
  { el: 'kim', vi: 'Kim Bạch Kim', en: 'Gold-Foil Metal', zh: '金箔金', ko: '금박금', ja: '金箔金', de: 'Blattgold (Metall)' },
  { el: 'hoa', vi: 'Phúc Đăng Hỏa', en: 'Lamp-Flame Fire', zh: '覆灯火', ko: '복등화', ja: '覆灯火', de: 'Lampenfeuer (Feuer)' },
  { el: 'thuy', vi: 'Thiên Hà Thủy', en: 'Milky-Way Water', zh: '天河水', ko: '천하수', ja: '天河水', de: 'Himmelswasser (Wasser)' },
  { el: 'tho', vi: 'Đại Trạch Thổ', en: 'Great Marsh Earth', zh: '大驿土', ko: '대역토', ja: '大駅土', de: 'Marsch-Erde (Erde)' },
  { el: 'kim', vi: 'Thoa Xuyến Kim', en: 'Hairpin Gold', zh: '钗钏金', ko: '차천금', ja: '釵釧金', de: 'Schmuckmetall (Metall)' },
  { el: 'moc', vi: 'Tang Đố Mộc', en: 'Mulberry Wood', zh: '桑柘木', ko: '상자목', ja: '桑柘木', de: 'Maulbeerholz (Holz)' },
  { el: 'thuy', vi: 'Đại Khê Thủy', en: 'Great Stream Water', zh: '大溪水', ko: '대계수', ja: '大渓水', de: 'Bergbachwasser (Wasser)' },
  { el: 'tho', vi: 'Sa Trung Thổ', en: 'Sand-Mixed Earth', zh: '沙中土', ko: '사중토', ja: '砂中土', de: 'Sanderde (Erde)' },
  { el: 'hoa', vi: 'Thiên Thượng Hỏa', en: 'Celestial Fire', zh: '天上火', ko: '천상화', ja: '天上火', de: 'Sonnenfeuer (Feuer)' },
  { el: 'moc', vi: 'Thạch Lựu Mộc', en: 'Pomegranate Wood', zh: '石榴木', ko: '석류목', ja: '石榴木', de: 'Granatapfelholz (Holz)' },
  { el: 'thuy', vi: 'Đại Hải Thủy', en: 'Great Ocean Water', zh: '大海水', ko: '대해수', ja: '大海水', de: 'Ozeanwasser (Wasser)' },
]

export const ELEMENTS = {
  kim: {
    key: 'kim',
    floorDigits: [4, 9],
    label: { vi: 'Kim', en: 'Metal', zh: '金', ko: '금 (Metal)', ja: '金', de: 'Metall' },
    generates: 'thuy',
    generatedBy: 'tho',
    overcomes: 'moc',
    overcomeBy: 'hoa',
    swatches: [
      { hex: '#F4F0E8', name: { vi: 'Kem Đá Limestone', en: 'Limestone Cream', zh: '石灰岩米白', ko: '라임스톤 크림', ja: 'ライムストーンクリーム', de: 'Kalkstein-Creme' } },
      { hex: '#D8D2C8', name: { vi: 'Xám Bạch Kim', en: 'Platinum Greige', zh: '铂金灰米', ko: '플래티넘 그레이지', ja: 'プラチナグレージュ', de: 'Platin-Greige' } },
      { hex: '#C9A46E', name: { vi: 'Đồng Champagne', en: 'Brushed Champagne Brass', zh: '香槟拉丝铜', ko: '브러시드 샴페인 브라스', ja: 'シャンパンブラス', de: 'Champagner-Messing' } },
      { hex: '#9A846B', name: { vi: 'Nâu Đà Travertine', en: 'Warm Travertine Taupe', zh: '暖洞石棕', ko: '웜 트래버틴 토프', ja: 'トラバーチントープ', de: 'Travertin-Taupe' } },
    ],
    avoidColors: {
      vi: 'Đỏ rực, hồng gắt, cam cháy quá nhiều (Hỏa khắc Kim)',
      en: 'Excessive bright red, harsh magenta, or fiery orange (Fire melts Metal)',
      zh: '避免大面积刺眼正红、亮橙（火克金）',
      ko: '과도한 원색 레드·비비드 오렌지 절제 (화극금)',
      ja: '過度な原色の赤・強いオレンジは控えめに（火克金）',
      de: 'Zu viel grelles Rot oder knalliges Orange vermeiden (Feuer schmilzt Metall)',
    },
    materials: {
      vi: 'Đá marble trắng vân mây, inox/đồng xước champagne, kính cường lực, sơn hiệu ứng vữa kem – xám bạc, da bò màu ghi.',
      en: 'White veined marble, brushed champagne brass/steel, architectural glass, limestone plaster, warm silver-greige leather.',
      zh: '云纹白大理石、香槟拉丝金属、建筑玻璃、石灰岩肌理漆、暖灰皮革。',
      ko: '화이트 마블, 브러시드 샴페인 메탈, 건축용 유리, 라임스톤 미장, 그레이지 천연가죽.',
      ja: 'ホワイトマーブル、シャンパンブラス、建築ガラス、ライムストーン左官、グレージュレザー。',
      de: 'Weißer Marmor, gebürstetes Champagner-Messing, Architekturglas, Kalkputz, Greige-Leder.',
    },
  },
  moc: {
    key: 'moc',
    floorDigits: [3, 8],
    label: { vi: 'Mộc', en: 'Wood', zh: '木', ko: '목 (Wood)', ja: '木', de: 'Holz' },
    generates: 'hoa',
    generatedBy: 'thuy',
    overcomes: 'tho',
    overcomeBy: 'kim',
    swatches: [
      { hex: '#3B5949', name: { vi: 'Xanh Rêu Kiến trúc', en: 'Architectural Sage', zh: '建筑苔藓绿', ko: '아키텍처럴 세이지', ja: 'アーキテクチュラルセージ', de: 'Architektur-Salbei' } },
      { hex: '#6E5039', name: { vi: 'Gỗ Óc Chó Tự nhiên', en: 'Natural Walnut', zh: '天然胡桃木', ko: '내추럴 월넛', ja: 'ナチュラルウォールナット', de: 'Natur-Nussbaum' } },
      { hex: '#1B3147', name: { vi: 'Xanh Navy Thủy sinh', en: 'Deep Water Navy', zh: '深海蓝（水生木）', ko: '딥 워터 네이비', ja: 'ディープネイビー', de: 'Tiefwasser-Navy' } },
      { hex: '#E9E2D4', name: { vi: 'Kem Lanh Tự nhiên', en: 'Natural Linen Cream', zh: '天然亚麻米白', ko: '내추럴 리넨 크림', ja: 'ナチュラルリネン', de: 'Naturleinen-Creme' } },
    ],
    avoidColors: {
      vi: 'Trắng sáng lạnh kèm kim loại bóng gương quá nhiều (Kim khắc Mộc)',
      en: 'Overly cold sterile white with excessive mirror-chrome metal (Metal cuts Wood)',
      zh: '避免过多冰冷纯白配高光金属（金克木）',
      ko: '차가운 순백과 과도한 광택 메탈 조합 절제 (금극목)',
      ja: '冷たい純白と光沢金属の多用は控えめに（金克木）',
      de: 'Zu viel kaltes Weiß mit spiegelndem Metall vermeiden (Metall schneidet Holz)',
    },
    materials: {
      vi: 'Gỗ sồi / gỗ óc chó veneer tự nhiên, vải linen, mây đan tinh tế, đá xanh rêu, cây xanh giếng trời / ban công.',
      en: 'Natural oak & walnut timber, raw linen textiles, refined rattan, forest-green stone, courtyard or balcony greenery.',
      zh: '天然橡木与胡桃木饰面、亚麻织物、精致藤编、墨绿石材、中庭或阳台绿植。',
      ko: '천연 오크·월넛 우드, 리넨 패브릭, 라탄 디테일, 딥그린 스톤, 실내·발코니 조경.',
      ja: '天然オーク・ウォールナット材、リネン、ラタン、深緑の石材、中庭やバルコニーの植栽。',
      de: 'Natur-Eiche & Nussbaum, Leinenstoffe, edles Rattan, Naturstein in Moosgrün, Balkon- & Innenhofgrün.',
    },
  },
  thuy: {
    key: 'thuy',
    floorDigits: [1, 6],
    label: { vi: 'Thủy', en: 'Water', zh: '水', ko: '수 (Water)', ja: '水', de: 'Wasser' },
    generates: 'moc',
    generatedBy: 'kim',
    overcomes: 'hoa',
    overcomeBy: 'tho',
    swatches: [
      { hex: '#142030', name: { vi: 'Navy Kiến trúc PH_47', en: 'Midnight Architectural Navy', zh: '午夜建筑深蓝', ko: '미드나잇 네이비', ja: 'ミッドナイトネイビー', de: 'Mitternachts-Navy' } },
      { hex: '#2D4F6C', name: { vi: 'Xanh Lam Slate', en: 'Slate Ocean Blue', zh: '岩板海蓝', ko: '슬레이트 블루', ja: 'スレートブルー', de: 'Schieferblau' } },
      { hex: '#E4E0D8', name: { vi: 'Trắng Ánh Bạc (Kim sinh)', en: 'Silver Mist (Metal feeds)', zh: '银雾白（金生水）', ko: '실버 미스트', ja: 'シルバーミスト', de: 'Silbernebel' } },
      { hex: '#4A515A', name: { vi: 'Xám Than Đương đại', en: 'Contemporary Charcoal', zh: '现代炭灰', ko: '컨템포러리 차콜', ja: 'チャコールグレー', de: 'Modernes Anthrazit' } },
    ],
    avoidColors: {
      vi: 'Vàng đậm, nâu đất quá nặng nề khắp nhà (Thổ khắc Thủy)',
      en: 'Heavy dark earthy ochre or saturated yellow dominating every room (Earth blocks Water)',
      zh: '避免大面积沉重土黄、深棕压迫空间（土克水）',
      ko: '지나치게 무거운 황토색·진한 갈색 도배 절제 (토극수)',
      ja: '重すぎる黄土色・濃い茶色の多用は控えめに（土克水）',
      de: 'Zu viel schweres Ocker oder sattes Erdbraun vermeiden (Erde staut Wasser)',
    },
    materials: {
      vi: 'Kính sọc/kính mờ, đá marble vân mây xanh ghi, inox xước bạc, đường cong kiến trúc mềm mại, ánh sáng hắt gián tiếp.',
      en: 'Fluted & frosted glass, blue-grey veined marble, brushed silver steel, fluid curved joinery, indirect cove lighting.',
      zh: '长虹玻璃、灰蓝云纹石材、拉丝银色金属、柔和弧形木作、间接灯带照明。',
      ko: '플루티드 글래스, 블루그레이 마블, 브러시드 실버, 곡선형 목공, 간접 조명.',
      ja: 'リブガラス、ブルーグレーの大理石、ヘアラインシルバー、曲線造作、間接照明。',
      de: 'Riffelglas, blaugrauer Marmor, gebürsteter Edelstahl, weiche Rundungen, indirektes Licht.',
    },
  },
  hoa: {
    key: 'hoa',
    floorDigits: [2, 7],
    label: { vi: 'Hỏa', en: 'Fire', zh: '火', ko: '화 (Fire)', ja: '火', de: 'Feuer' },
    generates: 'tho',
    generatedBy: 'moc',
    overcomes: 'kim',
    overcomeBy: 'thuy',
    swatches: [
      { hex: '#9B4A38', name: { vi: 'Đất Nung Terracotta', en: 'Warm Terracotta', zh: '暖赤陶红', ko: '웜 테라코타', ja: 'ウォームテラコッタ', de: 'Warmes Terrakotta' } },
      { hex: '#B88E5C', name: { vi: 'Đồng Ấm Champagne', en: 'Warm Bronze Glow', zh: '暖古铜金', ko: '웜 브론즈', ja: 'ウォームブロンズ', de: 'Warme Bronze' } },
      { hex: '#4B6352', name: { vi: 'Xanh Olive (Mộc sinh)', en: 'Olive Sage (Wood feeds)', zh: '橄榄绿（木生火）', ko: '올리브 세이지', ja: 'オリーブセージ', de: 'Olivgrün (Holz nährt)' } },
      { hex: '#F3ECE1', name: { vi: 'Kem Ấm Ánh Nắng', en: 'Sunlit Warm Cream', zh: '暖阳米白', ko: '선릿 웜 크림', ja: 'ウォームクリーム', de: 'Sonniges Creme' } },
    ],
    avoidColors: {
      vi: 'Đen tuyền hoặc xanh dương đậm quá lạnh chiếm diện tích lớn (Thủy khắc Hỏa)',
      en: 'Large cold expanses of pitch black or icy dark blue (Water extinguishes Fire)',
      zh: '避免大面积冰冷纯黑或深海蓝（水克火）',
      ko: '차가운 올블랙·딥블루의 과도한 비중 절제 (수극화)',
      ja: '冷たい漆黒や深い青の過度な面積は控えめに（水克火）',
      de: 'Große kalte Flächen in Tiefschwarz oder Eisblau vermeiden (Wasser löscht Feuer)',
    },
    materials: {
      vi: 'Gỗ ấm tông đỏ nâu / sồi hun khói, gạch đất nung thủ công, vải nhung/bouclé kem ấm, đồng đỏ, hệ đèn nhiệt màu 3000K.',
      en: 'Warm smoked oak & cherry timber, artisanal terracotta, warm cream bouclé, brushed copper/bronze, 3000K warm lighting.',
      zh: '暖调烟熏橡木、手工陶砖、暖米色羊羔绒、拉丝古铜、3000K 暖色灯光。',
      ko: '웜 스모크드 오크, 수제 테라코타, 웜 크림 부클레, 브론즈 조명, 3000K 온백색 빛.',
      ja: 'スモークオーク材、手焼きテラコッタ、暖色ブークレ、ブロンズ金物、3000K暖色照明。',
      de: 'Geräucherte Eiche, Terrakotta, warmes Bouclé, gebürstete Bronze, 3000K-Licht.',
    },
  },
  tho: {
    key: 'tho',
    floorDigits: [5, 0],
    label: { vi: 'Thổ', en: 'Earth', zh: '土', ko: '토 (Earth)', ja: '土', de: 'Erde' },
    generates: 'kim',
    generatedBy: 'hoa',
    overcomes: 'thuy',
    overcomeBy: 'moc',
    swatches: [
      { hex: '#EAE4DA', name: { vi: 'Kem Đá Travertine', en: 'Travertine Cream', zh: '洞石暖米', ko: '트래버틴 크림', ja: 'トラバーチンクリーム', de: 'Travertin-Creme' } },
      { hex: '#B88E5C', name: { vi: 'Nâu Đà Ấm PH_47', en: 'Signature Warm Taupe', zh: '招牌暖驼棕', ko: '시그니처 웜 토프', ja: 'シグネチャートープ', de: 'Warmes Taupe' } },
      { hex: '#8A735E', name: { vi: 'Đá Sa Thạch Xám Nâu', en: 'Sandstone Greige', zh: '砂岩灰棕', ko: '샌드스톤 그레이지', ja: 'サンドストーングレージュ', de: 'Sandstein-Greige' } },
      { hex: '#A45A47', name: { vi: 'Đất Nung (Hỏa sinh)', en: 'Sienna Clay (Fire feeds)', zh: '赭红陶土（火生土）', ko: '시에나 클레이', ja: 'シエナクレイ', de: 'Sienna-Ton (Feuer nährt)' } },
    ],
    avoidColors: {
      vi: 'Xanh lá đậm dày đặc lấn át không gian chính (Mộc khắc Thổ)',
      en: 'Overly dominant deep forest green overpowering main walls (Wood depletes Earth)',
      zh: '避免主墙面大面积深绿压制（木克土）',
      ko: '주요 공간에 짙은 녹색 과다 배색 절제 (목극토)',
      ja: 'メイン壁面への濃い緑の多用は控えめに（木克土）',
      de: 'Übermächtiges Dunkelgrün auf Hauptflächen vermeiden (Holz schwächt Erde)',
    },
    materials: {
      vi: 'Đá travertine nguyên khối, sơn hiệu ứng đất sét/limewash, gốm thô nghệ thuật, gỗ màu đà ấm, da lộn tông cát — chuẩn ngôn ngữ PH_47 DESIGN.',
      en: 'Natural travertine stone, limewash & clay plaster, sculptural ceramics, warm taupe wood, sand suede — signature PH_47 palette.',
      zh: '天然洞石、莱姆石肌理涂料、艺术陶艺、暖驼色木材、沙色绒面革。',
      ko: '천연 트래버틴 스톤, 라임워시 미장, 세라믹 오브제, 웜 토프 우드, 샌드 스웨이드.',
      ja: '天然トラバーチン石、ライムウォッシュ塗装、陶器オブジェ、トープ木部、サンドスエード。',
      de: 'Natur-Travertin, Kalkputz, Keramik, warmes Taupe-Holz, Sand-Wildleder.',
    },
  },
}

const FLOOR_DIGIT_ELEMENT = {
  1: 'thuy', 6: 'thuy',
  2: 'hoa', 7: 'hoa',
  3: 'moc', 8: 'moc',
  4: 'kim', 9: 'kim',
  5: 'tho', 0: 'tho',
}

export const DIRECTIONS = [
  { key: 'N', angle: 0, label: { vi: 'Bắc', en: 'North', zh: '正北', ko: '북쪽', ja: '北', de: 'Norden' }, short: { vi: 'B', en: 'N', zh: '北', ko: '북', ja: '北', de: 'N' } },
  { key: 'NE', angle: 45, label: { vi: 'Đông Bắc', en: 'Northeast', zh: '东北', ko: '북동쪽', ja: '北東', de: 'Nordost' }, short: { vi: 'ĐB', en: 'NE', zh: '东北', ko: '북동', ja: '北東', de: 'NO' } },
  { key: 'E', angle: 90, label: { vi: 'Đông', en: 'East', zh: '正东', ko: '동쪽', ja: '東', de: 'Osten' }, short: { vi: 'Đ', en: 'E', zh: '东', ko: '동', ja: '東', de: 'O' } },
  { key: 'SE', angle: 135, label: { vi: 'Đông Nam', en: 'Southeast', zh: '东南', ko: '남동쪽', ja: '南東', de: 'Südost' }, short: { vi: 'ĐN', en: 'SE', zh: '东南', ko: '남동', ja: '南東', de: 'SO' } },
  { key: 'S', angle: 180, label: { vi: 'Nam', en: 'South', zh: '正南', ko: '남쪽', ja: '南', de: 'Süden' }, short: { vi: 'N', en: 'S', zh: '南', ko: '남', ja: '南', de: 'S' } },
  { key: 'SW', angle: 225, label: { vi: 'Tây Nam', en: 'Southwest', zh: '西南', ko: '남서쪽', ja: '南西', de: 'Südwest' }, short: { vi: 'TN', en: 'SW', zh: '西南', ko: '남서', ja: '南西', de: 'SW' } },
  { key: 'W', angle: 270, label: { vi: 'Tây', en: 'West', zh: '正西', ko: '서쪽', ja: '西', de: 'Westen' }, short: { vi: 'T', en: 'W', zh: '西', ko: '서', ja: '西', de: 'W' } },
  { key: 'NW', angle: 315, label: { vi: 'Tây Bắc', en: 'Northwest', zh: '西北', ko: '북서쪽', ja: '北西', de: 'Nordwest' }, short: { vi: 'TB', en: 'NW', zh: '西北', ko: '북서', ja: '北西', de: 'NW' } },
]

export const STAR_META = {
  sinhKhi: {
    key: 'sinhKhi',
    good: true,
    rank: 4,
    label: { vi: 'Sinh Khí', en: 'Sheng Qi (Prosperity)', zh: '生气 (大吉)', ko: '생기 (대길)', ja: '生気 (大吉)', de: 'Sheng Qi (Wohlstand)' },
    short: { vi: 'Sinh Khí', en: 'Prosperity', zh: '生气', ko: '생기', ja: '生気', de: 'Wohlstand' },
    desc: {
      vi: 'Cung tốt nhất — thu hút tài lộc, thăng tiến sự nghiệp, vượng khí cho cửa chính, ban công & phòng khách.',
      en: 'Top auspicious sector — attracts prosperity, career growth, ideal for main entrance, balcony & living room.',
      zh: '第一吉位 — 旺财运与事业晋升，最宜作大门、主阳台与客厅朝向。',
      ko: '최상 길방 — 재물운과 커리어 성장을 이끌며 현관·발코니·거실에 가장 좋습니다.',
      ja: '最良の吉方位 — 財運と仕事運を高め、玄関・バルコニー・リビングに最適です。',
      de: 'Beste Richtung — fördert Wohlstand & Erfolg, ideal für Eingang, Balkon & Wohnzimmer.',
    },
  },
  thienY: {
    key: 'thienY',
    good: true,
    rank: 3,
    label: { vi: 'Thiên Y', en: 'Tian Yi (Health)', zh: '天医 (上吉)', ko: '천의 (상길)', ja: '天医 (上吉)', de: 'Tian Yi (Gesundheit)' },
    short: { vi: 'Thiên Y', en: 'Health', zh: '天医', ko: '천의', ja: '天医', de: 'Gesundheit' },
    desc: {
      vi: 'Cung sức khỏe & quý nhân — lý tưởng cho phòng ngủ chính, không gian nghỉ dưỡng và hướng đón nắng.',
      en: 'Health & benefactor sector — ideal for master bedroom, restorative rest & positive support.',
      zh: '健康与贵人位 — 最宜主卧与休憩空间，助身心安康。',
      ko: '건강·귀인 방위 — 안방과 휴식 공간, 침대 방향에 탁월합니다.',
      ja: '健康と良縁の方位 — 主寝室やリラクゼーション空間に最適です。',
      de: 'Gesundheits- & Schutzrichtung — ideal für Hauptschlafzimmer & Erholung.',
    },
  },
  dienNien: {
    key: 'dienNien',
    good: true,
    rank: 2,
    label: { vi: 'Diên Niên', en: 'Yan Nian (Harmony)', zh: '延年 (中吉)', ko: '연년 (중길)', ja: '延年 (中吉)', de: 'Yan Nian (Harmonie)' },
    short: { vi: 'Diên Niên', en: 'Harmony', zh: '延年', ko: '연년', ja: '延年', de: 'Harmonie' },
    desc: {
      vi: 'Cung hòa thuận & gắn kết — giữ gìn tình cảm vợ chồng, gia đạo êm ấm, quan hệ đối tác bền vững.',
      en: 'Relationship & harmony sector — strengthens couple bond, family warmth & long-term partnerships.',
      zh: '和合长久位 — 增进夫妻感情与家庭和睦，人际关系稳固。',
      ko: '화합·인연 방위 — 부부 금실과 가족 화목, 안정적인 인간관계를 돕습니다.',
      ja: '調和と絆の方位 — 夫婦仲や家族の円満、長期的な信頼関係を育みます。',
      de: 'Harmonie- & Beziehungsrichtung — stärkt Partnerschaft & Familienfrieden.',
    },
  },
  phucVi: {
    key: 'phucVi',
    good: true,
    rank: 1,
    label: { vi: 'Phục Vị', en: 'Fu Wei (Clarity)', zh: '伏位 (小吉)', ko: '복위 (소길)', ja: '伏位 (小吉)', de: 'Fu Wei (Klarheit)' },
    short: { vi: 'Phục Vị', en: 'Clarity', zh: '伏位', ko: '복위', ja: '伏位', de: 'Klarheit' },
    desc: {
      vi: 'Cung tĩnh tại & tập trung — rất hợp đặt bàn làm việc, phòng đọc sách hoặc không gian thiền.',
      en: 'Stability & mental clarity sector — excellent for study room, executive desk & calm focus.',
      zh: '安定专注位 — 最宜书房、办公桌与静谧思考空间。',
      ko: '안정·집중 방위 — 서재, 홈오피스 책상 및 명상 공간에 좋습니다.',
      ja: '安定と集中の方位 — 書斎やワークデスク、静かな空間に適しています。',
      de: 'Ruhe- & Fokusrichtung — hervorragend für Arbeitszimmer & Bibliothek.',
    },
  },
  hoaHai: {
    key: 'hoaHai',
    good: false,
    rank: -1,
    label: { vi: 'Họa Hại', en: 'Huo Hai (Minor Friction)', zh: '祸害 (小凶)', ko: '화해 (소흉)', ja: '禍害 (小凶)', de: 'Huo Hai (Reibung)' },
    short: { vi: 'Họa Hại', en: 'Friction', zh: '祸害', ko: '화해', ja: '禍害', de: 'Reibung' },
    desc: {
      vi: 'Dễ phát sinh thị phi vặt, hao hụt nhỏ và kém may mắn trong tích lũy — nên dùng làm kho, phòng giặt hoặc đặt tọa bếp.',
      en: 'Prone to minor disputes, petty setbacks, and slow accumulation — better assigned to storage, utility room, or stove base.',
      zh: '易生口舌琐事、小破财与波折 — 宜规划为储藏室、家政间或灶台坐位。',
      ko: '사소한 구설·잔걱정·재물 누수가 생기기 쉬운 방위 — 수납·다용도실이나 주방 좌향에 적합합니다.',
      ja: '小さなトラブルや細かな出費を招きやすい方位 — 収納・家事室やキッチン坐位に適します。',
      de: 'Anfällig für kleine Reibungen und Alltagsärger — besser für Stauraum, Technik oder Herd nutzen.',
    },
  },
  lucSat: {
    key: 'lucSat',
    good: false,
    rank: -2,
    label: { vi: 'Lục Sát', en: 'Liu Sha (Disruption)', zh: '六煞 (次凶)', ko: '육살 (차흉)', ja: '六殺 (次凶)', de: 'Liu Sha (Unruhe)' },
    short: { vi: 'Lục Sát', en: 'Disruption', zh: '六煞', ko: '육살', ja: '六殺', de: 'Unruhe' },
    desc: {
      vi: 'Dễ gây bất hòa tình cảm, xáo trộn gia đạo, tâm lý căng thẳng và kiện tụng — tránh mở cửa chính/đầu giường, hợp bố trí WC & kỹ thuật.',
      en: 'Triggers relationship friction, household tension, and emotional restlessness — avoid main door/bedhead; ideal for WC & service zones.',
      zh: '易引发感情不和、家庭口舌、情绪焦躁与纠纷 — 不宜主门与床头，适合卫生间及设备区。',
      ko: '가족·부부 갈등, 감정 기복, 대인 마찰을 유발하는 방위 — 현관·침실은 피하고 욕실·설비실에 배치하세요.',
      ja: '家庭内の不和や対人摩擦・情緒不安定を招きやすい方位 — 玄関・寝室は避け、水回り・設備室に配置します。',
      de: 'Fördert Beziehungsstress, Unruhe und Konflikte — Eingang & Bett meiden, ideal für Bad & Hauswirtschaft.',
    },
  },
  nguQuy: {
    key: 'nguQuy',
    good: false,
    rank: -3,
    label: { vi: 'Ngũ Quỷ', en: 'Wu Gui (Turbulence)', zh: '五鬼 (大凶)', ko: '오귀 (대흉)', ja: '五鬼 (大凶)', de: 'Wu Gui (Turbulenz)' },
    short: { vi: 'Ngũ Quỷ', en: 'Turbulence', zh: '五鬼', ko: '오귀', ja: '五鬼', de: 'Turbulenz' },
    desc: {
      vi: 'Dễ gặp tiểu nhân cản trở, thất thoát tài sản, công việc trắc trở bất an — kỵ cửa chính nhưng rất tốt để đặt tọa bếp quay về hướng tốt.',
      en: 'Linked to financial leakage, workplace friction, and sudden setbacks — avoid entrances, yet ideal for stove base facing a good direction.',
      zh: '易招小人阻滞、破财损耗、事业动荡与失眠 — 忌开正门，最宜灶台坐压并朝向吉方化煞。',
      ko: '재물 손실, 대인 트러블, 사업 기복과 불안을 유발 — 현관은 피하되 주방 화구(좌흉향길)로 제압하면 좋습니다.',
      ja: '財の流出や仕事上の停滞・人間関係の妨げを招く方位 — 玄関は避け、キッチンの坐位として吉方へ向けると調和します。',
      de: 'Begünstigt finanzielle Verluste, Unruhe und Rückschläge — Eingang meiden, gut als Herd-Position Richtung Glückssektor.',
    },
  },
  tuyetMenh: {
    key: 'tuyetMenh',
    good: false,
    rank: -4,
    label: { vi: 'Tuyệt Mệnh', en: 'Jue Ming (Severe Block)', zh: '绝命 (最凶)', ko: '절명 (최흉)', ja: '絶命 (最凶)', de: 'Jue Ming (Blockade)' },
    short: { vi: 'Tuyệt Mệnh', en: 'Avoid', zh: '绝命', ko: '절명', ja: '絶命', de: 'Meiden' },
    desc: {
      vi: 'Cung hung nặng nhất — dễ ảnh hưởng xấu tới sức khỏe, tiêu tán tài vận và gặp biến cố bất lợi; cần tránh cửa chính & phòng ngủ hoặc hóa giải kiến trúc kỹ.',
      en: 'Severely unfavorable — drains vitality, blocks wealth stability, and invites major setbacks; avoid entrance & master bedroom or apply architectural remedies.',
      zh: '最重凶位 — 易损耗健康、财源受阻及突发不顺；务必避开大门与主卧，或通过玄关布局化解。',
      ko: '가장 강한 흉방 — 건강 저하, 재운 정체, 예기치 못한 난관을 초래하므로 현관·안방을 피하고 건축적 보완이 필수입니다.',
      ja: '最も強い凶方位 — 健康運の低下や財運停滞を招きやすいため、玄関・主寝室を避け、既存物件では建築的対策が必須です。',
      de: 'Stärkste Störzone — schwächt Gesundheit und Vermögensstabilität; Eingang & Schlafzimmer meiden oder baulich ausgleichen.',
    },
  },
}

const KUA_DATA = {
  1: { kua: 1, group: 'east', trigram: { vi: 'Khảm', en: 'Kan (Water)', zh: '坎卦', ko: '감궁 (坎)', ja: '坎 (かん)', de: 'Kan (Wasser)' }, el: 'thuy', dirs: { SE: 'sinhKhi', E: 'thienY', S: 'dienNien', N: 'phucVi', W: 'hoaHai', NW: 'lucSat', NE: 'nguQuy', SW: 'tuyetMenh' } },
  2: { kua: 2, group: 'west', trigram: { vi: 'Khôn', en: 'Kun (Earth)', zh: '坤卦', ko: '곤궁 (坤)', ja: '坤 (こん)', de: 'Kun (Erde)' }, el: 'tho', dirs: { NE: 'sinhKhi', W: 'thienY', NW: 'dienNien', SW: 'phucVi', E: 'hoaHai', S: 'lucSat', SE: 'nguQuy', N: 'tuyetMenh' } },
  3: { kua: 3, group: 'east', trigram: { vi: 'Chấn', en: 'Zhen (Wood)', zh: '震卦', ko: '진궁 (震)', ja: '震 (しん)', de: 'Zhen (Holz)' }, el: 'moc', dirs: { S: 'sinhKhi', N: 'thienY', SE: 'dienNien', E: 'phucVi', SW: 'hoaHai', NE: 'lucSat', NW: 'nguQuy', W: 'tuyetMenh' } },
  4: { kua: 4, group: 'east', trigram: { vi: 'Tốn', en: 'Xun (Wood)', zh: '巽卦', ko: '손궁 (巽)', ja: '巽 (そん)', de: 'Xun (Holz)' }, el: 'moc', dirs: { N: 'sinhKhi', S: 'thienY', E: 'dienNien', SE: 'phucVi', NW: 'hoaHai', W: 'lucSat', SW: 'nguQuy', NE: 'tuyetMenh' } },
  6: { kua: 6, group: 'west', trigram: { vi: 'Càn', en: 'Qian (Metal)', zh: '乾卦', ko: '건궁 (乾)', ja: '乾 (けん)', de: 'Qian (Metall)' }, el: 'kim', dirs: { W: 'sinhKhi', NE: 'thienY', SW: 'dienNien', NW: 'phucVi', SE: 'hoaHai', N: 'lucSat', E: 'nguQuy', S: 'tuyetMenh' } },
  7: { kua: 7, group: 'west', trigram: { vi: 'Đoài', en: 'Dui (Metal)', zh: '兑卦', ko: '태궁 (兌)', ja: '兌 (だ)', de: 'Dui (Metall)' }, el: 'kim', dirs: { NW: 'sinhKhi', SW: 'thienY', NE: 'dienNien', W: 'phucVi', N: 'hoaHai', SE: 'lucSat', S: 'nguQuy', E: 'tuyetMenh' } },
  8: { kua: 8, group: 'west', trigram: { vi: 'Cấn', en: 'Gen (Earth)', zh: '艮卦', ko: '간궁 (艮)', ja: '艮 (ごん)', de: 'Gen (Erde)' }, el: 'tho', dirs: { SW: 'sinhKhi', NW: 'thienY', W: 'dienNien', NE: 'phucVi', S: 'hoaHai', E: 'lucSat', N: 'nguQuy', SE: 'tuyetMenh' } },
  9: { kua: 9, group: 'east', trigram: { vi: 'Ly', en: 'Li (Fire)', zh: '离卦', ko: '이궁 (離)', ja: '離 (り)', de: 'Li (Feuer)' }, el: 'hoa', dirs: { E: 'sinhKhi', SE: 'thienY', N: 'dienNien', S: 'phucVi', NE: 'hoaHai', SW: 'lucSat', W: 'nguQuy', NW: 'tuyetMenh' } },
}

const TAM_TAI_MAP = {
  0: [6, 7, 8], 4: [6, 7, 8], 8: [6, 7, 8],
  6: [0, 1, 2], 10: [0, 1, 2], 2: [0, 1, 2],
  9: [3, 4, 5], 1: [3, 4, 5], 5: [3, 4, 5],
  3: [9, 10, 11], 7: [9, 10, 11], 11: [9, 10, 11],
}

const HOANG_OC_PALACES = [
  { good: true, label: { vi: 'Nhất Cát (Tốt — an cư hanh thông)', en: 'First Auspicious (Great)', zh: '一吉（宜建宅安居）', ko: '일길 (건축 길년)', ja: '一吉（新築に最適）', de: 'Sehr günstig' } },
  { good: true, label: { vi: 'Nhị Nghi (Tốt — hưng vượng giàu sang)', en: 'Second Prosperity (Thriving)', zh: '二宜（家宅兴旺）', ko: '이의 (번영의 해)', ja: '二宜（繁栄の年）', de: 'Günstig (Wohlstand)' } },
  { good: false, label: { vi: 'Tam Địa Sát (Phạm — bất lợi sức khỏe)', en: 'Third Restriction (Health caution)', zh: '三地煞（不利健康）', ko: '삼지살 (건강 주의)', ja: '三地殺（健康面に注意）', de: 'Ungünstig (Gesundheit)' } },
  { good: true, label: { vi: 'Tứ Tấn Tài (Tốt — phúc lộc tràn đầy)', en: 'Fourth Wealth (Abundant fortune)', zh: '四进财（福禄盈门）', ko: '사진재 (재물운 상승)', ja: '四進財（財運上昇）', de: 'Sehr günstig (Wohlstand)' } },
  { good: false, label: { vi: 'Ngũ Thọ Tử (Phạm — dễ chia rẽ bất hòa)', en: 'Fifth Friction (Disharmony risk)', zh: '五受死（易生分歧）', ko: '오수사 (불화 주의)', ja: '五受死（不和に注意）', de: 'Ungünstig (Spannungen)' } },
  { good: false, label: { vi: 'Lục Hoang Ốc (Phạm — khó thành đạt)', en: 'Sixth Barren House (Avoid)', zh: '六荒屋（不宜动土）', ko: '육황옥 (착공 피함)', ja: '六荒屋（着工控えめ）', de: 'Ungünstig (Meiden)' } },
]

const KIM_LAU_TYPES = {
  1: { vi: 'Kim Lâu Thân (kỵ bản thân gia chủ)', en: 'Kim Lau — Self', zh: '金楼犯身', ko: '김루 (본인)', ja: '金楼（本人）', de: 'Kim Lau (Eigentümer)' },
  3: { vi: 'Kim Lâu Thê (kỵ người phối ngẫu)', en: 'Kim Lau — Spouse', zh: '金楼犯妻', ko: '김루 (배우자)', ja: '金楼（配偶者）', de: 'Kim Lau (Partner)' },
  6: { vi: 'Kim Lâu Tử (kỵ con cái)', en: 'Kim Lau — Children', zh: '金楼犯子', ko: '김루 (자녀)', ja: '金楼（子供）', de: 'Kim Lau (Kinder)' },
  8: { vi: 'Kim Lâu Súc (kỵ tài sản / gia súc)', en: 'Kim Lau — Assets', zh: '金楼犯畜', ko: '김루 (재산)', ja: '金楼（資産）', de: 'Kim Lau (Vermögen)' },
}

export function pickLang(obj, lang = 'vi') {
  if (!obj) return ''
  if (typeof obj === 'string') return obj
  return obj[lang] || obj.vi || obj.en || ''
}

export function getDirectionLabel(dirKey, lang = 'vi') {
  const found = DIRECTIONS.find((d) => d.key === dirKey)
  return found ? pickLang(found.label, lang) : dirKey
}

export function daysInGregorianMonth(month, year) {
  return new Date(Number(year) || 1990, Number(month) || 1, 0).getDate()
}

/**
 * In traditional Bát Trạch / Four Pillars Feng Shui, the energy year transitions at
 * Start of Spring (Lập Xuân, approx. February 4 Gregorian).
 */
export function resolveFengShuiYear(day, month, year) {
  const y = Math.min(2050, Math.max(1920, Math.round(Number(year) || 1990)))
  const m = Math.min(12, Math.max(1, Math.round(Number(month) || 6)))
  const maxD = daysInGregorianMonth(m, y)
  const d = Math.min(maxD, Math.max(1, Math.round(Number(day) || 15)))
  const beforeLapXuan = m === 1 || (m === 2 && d < 4)
  return {
    birthDay: d,
    birthMonth: m,
    birthYear: y,
    effectiveYear: beforeLapXuan ? y - 1 : y,
    adjustedByLapXuan: beforeLapXuan,
    birthDateText: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`,
  }
}

/**
 * Computes full personal Bát Trạch & Ngũ Hành profile from exact birth date (or year) & gender.
 */
export function calculatePersonProfile(input, genderArg = 'male', langArg = 'vi') {
  let birthDay = 15
  let birthMonth = 6
  let birthYear = 1990
  let gender = genderArg
  let lang = langArg

  if (input && typeof input === 'object') {
    birthDay = input.day ?? 15
    birthMonth = input.month ?? 6
    birthYear = input.year ?? 1990
    gender = input.gender || genderArg || 'male'
    lang = typeof genderArg === 'string' && !['male', 'female'].includes(genderArg) ? genderArg : langArg
  } else {
    birthYear = Number(input) || 1990
  }

  const resolved = resolveFengShuiYear(birthDay, birthMonth, birthYear)
  const year = resolved.effectiveYear
  const isMale = gender !== 'female'

  const canIdx = ((year % 10) + 10) % 10
  const chiIdx = ((year % 12) + 12) % 12
  const canChi =
    lang === 'zh' || lang === 'ja' || lang === 'ko'
      ? `${(CAN_INTL[lang] || CAN_LIST)[canIdx]}${(CHI_INTL[lang] || CHI_LIST)[chiIdx]}`
      : `${(CAN_INTL[lang] || CAN_LIST)[canIdx]} ${(CHI_INTL[lang] || CHI_LIST)[chiIdx]}`

  const cycle60 = (((year - 4) % 60) + 60) % 60
  const napAmObj = NAP_AM_PAIRS[Math.floor(cycle60 / 2)] || NAP_AM_PAIRS[0]
  const element = ELEMENTS[napAmObj.el]

  const digitSum = ((((year - 1) % 9) + 9) % 9) + 1
  let kuaNum
  if (isMale) {
    kuaNum = (11 - digitSum) % 9
    if (kuaNum === 0) kuaNum = 9
    if (kuaNum === 5) kuaNum = 2
  } else {
    kuaNum = (digitSum + 4) % 9
    if (kuaNum === 0) kuaNum = 9
    if (kuaNum === 5) kuaNum = 8
  }

  const kuaInfo = KUA_DATA[kuaNum]
  const directions = DIRECTIONS.map((d) => {
    const starKey = kuaInfo.dirs[d.key]
    const star = STAR_META[starKey]
    return {
      ...d,
      dirLabel: pickLang(d.label, lang),
      dirShort: pickLang(d.short, lang),
      starKey,
      starLabel: pickLang(star.label, lang),
      starShort: pickLang(star.short, lang),
      starDesc: pickLang(star.desc, lang),
      good: star.good,
      rank: star.rank,
    }
  })

  const goodDirections = [...directions].filter((d) => d.good).sort((a, b) => b.rank - a.rank)
  const badDirections = [...directions].filter((d) => !d.good).sort((a, b) => a.rank - b.rank)

  const groupLabel =
    kuaInfo.group === 'east'
      ? pickLang({ vi: 'Đông Tứ Mệnh', en: 'East Life Group', zh: '东四命', ko: '동사명 (東四命)', ja: '東四命', de: 'Ost-Lebensgruppe' }, lang)
      : pickLang({ vi: 'Tây Tứ Mệnh', en: 'West Life Group', zh: '西四命', ko: '서사명 (西四命)', ja: '西四命', de: 'West-Lebensgruppe' }, lang)

  const personality = buildPersonalityProfile({
    birthDay: resolved.birthDay,
    birthMonth: resolved.birthMonth,
    birthYear: resolved.birthYear,
    gender: isMale ? 'male' : 'female',
    kua: kuaNum,
    elementKey: element.key,
    lang,
  })

  return {
    ...resolved,
    year,
    gender: isMale ? 'male' : 'female',
    canIdx,
    chiIdx,
    canChi,
    napAmName: pickLang(napAmObj, lang),
    elementKey: element.key,
    elementLabel: pickLang(element.label, lang),
    element,
    kua: kuaNum,
    trigram: pickLang(kuaInfo.trigram, lang),
    group: kuaInfo.group,
    groupLabel,
    personality,
    directions,
    goodDirections,
    badDirections,
    bestDir: goodDirections[0],
    healthDir: goodDirections.find((d) => d.starKey === 'thienY') || goodDirections[1],
    harmonyDir: goodDirections.find((d) => d.starKey === 'dienNien') || goodDirections[2],
    clarityDir: goodDirections.find((d) => d.starKey === 'phucVi') || goodDirections[3],
    kitchenBaseDir: badDirections.find((d) => d.starKey === 'nguQuy') || badDirections[0],
  }
}

export function evaluateBuildYear(effectiveBirthYear, buildYear, lang = 'vi') {
  const bYear = Number(effectiveBirthYear) || 1990
  const targetYear = Number(buildYear) || new Date().getFullYear()
  const lunarAge = Math.max(1, targetYear - bYear + 1)

  const birthChi = ((bYear % 12) + 12) % 12
  const targetChi = ((targetYear % 12) + 12) % 12
  const tamTaiBad = (TAM_TAI_MAP[birthChi] || []).includes(targetChi)

  const klRem = lunarAge % 9
  const kimLauBad = Boolean(KIM_LAU_TYPES[klRem])
  const kimLauDetail = kimLauBad ? pickLang(KIM_LAU_TYPES[klRem], lang) : ''

  const hoIdx = lunarAge < 10 ? (lunarAge - 1) % 6 : (Math.floor(lunarAge / 10) - 1 + (lunarAge % 10)) % 6
  const hoPalace = HOANG_OC_PALACES[((hoIdx % 6) + 6) % 6]
  const hoangOcBad = !hoPalace.good

  const violations = (tamTaiBad ? 1 : 0) + (kimLauBad ? 1 : 0) + (hoangOcBad ? 1 : 0)
  return {
    targetYear,
    lunarAge,
    tamTaiBad,
    kimLauBad,
    kimLauDetail,
    hoangOcBad,
    hoangOcLabel: pickLang(hoPalace.label, lang),
    violations,
    isGreat: violations === 0,
  }
}

export function findNextGoodBuildYears(effectiveBirthYear, startYear, count = 3, lang = 'vi') {
  const results = []
  const base = Number(startYear) || new Date().getFullYear()
  for (let y = base; y <= base + 20 && results.length < count; y += 1) {
    if (evaluateBuildYear(effectiveBirthYear, y, lang).isGreat) results.push(y)
  }
  return results
}

// Gregorian month (1..12) mapped to classical Solar-Term Earthly Branch (CHI_LIST index) & Element
const SOLAR_MONTH_META = {
  1: { chiIdx: 5, el: 'tho', season: 'winter' }, // Sửu (cuối Đông — cận Tết)
  2: { chiIdx: 6, el: 'moc', season: 'spring' }, // Dần (Lập Xuân)
  3: { chiIdx: 7, el: 'moc', season: 'spring' }, // Mão
  4: { chiIdx: 8, el: 'tho', season: 'spring' }, // Thìn
  5: { chiIdx: 9, el: 'hoa', season: 'summer' }, // Tỵ (Lập Hạ)
  6: { chiIdx: 10, el: 'hoa', season: 'summer' }, // Ngọ
  7: { chiIdx: 11, el: 'tho', season: 'summer' }, // Mùi
  8: { chiIdx: 0, el: 'kim', season: 'autumn' }, // Thân (thường trùng Tháng 7 Âm / mưa Ngâu)
  9: { chiIdx: 1, el: 'kim', season: 'autumn' }, // Dậu
  10: { chiIdx: 2, el: 'tho', season: 'autumn' }, // Tuất
  11: { chiIdx: 3, el: 'thuy', season: 'winter' }, // Hợi (Lập Đông)
  12: { chiIdx: 4, el: 'thuy', season: 'winter' }, // Tý (cao điểm cận Tết)
}

function getBranchRelation(birthChi, monthChi) {
  if ((birthChi + 6) % 12 === monthChi) return 'clash' // Lục Xung
  if ((birthChi + monthChi) % 12 === 9) return 'sixHarmony' // Lục Hợp
  if (birthChi !== monthChi && (birthChi - monthChi + 12) % 4 === 0) return 'triHarmony' // Tam Hợp
  if (birthChi === monthChi) return 'same' // Đồng Chi
  return 'neutral'
}

/**
 * Evaluates a specific planned Gregorian Month (1..12) & Year for Build / Renovate / Interior
 * combining Earthly Branch Harmony (Lục Hợp / Tam Hợp / Lục Xung), Five-Element support, and real-world Vietnamese construction timing.
 */
export function evaluateBuildMonth(monthNum, buildYear, p1, p2 = null, ownerRole = 'p1', purpose = 'build', lang = 'vi') {
  const m = Number(monthNum)
  if (!Number.isFinite(m) || m < 1 || m > 12 || !p1) return null

  const meta = SOLAR_MONTH_META[m]
  const primary = p2 && ownerRole === 'p2' ? p2 : p1
  const chiName = (CHI_INTL[lang] || CHI_LIST)[meta.chiIdx]
  const monthEl = ELEMENTS[meta.el]
  const monthElLabel = pickLang(monthEl.label, lang)
  const pEl = ELEMENTS[primary.elementKey]

  const rel1 = getBranchRelation(p1.chiIdx, meta.chiIdx)
  const rel2 = p2 ? getBranchRelation(p2.chiIdx, meta.chiIdx) : null
  const primaryRel = ownerRole === 'p2' && rel2 ? rel2 : rel1
  const anyClash = rel1 === 'clash' || rel2 === 'clash'

  let score = 74
  if (primaryRel === 'sixHarmony' || primaryRel === 'triHarmony') score += 18
  else if (primaryRel === 'same') score += 8
  else if (primaryRel === 'clash') score -= 28

  if (p2) {
    if (rel2 === 'sixHarmony' || rel2 === 'triHarmony') score += 8
    else if (rel2 === 'clash' && ownerRole !== 'p2') score -= ownerRole === 'both' ? 20 : 10
    if (rel1 === 'clash' && ownerRole === 'p2') score -= 10
  }

  if (meta.el === pEl.generatedBy) score += 8
  else if (meta.el === pEl.key) score += 5
  else if (meta.el === pEl.overcomeBy) score -= 5

  // Real-world construction nuance for August (Ngâu rain / 7th lunar month) on outdoor structural works
  if (m === 8 && purpose !== 'interior') score -= 8

  score = Math.min(98, Math.max(36, score))

  let tone = 'good'
  if (primaryRel === 'clash' || (ownerRole === 'both' && anyClash)) tone = 'caution'
  else if (score >= 86) tone = 'great'
  else if (score >= 70) tone = 'good'
  else tone = 'neutral'

  const relationLabel = {
    sixHarmony: pickLang({ vi: 'Tháng Lục Hợp (Đại Cát)', en: 'Six-Harmony Month (Ideal)', zh: '六合吉月（大吉）', ko: '육합 길월 (대길)', ja: '六合の吉月（大吉）', de: 'Sehr günstiger Harmoniemonat' }, lang),
    triHarmony: pickLang({ vi: 'Tháng Tam Hợp (Rất Thuận)', en: 'Three-Harmony Month (Auspicious)', zh: '三合吉月（顺遂）', ko: '삼합 길월 (순조)', ja: '三合の吉月（好適）', de: 'Günstiger Harmoniemonat' }, lang),
    same: pickLang({ vi: 'Tháng Đồng Chi (Bình Ổn)', en: 'Aligned Branch (Steady)', zh: '同支平稳（吉）', ko: '동지 평안 (양호)', ja: '安定の月（良好）', de: 'Ausgeglichener Monat' }, lang),
    neutral: pickLang({ vi: 'Tháng Bình Hòa (Thuận Lợi)', en: 'Balanced Month (Favorable)', zh: '平和顺吉（可用）', ko: '평화로운 달 (무난)', ja: '穏やかで良好な月', de: 'Solider Monat' }, lang),
    clash: pickLang({ vi: 'Tháng Lục Xung (Nên Lùi Tháng)', en: 'Clashing Branch (Prefer Adjacent Month)', zh: '六冲之月（建议微调月份）', ko: '충돌 월 (인접 길월 권장)', ja: '冲の月（前後月を推奨）', de: 'Spannungsmonat (Nachbarmonat prüfen)' }, lang),
  }[primaryRel]

  let practicalTip = ''
  if (m === 8) {
    practicalTip = pickLang({
      vi: 'Tháng 8 Dương lịch thường giao với Tháng 7 Âm lịch (mùa mưa Ngâu): rất hợp ký hợp đồng thiết kế, chọn vật liệu và gia công nội thất tại xưởng trước, rồi lắp đặt / nhập trạch vào tháng đẹp kế tiếp.',
      en: 'August often overlaps with seasonal monsoon rains: ideal for finalizing architectural drawings, locking materials, and workshop fabrication ahead of smooth on-site installation.',
      zh: '公历8月常临近传统七月雨季：非常适合定图、选材与工厂定制生产，待吉月直接进场安装入住。',
      ko: '8월은 장마·우기 구간으로 도면 확정·자재 선정 및 공장 제작을 먼저 진행하고 다음 길월에 현장 시공·입주하면 이상적입니다.',
      ja: '8月は天候変動が大きい時期のため、設計確定・素材選定・工場製作を先行し、好適な翌月に搬入・入居する段取りが安心です。',
      de: 'Der August eignet sich ideal für Entwurfsfreigabe, Bemusterung und Werkstattfertigung vor dem eigentlichen Einbau.',
    }, lang)
  } else if (m === 12 || m === 1) {
    practicalTip = pickLang({
      vi: 'Giai đoạn cận Tết cao điểm đội thợ và xưởng sản xuất nội thất: nên chốt bản vẽ thiết kế trước tối thiểu 6–8 tuần để đảm bảo tiến độ hoàn thiện chỉn chu kịp đón năm mới.',
      en: 'Peak pre-Lunar-New-Year demand for craftsmen and joinery workshops: lock drawings 6–8 weeks ahead to guarantee unhurried craftsmanship before the holidays.',
      zh: '年末节前为施工与木作工厂高峰期：建议提前 6–8 周锁定方案，确保从容保质交付。',
      ko: '연말·설 성수기는 시공팀과 제작 공장 일정이 빠르게 마감되므로 최소 6~8주 전 설계 확정을 권장합니다.',
      ja: '年末年始前は施工・造作工場の繁忙期のため、6〜8週間前の設計確定が丁寧な仕上がりの鍵となります。',
      de: 'In der Hochsaison zum Jahreswechsel empfiehlt sich die Entwurfsfreigabe 6–8 Wochen im Voraus für entspannte Umsetzung.',
    }, lang)
  } else if (m >= 9 && m <= 11) {
    practicalTip = pickLang({
      vi: 'Mùa Thu – đầu Đông thời tiết mát khô, độ ẩm ổn định: thời điểm vàng để sơn bả, lắp gỗ nội thất may đo và hoàn thiện công trình đạt độ sắc nét cao nhất.',
      en: 'Cool, dry autumn humidity creates golden site conditions for plastering, bespoke timber installation, and crisp paint finishes.',
      zh: '秋高气爽、湿度稳定：全年最适合油漆涂装、定制木作安装与精装交付的黄金窗口。',
      ko: '가을~초겨울은 습도가 안정적이어서 도장·원목 가구 시공과 마감 완성도를 높이기에 연중 최적기입니다.',
      ja: '秋から初冬は湿度が安定し、塗装や造作家具の精度が最も高まる絶好の施工シーズンです。',
      de: 'Stabile Herbstluftfeuchtigkeit bietet optimale Bedingungen für Putz-, Maler- und Maßmöbelarbeiten.',
    }, lang)
  } else {
    practicalTip = pickLang({
      vi: 'Thời tiết thuận lợi cho cả khảo sát, thi công phần thô lẫn lắp đặt nội thất; nên bắt đầu chốt thiết kế trước 3–4 tuần để chủ động vật tư và tiến độ.',
      en: 'Favorable seasonal conditions for both structural work and interior fit-out; lock design drawings 3–4 weeks ahead for smooth material lead times.',
      zh: '气候温和宜施工，建议提前 3–4 周敲定深化图纸与主材，保障现场无缝衔接。',
      ko: '시공 여건이 쾌적한 시기입니다. 착공·설치 3~4주 전 도면과 자재를 확정하면 일정이 매끄럽습니다.',
      ja: '気候が穏やかで施工しやすい時期です。3〜4週間前に図面と素材を確定するとスムーズに進みます。',
      de: 'Gute saisonale Bedingungen für Bau und Innenausbau — Planung 3–4 Wochen vorab abschließen.',
    }, lang)
  }

  const mStr = String(m).padStart(2, '0')
  const monthHeading = pickLang({
    vi: `Tháng ${mStr}/${buildYear} (Tháng ${chiName} · Hành ${monthElLabel})`,
    en: `Month ${mStr}/${buildYear} (${chiName} · ${monthElLabel})`,
    zh: `${buildYear}年${m}月（${chiName}月 · ${monthElLabel}行）`,
    ko: `${buildYear}년 ${m}월 (${chiName}월 · ${monthElLabel})`,
    ja: `${buildYear}年${m}月（${chiName}月・${monthElLabel}）`,
    de: `Monat ${mStr}/${buildYear} (${chiName} · ${monthElLabel})`,
  }, lang)

  return {
    month: m,
    year: buildYear,
    chiName,
    monthElKey: meta.el,
    monthElLabel,
    primaryRel,
    anyClash,
    score,
    tone,
    good: tone !== 'caution',
    relationLabel,
    monthHeading,
    practicalTip,
  }
}

export function findBestMonthsInYear(buildYear, p1, p2 = null, ownerRole = 'p1', purpose = 'build', lang = 'vi', count = 4) {
  if (!p1) return []
  const all = []
  for (let m = 1; m <= 12; m += 1) {
    const ev = evaluateBuildMonth(m, buildYear, p1, p2, ownerRole, purpose, lang)
    if (ev) all.push(ev)
  }
  return [...all]
    .sort((a, b) => b.score - a.score || a.month - b.month)
    .slice(0, count)
    .sort((a, b) => a.month - b.month)
}

/**
 * Analyzes Couple compatibility with 3 explicit ownership roles:
 *   'p1'   -> Partner 1 is Primary Homeowner
 *   'p2'   -> Partner 2 is Primary Homeowner
 *   'both' -> Co-owners (50/50 balanced priority, strictly penalizing Tuyệt Mệnh for either partner)
 */
export function analyzeCoupleCompatibility(p1, p2, lang = 'vi', ownerRole = 'p1') {
  const e1 = ELEMENTS[p1.elementKey]
  const e2 = ELEMENTS[p2.elementKey]

  let elementRelation = 'neutral'
  let bridgeElementKey = null
  let elementScore = 82

  if (e1.key === e2.key) {
    elementRelation = 'same'
    elementScore = 88
  } else if (e1.generates === e2.key || e2.generates === e1.key) {
    elementRelation = 'generating'
    elementScore = 96
  } else if (e1.overcomes === e2.key || e2.overcomes === e1.key) {
    elementRelation = 'clashing'
    elementScore = 68
    const dominant = e1.overcomes === e2.key ? e1 : e2
    bridgeElementKey = dominant.generates
  }

  const sameGroup = p1.group === p2.group
  const totalScore = Math.round((elementScore + (sameGroup ? 98 : 74)) / 2)
  const primary = ownerRole === 'p2' ? p2 : p1
  const secondary = ownerRole === 'p2' ? p1 : p2

  const combinedDirections = DIRECTIONS.map((d) => {
    const d1 = p1.directions.find((x) => x.key === d.key)
    const d2 = p2.directions.find((x) => x.key === d.key)
    const r1 = d1?.rank || 0
    const r2 = d2?.rank || 0
    const bothGood = Boolean(d1?.good && d2?.good)
    const oneGood = Boolean(d1?.good || d2?.good)
    const hasSevereClash = d1?.starKey === 'tuyetMenh' || d2?.starKey === 'tuyetMenh'

    let priorityScore = r1 + r2
    if (ownerRole === 'p1') {
      priorityScore = r1 * 2.2 + r2 * 0.8 + (d1?.good ? 8 : 0)
    } else if (ownerRole === 'p2') {
      priorityScore = r2 * 2.2 + r1 * 0.8 + (d2?.good ? 8 : 0)
    } else {
      // Co-owners 50/50: heavily reward bothGood, penalize Tuyệt Mệnh for either person
      priorityScore = r1 + r2 + (bothGood ? 12 : 0) - (hasSevereClash ? 6 : 0)
    }

    const isRecommended =
      ownerRole === 'both'
        ? sameGroup
          ? bothGood
          : oneGood && !hasSevereClash
        : ownerRole === 'p2'
          ? Boolean(d2?.good)
          : Boolean(d1?.good)

    return {
      ...d,
      dirLabel: pickLang(d.label, lang),
      dirShort: pickLang(d.short, lang),
      p1Star: d1,
      p2Star: d2,
      combinedRank: r1 + r2,
      priorityScore,
      bothGood,
      oneGood,
      hasSevereClash,
      good: isRecommended,
    }
  })

  const bestSharedDirs = [...combinedDirections]
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .slice(0, 4)

  const elementRelationLabel = {
    generating: pickLang({ vi: 'Tương Sinh Đại Cát', en: 'Mutually Generating (Ideal)', zh: '五行相生（大吉）', ko: '오행 상생 (최상)', ja: '五行相生（大吉）', de: 'Harmonisch Nährend (Ideal)' }, lang),
    same: pickLang({ vi: 'Bình Hòa Đồng Mệnh', en: 'Harmonious Same Element', zh: '同气比和（吉）', ko: '동일 오행 (조화)', ja: '比和（安定調和）', de: 'Ausgeglichen (Gleiches Element)' }, lang),
    clashing: pickLang({ vi: 'Cần Trung Hòa Không Gian', en: 'Balanced via Bridge Element', zh: '需以通关色彩材质调和', ko: '중화 컬러·소재로 균형 필요', ja: '中間要素の素材・色彩で調和', de: 'Ausgleich über Brücken-Element' }, lang),
    neutral: pickLang({ vi: 'Bình Hòa', en: 'Balanced', zh: '平和', ko: '균형', ja: '調和', de: 'Ausgeglichen' }, lang),
  }[elementRelation]

  const bridgeEl = bridgeElementKey ? ELEMENTS[bridgeElementKey] : null
  const paletteSwatches = bridgeEl
    ? [...bridgeEl.swatches.slice(0, 2), e1.swatches[0], e2.swatches[0]]
    : [...e1.swatches.slice(0, 2), ...e2.swatches.slice(0, 2)]

  const uniqueSwatches = []
  const seenHex = new Set()
  for (const sw of paletteSwatches) {
    if (sw && !seenHex.has(sw.hex)) {
      seenHex.add(sw.hex)
      uniqueSwatches.push(sw)
    }
  }

  const personalitySynergy = buildCouplePersonalitySynergy(p1, p2, elementRelation, sameGroup, lang)

  return {
    ownerRole,
    primary,
    secondary,
    sameGroup,
    elementRelation,
    elementRelationLabel,
    bridgeElementKey,
    bridgeElement: bridgeEl,
    totalScore,
    combinedDirections,
    bestSharedDirs,
    recommendedSwatches: uniqueSwatches.slice(0, 4),
    personalitySynergy,
  }
}

/**
 * Evaluates a Landed House facing direction (Main Door / Facade).
 */
export function evaluateHouseDirection(dirKey, p1, p2 = null, lang = 'vi', ownerRole = 'p1') {
  if (!dirKey) return null
  const primary = p2 && ownerRole === 'p2' ? p2 : p1
  const secondary = p2 ? (ownerRole === 'p2' ? p1 : p2) : null

  const d1 = p1.directions.find((d) => d.key === dirKey)
  if (!d1) return null
  const d2 = p2 ? p2.directions.find((d) => d.key === dirKey) : null
  const dPrimary = primary.directions.find((d) => d.key === dirKey)
  const dirLabel = getDirectionLabel(dirKey, lang)

  const bothGood = d2 ? d1.good && d2.good : d1.good
  const splitMatch = d2 ? d1.good !== d2.good : false
  const hasTuyetMenh = d1.starKey === 'tuyetMenh' || d2?.starKey === 'tuyetMenh'

  let status = 'great'
  let stars = 5
  if (bothGood) {
    status = dPrimary.rank >= 3 ? 'great' : 'good'
    stars = dPrimary.rank >= 3 ? 5 : 4
  } else if (splitMatch) {
    if (ownerRole === 'both') {
      status = hasTuyetMenh ? 'remedy' : 'mixed'
      stars = hasTuyetMenh ? 3 : 4
    } else {
      status = dPrimary.good ? 'good' : 'mixed'
      stars = dPrimary.good ? 4 : 3
    }
  } else {
    status = dPrimary.rank <= -3 ? 'remedy-strong' : 'remedy'
    stars = dPrimary.rank <= -3 ? 2 : 3
  }

  const remedyTips = []
  if (status === 'great' || status === 'good') {
    remedyTips.push(
      pickLang({
        vi: `Mặt tiền / cửa chính hướng ${dirLabel} rơi vào cung ${dPrimary.starLabel} — rất thuận đón gió tự nhiên, ánh sáng và vượng khí cho ngôi nhà.`,
        en: `Main facade facing ${dirLabel} aligns with ${dPrimary.starLabel} — welcoming natural ventilation, daylight, and auspicious momentum.`,
        zh: `大门朝向${dirLabel}落入${dPrimary.starLabel} — 非常契合自然采光、穿堂通风与旺宅格局。`,
        ko: `${dirLabel} 방향 주출입구는 ${dPrimary.starLabel}에 해당해 채광·통풍과 공간 활력이 매우 좋습니다.`,
        ja: `${dirLabel}向きの玄関は${dPrimary.starLabel}にあたり、自然採光と心地よい通風に最適です。`,
        de: `Haupteingang Richtung ${dirLabel} liegt im Sektor ${dPrimary.starLabel} — ideal für Tageslicht & Raumfluss.`,
      }, lang),
    )
    remedyTips.push(
      pickLang({
        vi: `Đặt tọa bếp tại cung ${primary.kitchenBaseDir.dirLabel} (${primary.kitchenBaseDir.starShort}) và xoay hướng mặt bếp nhìn về ${primary.bestDir.dirLabel} để giữ vượng khí bền vững.`,
        en: `Anchor the kitchen stove in ${primary.kitchenBaseDir.dirLabel} (${primary.kitchenBaseDir.starShort}) facing ${primary.bestDir.dirLabel} to lock in lasting harmony.`,
        zh: `建议灶台坐落${primary.kitchenBaseDir.dirLabel}（${primary.kitchenBaseDir.starShort}）并朝向${primary.bestDir.dirLabel}，坐凶朝吉。`,
        ko: `주방 화구는 ${primary.kitchenBaseDir.dirLabel}(${primary.kitchenBaseDir.starShort})에 두고 ${primary.bestDir.dirLabel}을 향하도록 배치하세요.`,
        ja: `キッチンは${primary.kitchenBaseDir.dirLabel}（${primary.kitchenBaseDir.starShort}）に配置し、${primary.bestDir.dirLabel}を向く構成が理想です。`,
        de: `Kochbereich im Sektor ${primary.kitchenBaseDir.dirLabel} mit Blickrichtung ${primary.bestDir.dirLabel} anlegen.`,
      }, lang),
    )
  } else if (status === 'mixed' && d2 && secondary) {
    const favored = d1.good ? p1 : p2
    const other = d1.good ? p2 : p1
    remedyTips.push(
      pickLang({
        vi: `Hướng ${dirLabel} hợp cung tốt cho người sinh năm ${favored.birthYear} (${favored.trigram}), cần hỗ trợ cân bằng cho người sinh năm ${other.birthYear} (${other.trigram}) qua bố trí nội thất phân vùng.`,
        en: `${dirLabel} empowers the ${favored.birthYear} partner (${favored.trigram}); balance the ${other.birthYear} partner (${other.trigram}) through tailored interior orientation.`,
        zh: `${dirLabel}对${favored.birthYear}年一方大吉，建议通过卧室与书房朝向精准补足${other.birthYear}年一方。`,
        ko: `${dirLabel} 방향은 ${favored.birthYear}년생에게 길하며, ${other.birthYear}년생을 위해 침실·서재 방향으로 균형을 맞추세요.`,
        ja: `${dirLabel}は${favored.birthYear}年生まれに好適。${other.birthYear}年生まれの方は寝室・書斎の向きで調和させます。`,
        de: `${dirLabel} stärkt ${favored.birthYear}; ${other.birthYear} gezielt über Schlafzimmer & Arbeitsplatz ausgleichen.`,
      }, lang),
    )
    remedyTips.push(
      pickLang({
        vi: `Giải pháp kiến trúc: xoay đầu giường phòng ngủ chính hoặc bàn làm việc của người sinh năm ${other.birthYear} về hướng ${other.bestDir.dirLabel} (${other.bestDir.starShort}) hoặc ${other.healthDir.dirLabel}.`,
        en: `Architectural balance: orient the master bedhead or desk for ${other.birthYear} toward ${other.bestDir.dirLabel} (${other.bestDir.starShort}) or ${other.healthDir.dirLabel}.`,
        zh: `建筑平衡方案：将${other.birthYear}年一方的床头或书桌朝向${other.bestDir.dirLabel}（${other.bestDir.starShort}）或${other.healthDir.dirLabel}。`,
        ko: `건축 보완: ${other.birthYear}년생의 침대 헤드나 책상을 ${other.bestDir.dirLabel} 또는 ${other.healthDir.dirLabel} 방향으로 배치하세요.`,
        ja: `設計提案：${other.birthYear}年生まれの方のベッドやデスクを${other.bestDir.dirLabel}または${other.healthDir.dirLabel}向きに。`,
        de: `Architektur-Lösung: Bettkopf oder Schreibtisch für ${other.birthYear} nach ${other.bestDir.dirLabel} oder ${other.healthDir.dirLabel} ausrichten.`,
      }, lang),
    )
  } else {
    remedyTips.push(
      pickLang({
        vi: `Thiết kế sảnh đệm (Foyer) + vách lam gỗ / CNC nghệ thuật ngay sau cửa chính để bẻ dòng khí vào nhà hướng mềm mại về cung ${primary.bestDir.dirLabel} (${primary.bestDir.starShort}).`,
        en: `Design an architectural foyer with timber slats or bespoke screen inside the entry to redirect airflow gently toward ${primary.bestDir.dirLabel} (${primary.bestDir.starShort}).`,
        zh: `在入户处增设玄关缓冲与木格栅隔断，将气流柔和引导至${primary.bestDir.dirLabel}（${primary.bestDir.starShort}）吉方。`,
        ko: `현관 중문과 우드 루버 파티션으로 실내 동선과 기류를 ${primary.bestDir.dirLabel}(${primary.bestDir.starShort}) 방향으로 부드럽게 유도하세요.`,
        ja: `玄関に前室と木製ルーバーを設け、室内の気流を${primary.bestDir.dirLabel}（${primary.bestDir.starShort}）方向へ導きます。`,
        de: `Entrée mit Holzlamellen-Raumteiler planen, um den Raumfluss sanft Richtung ${primary.bestDir.dirLabel} zu lenken.`,
      }, lang),
    )
    remedyTips.push(
      pickLang({
        vi: `Áp dụng nguyên tắc "Đa cát thắng tiểu hung": xoay bếp về ${primary.bestDir.dirLabel}, bố trí phòng ngủ chính hướng ${primary.healthDir.dirLabel} và ưu tiên vật liệu hợp mệnh ${primary.elementLabel}.`,
        en: `Apply "Multiple Auspicious Zones": face kitchen toward ${primary.bestDir.dirLabel}, anchor master bedroom in ${primary.healthDir.dirLabel}, and use ${primary.elementLabel}-aligned finishes.`,
        zh: `运用“多吉胜小凶”原则：厨房朝${primary.bestDir.dirLabel}，主卧置于${primary.healthDir.dirLabel}，搭配${primary.elementLabel}行材质。`,
        ko: `'다길승소흉' 원칙 적용: 주방은 ${primary.bestDir.dirLabel}, 안방은 ${primary.healthDir.dirLabel} 배치 및 ${primary.elementLabel} 마감재 활용.`,
        ja: `「多吉勝小凶」の原則：キッチンは${primary.bestDir.dirLabel}、主寝室は${primary.healthDir.dirLabel}とし、${primary.elementLabel}に調和する素材を採用。`,
        de: `Ausgleichsprinzip: Küche nach ${primary.bestDir.dirLabel}, Schlafzimmer nach ${primary.healthDir.dirLabel} und passende ${primary.elementLabel}-Materialien.`,
      }, lang),
    )
    remedyTips.push(
      pickLang({
        vi: `Với nhà phố/biệt thự có sân vườn hoặc 2 mặt thoáng, ưu tiên mở thêm cửa phụ / cửa trượt sân vườn hướng ${primary.bestDir.dirLabel} hoặc ${primary.harmonyDir.dirLabel} để tăng cường nạp sinh khí.`,
        en: `For villas or corner townhouses, open secondary garden sliders toward ${primary.bestDir.dirLabel} or ${primary.harmonyDir.dirLabel} to amplify auspicious airflow.`,
        zh: `若带庭院或双面采光，可在${primary.bestDir.dirLabel}或${primary.harmonyDir.dirLabel}侧增设庭院移门与采光窗。`,
        ko: `정원이나 측면 개방이 가능하면 ${primary.bestDir.dirLabel} 또는 ${primary.harmonyDir.dirLabel} 방향으로 보조 출입구·창호를 계획하세요.`,
        ja: `庭や二面採光がある場合は、${primary.bestDir.dirLabel}または${primary.harmonyDir.dirLabel}側に大開口を計画すると効果的です。`,
        de: `Bei Garten- oder Eckgrundstücken große Öffnungen Richtung ${primary.bestDir.dirLabel} oder ${primary.harmonyDir.dirLabel} vorsehen.`,
      }, lang),
    )
  }

  return {
    propertyType: 'house',
    dirKey,
    dirLabel,
    status,
    stars,
    p1Star: d1,
    p2Star: d2,
    remedyTips,
  }
}

/**
 * Evaluates Floor Number according to traditional Hà Đồ Five-Element numerology for Apartments.
 */
export function evaluateFloorElement(floorInput, p1, p2 = null, ownerRole = 'p1', lang = 'vi') {
  const primary = p2 && ownerRole === 'p2' ? p2 : p1
  const elKey = primary.elementKey
  const el = ELEMENTS[elKey]
  const supportEl = ELEMENTS[el.generatedBy]

  const bestDigits = [...supportEl.floorDigits, ...el.floorDigits]
  const floorNum = Number(floorInput)
  if (!Number.isFinite(floorNum) || floorNum < 1) {
    return {
      hasFloor: false,
      bestDigits,
      bestDigitsText: bestDigits.join(', '),
      primaryElLabel: primary.elementLabel,
      supportElLabel: pickLang(supportEl.label, lang),
    }
  }

  const lastDigit = Math.floor(floorNum) % 10
  const floorElKey = FLOOR_DIGIT_ELEMENT[lastDigit]
  const floorEl = ELEMENTS[floorElKey]

  let relation = 'neutral'
  let good = true
  if (floorElKey === el.generatedBy) {
    relation = 'generating'
    good = true
  } else if (floorElKey === elKey) {
    relation = 'same'
    good = true
  } else if (floorElKey === el.overcomeBy) {
    relation = 'clashing'
    good = false
  } else if (floorElKey === el.generates) {
    relation = 'draining'
    good = true
  }

  const verdictMap = {
    generating: pickLang({ vi: `Tương Sinh Đại Cát (Tầng hành ${pickLang(floorEl.label, 'vi')} sinh mệnh ${primary.elementLabel})`, en: `Ideal Generating Match (${pickLang(floorEl.label, 'en')} nourishes ${primary.elementLabel})`, zh: `五行相生大吉（${pickLang(floorEl.label, 'zh')}生${primary.elementLabel}）`, ko: `오행 상생 대길 (${pickLang(floorEl.label, 'ko')} → ${primary.elementLabel})`, ja: `相生・大吉（${pickLang(floorEl.label, 'ja')}生${primary.elementLabel}）`, de: `Ideal Nährend (${pickLang(floorEl.label, 'de')} stärkt ${primary.elementLabel})` }, lang),
    same: pickLang({ vi: `Bình Hòa Đồng Mệnh (Tầng hành ${pickLang(floorEl.label, 'vi')} hỗ trợ bền vững)`, en: `Harmonious Match (Same ${pickLang(floorEl.label, 'en')} element)`, zh: `同气比和（吉）`, ko: `동일 오행 조화 (길)`, ja: `比和・良好`, de: `Ausgeglichen (Gleiches Element)` }, lang),
    draining: pickLang({ vi: `Bình Ổn — Có thể bổ trợ nhẹ bằng màu sắc nội thất hành ${pickLang(supportEl.label, 'vi')}`, en: `Balanced — gently reinforce with ${pickLang(supportEl.label, 'en')} interior accents`, zh: `平稳可用 — 搭配${pickLang(supportEl.label, 'zh')}色系软装更佳`, ko: `무난함 — ${pickLang(supportEl.label, 'ko')} 계열 인테리어 포인트 추천`, ja: `安定 — ${pickLang(supportEl.label, 'ja')}系カラーで補強すると好適`, de: `Ausgewogen — mit ${pickLang(supportEl.label, 'de')}-Akzenten abrunden` }, lang),
    neutral: pickLang({ vi: `Khá Tốt — Dễ tối ưu bằng bảng vật liệu nội thất hợp bản mệnh`, en: `Favorable — easily elevated with element-matched interior materials`, zh: `良好 — 配合契合命理的室内材质即可锦上添花`, ko: `양호 — 맞춤 인테리어 자재로 완성도 향상`, ja: `良好 — 調和する内装素材で心地よく整います`, de: `Gut — mit passenden Interior-Materialien optimal` }, lang),
    clashing: pickLang({ vi: `Tầng hành ${pickLang(floorEl.label, 'vi')} hơi khắc mệnh ${primary.elementLabel} — hóa giải nhẹ bằng vật liệu hành ${pickLang(supportEl.label, 'vi')} trong nội thất`, en: `Floor (${pickLang(floorEl.label, 'en')}) slightly contrasts ${primary.elementLabel} — easily balanced via ${pickLang(supportEl.label, 'en')} interior finishes`, zh: `楼层属${pickLang(floorEl.label, 'zh')}略克${primary.elementLabel} — 室内融入${pickLang(supportEl.label, 'zh')}系材质即可化解`, ko: `층수(${pickLang(floorEl.label, 'ko')})가 다소 상극 — ${pickLang(supportEl.label, 'ko')} 계열 마감재로 부드럽게 중화하세요`, ja: `階層（${pickLang(floorEl.label, 'ja')}）がやや相克 — ${pickLang(supportEl.label, 'ja')}要素の内装材で調和可能です`, de: `Etage (${pickLang(floorEl.label, 'de')}) leicht kontrastierend — über ${pickLang(supportEl.label, 'de')}-Materialien ausgleichen` }, lang),
  }

  return {
    hasFloor: true,
    floorNum: Math.floor(floorNum),
    lastDigit,
    floorElKey,
    floorElLabel: pickLang(floorEl.label, lang),
    relation,
    good,
    verdict: verdictMap[relation],
    bestDigits,
    bestDigitsText: bestDigits.join(', '),
    primaryElLabel: primary.elementLabel,
    supportElLabel: pickLang(supportEl.label, lang),
  }
}

/**
 * Dedicated Contemporary Apartment / Condo Feng Shui Evaluator:
 * Weighs Balcony/Logia Orientation (60% — daylight & fresh air intake) + Apartment Entry Door (40%) + Floor Number.
 */
export function evaluateApartmentDirection(balconyDirKey, doorDirKey, p1, p2 = null, ownerRole = 'p1', lang = 'vi') {
  const primary = p2 && ownerRole === 'p2' ? p2 : p1
  const balKey = balconyDirKey || primary.bestDir.key
  const entryKey = doorDirKey || ''

  const balP1 = p1.directions.find((d) => d.key === balKey)
  const balP2 = p2 ? p2.directions.find((d) => d.key === balKey) : null
  const balPrim = primary.directions.find((d) => d.key === balKey)

  const doorP1 = entryKey ? p1.directions.find((d) => d.key === entryKey) : null
  const doorP2 = entryKey && p2 ? p2.directions.find((d) => d.key === entryKey) : null
  const doorPrim = entryKey ? primary.directions.find((d) => d.key === entryKey) : null

  const balLabel = getDirectionLabel(balKey, lang)
  const doorLabel = entryKey ? getDirectionLabel(entryKey, lang) : ''

  // Combined weighted score for apartment (Balcony 60% + Door 40%)
  const balScore = balPrim.good ? (balPrim.rank >= 3 ? 5 : 4) : balPrim.rank <= -3 ? 2 : 3
  const doorScore = doorPrim ? (doorPrim.good ? (doorPrim.rank >= 3 ? 5 : 4) : doorPrim.rank <= -3 ? 2 : 3) : balScore
  const avg = Math.round(balScore * 0.6 + doorScore * 0.4)

  let status = 'good'
  if (avg >= 5) status = 'great'
  else if (avg === 4) status = 'good'
  else if (avg === 3) status = balPrim.good || doorPrim?.good ? 'mixed' : 'remedy'
  else status = 'remedy-strong'

  const remedyTips = []
  if (balPrim.good) {
    remedyTips.push(
      pickLang({
        vi: `Ban công hướng ${balLabel} đạt cung ${balPrim.starLabel} — điểm cộng rất lớn cho căn hộ chung cư, giúp phòng khách luôn tràn ngập sinh khí và ánh sáng tự nhiên.`,
        en: `Balcony facing ${balLabel} aligns with ${balPrim.starLabel} — a major strength for high-rise living, flooding the living space with daylight and fresh air.`,
        zh: `主阳台朝向${balLabel}落入${balPrim.starLabel} — 高层公寓核心优势，客厅纳气采光极佳。`,
        ko: `발코니가 ${balLabel}(${balPrim.starLabel})을 향해 아파트 채광과 자연 환기 기류가 매우 뛰어납니다.`,
        ja: `バルコニーが${balLabel}（${balPrim.starLabel}）向きで、高層マンションの採光・通風に大きな強みとなります。`,
        de: `Balkon Richtung ${balLabel} (${balPrim.starLabel}) — ideal für viel Tageslicht und frische Luft in der Wohnung.`,
      }, lang),
    )
  } else {
    remedyTips.push(
      pickLang({
        vi: `Ban công hướng ${balLabel} rơi vào cung ${balPrim.starLabel} — với chung cư không đổi được kết cấu, hãy bố trí rèm 2 lớp (voan + vải cản sáng), cây xanh lọc khí và ánh sáng ấm 3000K để điều tiết luồng khí.`,
        en: `Balcony faces ${balLabel} (${balPrim.starLabel}) — balance effortlessly without structural changes using sheer + blackout layered drapes, air-purifying greenery, and 3000K warm lighting.`,
        zh: `阳台朝${balLabel}（${balPrim.starLabel}）— 无需改动结构，建议采用双层窗帘（纱帘+遮光帘）、绿植缓冲及3000K暖光柔化气场。`,
        ko: `발코니가 ${balLabel}(${balPrim.starLabel}) 향 — 구조 변경 없이 쉬어·암막 이중 커튼, 실내 식재, 3000K 간접 조명으로 기류를 부드럽게 조절하세요.`,
        ja: `バルコニーが${balLabel}（${balPrim.starLabel}）向き — レース＋遮光の二重カーテン、観葉植物、3000K照明で穏やかに整えられます。`,
        de: `Balkon Richtung ${balLabel} (${balPrim.starLabel}) — mit doppellagigen Vorhängen, Grünpflanzen und 3000K-Licht harmonisch ausgleichen.`,
      }, lang),
    )
  }

  if (doorPrim) {
    if (doorPrim.good) {
      remedyTips.push(
        pickLang({
          vi: `Cửa ra vào căn hộ hướng ${doorLabel} thuộc cung ${doorPrim.starLabel} — tạo sảnh vào gọn sạch, đặt tủ giày kịch trần giấu cánh và đèn cảm biến ấm đón khí tốt từ hành lang.`,
          en: `Entry door facing ${doorLabel} (${doorPrim.starLabel}) — keep the foyer uncluttered with a flush full-height shoe cabinet and warm sensor lighting.`,
          zh: `入户门朝${doorLabel}（${doorPrim.starLabel}）— 建议定制通顶隐形玄关柜与暖色感应灯，保持入户整洁纳吉。`,
          ko: `현관문 ${doorLabel}(${doorPrim.starLabel}) — 깔끔한 빌트인 신발장과 따뜻한 센서등으로 쾌적한 진입 공간을 연출하세요.`,
          ja: `玄関ドアは${doorLabel}（${doorPrim.starLabel}）— 天井高のシューズ収納と暖色センサー照明ですっきり整えます。`,
          de: `Wohnungseingang ${doorLabel} (${doorPrim.starLabel}) — klares Entrée mit flächenbündigem Schrank und warmem Licht gestalten.`,
        }, lang),
      )
    } else {
      remedyTips.push(
        pickLang({
          vi: `Cửa căn hộ hướng ${doorLabel} (${doorPrim.starLabel}) — dùng vách lam gỗ/kính sọc kết hợp tủ giày tại lối vào để chặn tầm nhìn xuyên thẳng từ hành lang ra ban công ("xuyên tâm sát"), chuyển hướng di chuyển về cung ${primary.bestDir.dirLabel}.`,
          en: `Entry door faces ${doorLabel} (${doorPrim.starLabel}) — install a slim fluted-glass or timber-slat screen with entry cabinetry to prevent direct door-to-balcony rush and guide flow toward ${primary.bestDir.dirLabel}.`,
          zh: `入户门朝${doorLabel}（${doorPrim.starLabel}）— 在玄关增设长虹玻璃或木格栅隔断，化解“穿堂煞”，柔和引导动线朝向${primary.bestDir.dirLabel}。`,
          ko: `현관문 ${doorLabel}(${doorPrim.starLabel}) — 현관에 플루티드 글래스나 우드 루버 가벽을 설치해 복도~발코니 직선 기류를 완화하고 ${primary.bestDir.dirLabel} 방향으로 유도하세요.`,
          ja: `玄関ドアが${doorLabel}（${doorPrim.starLabel}）— リブガラスや木格子パーティションで廊下からバルコニーへの直進気流を和らげます。`,
          de: `Eingang ${doorLabel} (${doorPrim.starLabel}) — Riffelglas- oder Holzlamellen-Trennwand im Flur verhindert direkten Durchzug zum Balkon.`,
        }, lang),
      )
    }
  }

  remedyTips.push(
    pickLang({
      vi: `Nội thất căn hộ: xoay đầu giường phòng ngủ chính về ${primary.healthDir.dirLabel} (${primary.healthDir.starShort}), khu bếp điện từ ưu tiên nhìn về ${primary.bestDir.dirLabel} hoặc ${primary.harmonyDir.dirLabel}.`,
      en: `Apartment interior tuning: orient the master bedhead toward ${primary.healthDir.dirLabel} (${primary.healthDir.starShort}) and align kitchen worktop sightlines toward ${primary.bestDir.dirLabel}.`,
      zh: `公寓室内精调：主卧床头朝向${primary.healthDir.dirLabel}（${primary.healthDir.starShort}），开放式厨房操作面优先朝向${primary.bestDir.dirLabel}或${primary.harmonyDir.dirLabel}。`,
      ko: `아파트 인테리어 팁: 안방 침대 헤드는 ${primary.healthDir.dirLabel}(${primary.healthDir.starShort}), 주방은 ${primary.bestDir.dirLabel} 방향으로 계획하세요.`,
      ja: `室内調整：主寝室ベッドは${primary.healthDir.dirLabel}（${primary.healthDir.starShort}）向き、キッチンは${primary.bestDir.dirLabel}向きを優先します。`,
      de: `Interior-Feinschliff: Hauptbett Richtung ${primary.healthDir.dirLabel}, Küchenausrichtung Richtung ${primary.bestDir.dirLabel}.`,
    }, lang),
  )

  return {
    propertyType: 'apartment',
    dirKey: balKey,
    dirLabel: balLabel,
    balconyDirKey: balKey,
    balconyLabel: balLabel,
    doorDirKey: entryKey,
    doorLabel,
    status,
    stars: avg,
    p1Star: balP1,
    p2Star: balP2,
    doorP1Star: doorP1,
    doorP2Star: doorP2,
    remedyTips,
  }
}

/**
 * Synthesizes an executive "Should you choose this option?" architectural verdict
 * combining Direction Assessment + Couple Harmony / Floor Element + Build/Move-in Year Timing.
 */
export function evaluateOverallVerdict({
  dirEval,
  coupleAnalysis = null,
  floorEval = null,
  buildCheck1,
  buildCheck2 = null,
  monthEval = null,
  propertyType = 'house',
  purpose = 'build',
  suggestedGoodYears = [],
  primaryPerson,
  safeBuildYear,
  lang = 'vi',
}) {
  if (!dirEval || !primaryPerson) return null

  const isInterior = purpose === 'interior'
  const isRenovate = purpose === 'renovate'

  const dirScoreMap = {
    great: 98,
    good: 87,
    mixed: 73,
    remedy: isInterior ? 68 : 58,
    'remedy-strong': isInterior ? 58 : 44,
  }
  const dirScore = dirScoreMap[dirEval.status] ?? 72
  const dirGood = dirEval.status === 'great' || dirEval.status === 'good'
  const dirMixed = dirEval.status === 'mixed'

  const rawYearGood = buildCheck2
    ? Boolean(buildCheck1?.isGreat || buildCheck2?.isGreat)
    : Boolean(buildCheck1?.isGreat)
  const bothYearGood = buildCheck2 ? Boolean(buildCheck1?.isGreat && buildCheck2?.isGreat) : Boolean(buildCheck1?.isGreat)

  // Non-structural interior fit-out / light refresh does NOT suffer strict groundbreaking Kim Lâu/Hoang Ốc blocks
  const yearGood = isInterior ? true : rawYearGood

  let yearScore = 62
  if (isInterior) yearScore = monthEval ? monthEval.score : rawYearGood ? 96 : 90
  else if (bothYearGood) yearScore = 98
  else if (rawYearGood) yearScore = 86
  else if ((buildCheck1?.violations ?? 2) <= 1) yearScore = 70
  if (!isInterior && monthEval) {
    yearScore = Math.round(yearScore * 0.7 + monthEval.score * 0.3)
  }

  let score
  if (coupleAnalysis) {
    const coupleScore = Number(coupleAnalysis.totalScore) || 80
    score = Math.round(dirScore * 0.54 + yearScore * 0.24 + coupleScore * 0.22)
  } else if (propertyType === 'apartment' && floorEval?.hasFloor) {
    const floorScore = floorEval.good ? 92 : 66
    score = Math.round(dirScore * 0.56 + yearScore * 0.24 + floorScore * 0.2)
  } else {
    score = Math.round(dirScore * 0.72 + yearScore * 0.28)
  }
  score = Math.min(99, Math.max(42, score))

  let tier = 'conditional'
  if (dirGood && score >= 85) tier = 'recommended-strong'
  else if (dirGood || score >= 74) tier = 'recommended'
  else if (dirMixed || isInterior || score >= 60) tier = 'conditional'
  else tier = 'caution'

  const decisionBadge = {
    'recommended-strong': pickLang({
      vi: isInterior ? 'Rất nên làm ngay' : isRenovate ? 'Rất thuận sửa nhà' : 'Rất nên chọn',
      en: isInterior ? 'Ideal to Proceed Now' : isRenovate ? 'Ideal for Renovation' : 'Strongly Recommended',
      zh: isInterior ? '非常适合立即定制' : isRenovate ? '非常适合今年改造' : '强烈推荐选用',
      ko: isInterior ? '바로 진행 추천' : isRenovate ? '리모델링 최적기' : '적극 추천',
      ja: isInterior ? '今すぐ実施に最適' : isRenovate ? '改修に非常に好適' : '非常に好適・おすすめ',
      de: isInterior ? 'Ideal zum Starten' : isRenovate ? 'Ideal für Umbau' : 'Sehr empfehlenswert',
    }, lang),
    recommended: pickLang({
      vi: isInterior ? 'Nên làm · Tối ưu nhẹ' : isRenovate ? 'Nên cải tạo · Tối ưu nhẹ' : 'Nên chọn · Tối ưu nhẹ',
      en: 'Recommended · Light Tuning',
      zh: '推荐选用 · 轻微调优',
      ko: '추천 · 가벼운 보완',
      ja: 'おすすめ・軽微調整',
      de: 'Empfehlenswert',
    }, lang),
    conditional: pickLang({
      vi: isInterior ? 'Làm đẹp · Hóa giải nội thất' : isRenovate ? 'Cải tạo được · Cần hóa giải' : 'Chọn được · Cần hóa giải',
      en: isInterior ? 'Great with Interior Cures' : 'Viable with Remedies',
      zh: isInterior ? '软装布局轻松化解' : '可选用 · 需建筑化解',
      ko: isInterior ? '인테리어로 충분히 보완' : '선택 가능 · 건축 보완',
      ja: isInterior ? '内装調整で快適に整う' : '条件付き可・設計調整',
      de: isInterior ? 'Mit Interior-Konzept ideal' : 'Mit Ausgleich möglich',
    }, lang),
    caution: pickLang({
      vi: isRenovate ? 'Cân nhắc kỹ tuổi & phương án' : 'Nên cân nhắc thêm',
      en: 'Consider Alternatives',
      zh: '建议谨慎评估',
      ko: '신중한 검토 권장',
      ja: '慎重な検討を推奨',
      de: 'Alternativen prüfen',
    }, lang),
  }[tier]

  const bestAlt1 = primaryPerson.goodDirections?.[0]?.dirLabel || ''
  const bestAlt2 = primaryPerson.goodDirections?.[1]?.dirLabel || ''
  const altDirsText = bestAlt2 ? `${bestAlt1} / ${bestAlt2}` : bestAlt1
  const nextYearsText = suggestedGoodYears?.length ? suggestedGoodYears.join(', ') : ''
  const dirName = dirEval.dirLabel || ''

  let summary = ''
  if (isInterior) {
    if (dirGood) {
      summary = pickLang({
        vi: `Làm nội thất / sửa nhẹ không đụng kết cấu nên bạn hoàn toàn LÀM NGAY trong năm ${safeBuildYear} mà không cần kiêng nặng Kim Lâu hay Hoang Ốc. Hướng ${dirName} vốn đã đẹp — chỉ cần đầu tư đúng vật liệu, ánh sáng và bố trí bếp – phòng ngủ là không gian thăng hạng trọn vẹn.`,
        en: `Non-structural interior fit-out does not face strict groundbreaking bans in ${safeBuildYear}. With ${dirName} already auspicious, focus directly on bespoke finishes, lighting, and room alignment for immediate results.`,
        zh: `不拆改主体结构的室内定制在${safeBuildYear}年无需严忌动土年，且${dirName}朝向极佳 — 直接聚焦材质、灯光与软装布局即可全面升级居住体验。`,
        ko: `구조 변경이 없는 인테리어는 ${safeBuildYear}년에도 건축 흉년 부담 없이 진행할 수 있습니다. ${dirName} 방향도 훌륭해 마감재와 가구 배치에 집중하면 완성도가 극대화됩니다.`,
        ja: `構造を触らない内装・オーダー家具は${safeBuildYear}年も厳格な着工制限なく進められます。${dirName}向きも良好なため、素材・照明・家具配置に注力するのが最適です。`,
        de: `Interior-Design ohne statische Eingriffe ist ${safeBuildYear} flexibel umsetzbar. Da ${dirName} bereits sehr günstig ist, entfalten Materialien, Licht und Maßmöbel maximale Wirkung.`,
      }, lang)
    } else {
      summary = pickLang({
        vi: `Dù hiện trạng hướng ${dirName} chưa thật hợp tuổi, mảng làm nội thất / sửa nhẹ VẪN LÀM NGAY được trong năm ${safeBuildYear} (không cần động thổ) và hóa giải rất êm bằng vách lam/kính sọc đổi khí, xoay đầu giường Master, chỉnh hướng bếp cùng bảng màu tương sinh.`,
        en: `Even though existing ${dirName} orientation isn't ideal, non-structural interior work can proceed smoothly in ${safeBuildYear} — curing airflow gracefully with slatted screens, rotated bedhead & kitchen focus, and balancing finishes.`,
        zh: `即便现有${dirName}朝向略有不足，${safeBuildYear}年仍可直接推进轻装修与全屋定制 — 借助玄关格栅、床头朝向与通关色系轻松化解。`,
        ko: `기존 ${dirName} 방향이 다소 아쉬워도 구조 변경 없는 인테리어는 ${safeBuildYear}년에 바로 진행하며 루버 가벽·침실 방향·중화 컬러로 부드럽게 보완할 수 있습니다.`,
        ja: `既存の${dirName}向きに課題があっても、構造を触らない内装なら${safeBuildYear}年に実施でき、ルーバーやベッド・キッチン配置、調和カラーで心地よく整えられます。`,
        de: `Auch bei bestehender ${dirName}-Ausrichtung lässt sich Interior-Design ${safeBuildYear} problemlos umsetzen und über Raumteiler, Bett-Ausrichtung und Farbharmonie optimal ausgleichen.`,
      }, lang)
    }
  } else if (isRenovate) {
    if (dirGood && rawYearGood) {
      summary = pickLang({
        vi: `Rất thuận lợi để tiến hành sửa nhà / cải tạo lớn trong năm ${safeBuildYear}: hướng hiện trạng ${dirName} tốt sẵn và tuổi gia chủ đẹp — nên kết hợp tối ưu lại thông gió, ánh sáng và trục bếp – phòng ngủ ngay trong đợt cải tạo này.`,
        en: `Excellent alignment for major remodeling in ${safeBuildYear}: existing ${dirName} orientation is favorable and timing is clear — maximize daylight, ventilation, and kitchen/bedroom flow during this renovation.`,
        zh: `${safeBuildYear}年极适合开展旧房结构改造：现有${dirName}朝向良好且年份适宜，建议同步升级采光通风与厨卧布局。`,
        ko: `${safeBuildYear}년은 대수선·리모델링에 매우 좋은 시기입니다. 기존 ${dirName} 방향과 시기 모두 훌륭해 채광·동선·주방 구조를 함께 업그레이드하세요.`,
        ja: `${safeBuildYear}年は大規模リフォームに非常に好適です。既存の${dirName}向き・時期ともに良好なため、採光・通風と水回り動線をまとめて整える好機です。`,
        de: `Beste Voraussetzungen für einen Umbau in ${safeBuildYear}: ${dirName} und Timing passen ideal — nutzen Sie die Sanierung für mehr Licht und klare Raumachsen.`,
      }, lang)
    } else if (dirGood && !rawYearGood) {
      summary = pickLang({
        vi: `Hướng nhà hiện tại (${dirName}) vốn tốt, chỉ có năm ${safeBuildYear} hơi cần lưu ý nếu sửa lớn đụng kết cấu/mái. Bạn nên lên bản vẽ cải tạo trước, tách phần làm nội thất nhẹ làm trước hoặc mượn tuổi/chờ năm đẹp (${nextYearsText || 'gần nhất'}) cho hạng mục đập phá.`,
        en: `Your existing ${dirName} orientation is already strong; only heavy structural work in ${safeBuildYear} needs timing care. Prepare drawings now, start non-structural finishes first, or schedule demolition in ${nextYearsText || 'the next ideal year'}.`,
        zh: `现有${dirName}朝向原本不错，仅${safeBuildYear}年涉及拆改结构需留意年份 — 建议先出图、优先推进轻装，或择吉年${nextYearsText ? `（${nextYearsText}）` : ''}动工结构项。`,
        ko: `기존 ${dirName} 방향은 좋으나 ${safeBuildYear}년은 구조 철거·증축 시기에 주의가 필요합니다. 설계를 먼저 마치고 경미한 마감부터 진행하거나 길년(${nextYearsText || '가까운 해'})에 대수선을 잡으세요.`,
        ja: `既存の${dirName}向きは良好ですが、${safeBuildYear}年は構造を伴う大規模改修に注意が必要です。設計を先行し、軽改修から始めるか吉年（${nextYearsText || '直近'}）に合わせる進め方が安心です。`,
        de: `Die bestehende ${dirName}-Ausrichtung ist stark; lediglich schwere Umbauten in ${safeBuildYear} erfordern Timing-Sorgfalt. Planung vorziehen oder strukturelle Schritte auf ${nextYearsText || 'ein Folgejahr'} legen.`,
      }, lang)
    } else {
      summary = pickLang({
        vi: `Vì nhà hiện trạng hướng ${dirName} chưa hợp bản mệnh, đợt sửa nhà / cải tạo này là cơ hội vàng để hóa giải triệt để: làm lại sảnh đệm đổi hướng nạp khí về ${altDirsText}, chỉnh lại trục bếp – WC và mở thêm giếng trời lấy sinh khí${!rawYearGood && nextYearsText ? ` (nếu đập phá lớn, ưu tiên mượn tuổi hoặc chọn năm ${nextYearsText})` : ''}.`,
        en: `Since existing ${dirName} faces a challenging sector, this renovation is the ideal moment to cure it structurally: rework the entry foyer toward ${altDirsText}, realign kitchen/WC cores, and bring in daylight wells.`,
        zh: `既有${dirName}朝向不理想，正好借本次改造彻底化解：重构玄关导气至${altDirsText}、调整厨卫轴线并引入自然采光。`,
        ko: `기존 ${dirName} 방향의 한계를 이번 리모델링으로 근본 개선할 좋은 기회입니다. 현관 전실로 기류를 ${altDirsText} 방향으로 유도하고 주방·채광을 재설계하세요.`,
        ja: `既存の${dirName}向きの課題を根本から改善できる好機です。玄関前室で気流を${altDirsText}方向へ導き、キッチン・水回りと採光を抜本的に整えましょう。`,
        de: `Nutzen Sie den Umbau gezielt zum Ausgleich der bestehenden ${dirName}-Ausrichtung: Entrée Richtung ${altDirsText} neu führen, Küche/Bad ordnen und Tageslicht stärken.`,
      }, lang)
    }
  } else if (dirGood && rawYearGood) {
    summary = pickLang({
      vi: `Phương án này hội tụ đủ thiên thời & địa lợi: hướng ${dirName} đón sinh khí tốt và năm ${safeBuildYear} thuận tuổi — bạn hoàn toàn NÊN CHỌN để tiến hành thiết kế và an cư lâu dài.`,
      en: `Strong alignment across both orientation and timing: ${dirName} welcomes favorable energy and ${safeBuildYear} is auspicious — an excellent choice to move forward confidently.`,
      zh: `朝向与年份双优：${dirName}纳气上佳且${safeBuildYear}年契合年龄 — 非常值得定案并推进设计与入住。`,
      ko: `방향과 시기 모두 훌륭합니다. ${dirName} 향의 기류가 좋고 ${safeBuildYear}년도 길년이므로 자신 있게 선택하셔도 좋습니다.`,
      ja: `方位と時期の両面で好条件です。${dirName}向きが良好で${safeBuildYear}年も好適なため、安心して進められる選択です。`,
      de: `Ausrichtung und Timing greifen ideal ineinander: ${dirName} ist günstig und ${safeBuildYear} passt hervorragend — eine klare Empfehlung.`,
    }, lang)
  } else if (dirGood && !rawYearGood) {
    summary = pickLang({
      vi: `Hướng ${dirName} rất đẹp nên VẪN NÊN CHỌN mua hoặc giữ vị trí này. Riêng năm ${safeBuildYear} tuổi làm nhà/nhập trạch cần cân nhắc — nên lên bản vẽ thiết kế trước rồi khởi công vào năm đẹp gần nhất${nextYearsText ? ` (${nextYearsText})` : ''} hoặc mượn tuổi.`,
      en: `${dirName} is an auspicious orientation worth securing. Only ${safeBuildYear} timing needs care — consider finalizing architectural drawings now and scheduling groundbreaking/move-in for ${nextYearsText || 'the next auspicious year'}.`,
      zh: `${dirName}朝向非常理想，值得优先锁定；仅${safeBuildYear}年动土/入宅需留意，建议先完成设计方案并择吉年${nextYearsText ? `（${nextYearsText}）` : ''}实施。`,
      ko: `${dirName} 방향 자체가 매우 좋아 입지·매물은 선택하시는 것을 권장합니다. 다만 ${safeBuildYear}년 시기는 신중함이 필요해 설계를 먼저 준비하고 길년${nextYearsText ? `(${nextYearsText})` : ''}에 착공·입주하세요.`,
      ja: `${dirName}向きは大変良好なので物件・立地は前向きに検討できます。${safeBuildYear}年は時期に注意が必要なため、設計を先行し吉年${nextYearsText ? `（${nextYearsText}）` : ''}に合わせる進め方が安心です。`,
      de: `Die Ausrichtung ${dirName} ist hervorragend und lohnt sich. Lediglich das Jahr ${safeBuildYear} erfordert Feingefühl — Planung jetzt starten und Baustart idealerweise auf ${nextYearsText || 'ein Folgejahr'} legen.`,
    }, lang)
  } else if (dirMixed) {
    summary = pickLang({
      vi: `CÓ THỂ CHỌN phương án hướng ${dirName} nếu vị trí thuận tiện: hướng này hợp 1 trong 2 người, hoàn toàn ở êm ấm khi KTS cân bằng lại phòng ngủ chính, bếp và vật liệu trung hòa cho người còn lại.`,
      en: `A practical choice when the location is compelling: ${dirName} favors one partner, and our architects easily harmonize the home through master suite orientation, kitchen flow, and mediating finishes.`,
      zh: `若地段优质完全可选：${dirName}旺及其中一方，通过主卧、厨房与色彩材质平衡布局即可兼顾双方和睦。`,
      ko: `입지가 좋다면 충분히 선택 가능합니다. ${dirName} 향은 두 분 중 한 분에게 길하며, 침실·주방 배치와 중화 컬러로 두 분 모두 편안하게 조율할 수 있습니다.`,
      ja: `立地が魅力的であれば十分検討可能です。${dirName}はお一方に好適なため、寝室・キッチンと内装配色でバランスよく整えられます。`,
      de: `Bei guter Lage eine stimmige Wahl: ${dirName} stärkt einen Partner, während Schlafzimmer, Küche und Materialien gezielt ausgleichen.`,
    }, lang)
  } else {
    summary = pickLang({
      vi: `Hướng ${dirName} rơi vào cung cần hóa giải: nếu CHƯA chốt mua, nên ưu tiên tìm thêm lựa chọn hướng ${altDirsText}. Nếu vị trí quá đắc địa hoặc đã sở hữu, VẪN Ở ỔN ĐỊNH khi xử lý sảnh đệm, vách lam đổi dòng khí và xoay bếp – đầu giường chuẩn Bát Trạch.`,
      en: `${dirName} falls into a challenging sector: if still shopping, prioritize ${altDirsText}. If you already own the property or love the location, it remains completely livable with an entry foyer baffle, rotated stove, and auspicious bedhead alignment.`,
      zh: `${dirName}落入需化解方位：若尚未定房，建议优先考察${altDirsText}；若已购置或地段极佳，可通过玄关隔断引气与厨卧布局稳妥化解。`,
      ko: `${dirName} 방향은 보완이 필요합니다. 아직 계약 전이라면 ${altDirsText} 방향을 우선 검토하시고, 이미 보유 중이거나 입지가 뛰어나다면 현관 중문·루버와 주방·침실 배치로 충분히 개선할 수 있습니다.`,
      ja: `${dirName}は配慮が必要な方位です。物件選定中なら${altDirsText}向きを優先し、既存物件の場合は玄関前室やルーバー・水回り調整で穏やかに整えられます。`,
      de: `${dirName} erfordert Ausgleich: Bei noch offener Suche bevorzugt ${altDirsText} prüfen; bei bestehendem Objekt lässt sich die Wirkung über Entrée-Teiler, Küche und Schlafzimmer gut harmonisieren.`,
    }, lang)
  }

  const checks = [
    {
      label: propertyType === 'apartment'
        ? pickLang({ vi: 'Hướng Ban công', en: 'Balcony', zh: '阳台朝向', ko: '발코니 향', ja: 'バルコニー', de: 'Balkon' }, lang)
        : pickLang({ vi: 'Hướng nhà', en: 'Orientation', zh: '大门朝向', ko: '주택 방향', ja: '玄関方位', de: 'Ausrichtung' }, lang),
      value: dirGood
        ? `${dirName} (${dirEval.p1Star?.starShort || ''})`
        : dirMixed
          ? pickLang({ vi: `${dirName} · Cân bằng`, en: `${dirName} · Balance`, zh: `${dirName} · 平衡`, ko: `${dirName} · 균형`, ja: `${dirName} · 調整`, de: `${dirName} · Ausgleich` }, lang)
          : pickLang({ vi: `${dirName} · Cần hóa giải`, en: `${dirName} · Remedy`, zh: `${dirName} · 需化解`, ko: `${dirName} · 보완`, ja: `${dirName} · 対策`, de: `${dirName} · Ausgleich` }, lang),
      tone: dirGood ? 'ok' : dirMixed ? 'warn' : 'bad',
    },
    coupleAnalysis
      ? {
          label: pickLang({ vi: 'Cặp đôi', en: 'Couple', zh: '伴侣合度', ko: '부부 조화', ja: '相性度', de: 'Paar-Harmonie' }, lang),
          value: `${coupleAnalysis.totalScore}%`,
          tone: coupleAnalysis.totalScore >= 80 ? 'ok' : 'warn',
        }
      : propertyType === 'apartment' && floorEval?.hasFloor
        ? {
            label: pickLang({ vi: 'Số tầng', en: 'Floor', zh: '楼层五行', ko: '층수', ja: '階数', de: 'Etage' }, lang),
            value: floorEval.good
              ? pickLang({ vi: `Tầng ${floorEval.floorNum} · Hợp`, en: `Fl. ${floorEval.floorNum} · Good`, zh: `${floorEval.floorNum}层 · 契合`, ko: `${floorEval.floorNum}층 · 길`, ja: `${floorEval.floorNum}階 · 好適`, de: `Et. ${floorEval.floorNum} · Gut` }, lang)
              : pickLang({ vi: `Tầng ${floorEval.floorNum} · Trung hòa`, en: `Fl. ${floorEval.floorNum} · Tune`, zh: `${floorEval.floorNum}层 · 调和`, ko: `${floorEval.floorNum}층 · 보완`, ja: `${floorEval.floorNum}階 · 調整`, de: `Et. ${floorEval.floorNum} · Ausgl.` }, lang),
            tone: floorEval.good ? 'ok' : 'warn',
          }
        : {
            label: pickLang({ vi: 'Bản mệnh', en: 'Element', zh: '五行命格', ko: '본명 오행', ja: '本命五行', de: 'Element' }, lang),
            value: `${primaryPerson.trigram} · ${primaryPerson.elementLabel}`,
            tone: 'ok',
          },
    {
      label: monthEval
        ? pickLang({
            vi: `T${String(monthEval.month).padStart(2, '0')}/${safeBuildYear}`,
            en: `${String(monthEval.month).padStart(2, '0')}/${safeBuildYear}`,
            zh: `${safeBuildYear}年${monthEval.month}月`,
            ko: `${safeBuildYear}.${String(monthEval.month).padStart(2, '0')}`,
            ja: `${safeBuildYear}年${monthEval.month}月`,
            de: `${String(monthEval.month).padStart(2, '0')}/${safeBuildYear}`,
          }, lang)
        : pickLang({ vi: `Năm ${safeBuildYear}`, en: `Year ${safeBuildYear}`, zh: `${safeBuildYear}年`, ko: `${safeBuildYear}년`, ja: `${safeBuildYear}年`, de: `Jahr ${safeBuildYear}` }, lang),
      value: isInterior
        ? monthEval
          ? monthEval.good
            ? pickLang({ vi: 'Tháng đẹp · Làm ngay', en: 'Great Month', zh: '吉月可推进', ko: '좋은 달 · 진행 추천', ja: '好適月・実施可', de: 'Guter Monat' }, lang)
            : pickLang({ vi: 'Nên đổi tháng hợp', en: 'Shift Month', zh: '建议微调月份', ko: '인접 길월 권장', ja: '前後月を推奨', de: 'Monat prüfen' }, lang)
          : pickLang({ vi: 'Làm nội thất ngay', en: 'Ready Anytime', zh: '随时可定制', ko: '바로 진행 가능', ja: 'いつでも実施可', de: 'Flexibel möglich' }, lang)
        : rawYearGood
          ? monthEval && !monthEval.good
            ? pickLang({ vi: 'Năm đẹp · Đổi tháng', en: 'Good Yr · Shift Mo', zh: '年吉 · 微调月份', ko: '길년 · 월 조정', ja: '吉年・月調整', de: 'Gutes Jahr · Monat' }, lang)
            : pickLang({ vi: 'Thuận tuổi', en: 'Favorable', zh: '吉年适宜', ko: '길년 적합', ja: '好適な年', de: 'Günstig' }, lang)
          : pickLang({ vi: 'Cần cân nhắc', en: 'Caution', zh: '需留意', ko: '신중 검토', ja: '要確認', de: 'Vorsicht' }, lang),
      tone: monthEval ? (yearGood && monthEval.good ? 'ok' : 'warn') : yearGood ? 'ok' : 'warn',
    },
  ]

  return {
    score,
    tier,
    decisionBadge,
    summary,
    checks,
  }
}
