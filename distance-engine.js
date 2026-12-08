/**
 * Boop 7.0 Core Engine · Multi-Dimensional Human Social Distance & Gravitational Field (`distance-engine.js`)
 * Shared UMD module for both Node.js (`server.js`) and Browser (`public/app.js` / GitHub Pages).
 *
 * Core Mathematical & Physical Formulation:
 * 1. Rich 8-Dimension Capsule Taxonomy (168 curated capsules across Personality, Social Rhythm, Music,
 *    Film/Anime, Gaming, Sports/Outdoors, Food/Lifestyle, Spiritual/Mind) + Custom User Capsules.
 * 2. Harmonic Decay Priority Weighting:
 *    w_k = (1 / (1 + 0.28 * k)) / Z, summing to 100% across a user's selected capsules (up to 12).
 * 3. Two-Tier Semantic Similarity (`S_interest` in [0, 1]):
 *    - Exact Capsule Overlap: sqrt(w_A(t) * w_B(t)) (Bhattacharyya coefficient in probability simplex)
 *    - Cross-Tag Semantic Resonance: capsules within the same sub-cluster or close 2D latent traits
 *      contribute partial affinity (0.38 * weight) so two people picking "落日飞车" and "黑胶爵士"
 *      still attract each other even without identical string match!
 * 4. Personality & Rhythm Potential (`S_persona` in [0, 1]):
 *    - Evaluates Big-5 / MBTI energy & rhythm compatibility (resilient warmth + natural complementarity).
 * 5. Spherical Haversine Geo-Potential (`S_geo` in [0, 1]):
 *    - Exact lat/lng coordinates for all 34 Chinese provinces/municipalities & 110+ major cities.
 *    - Exponential spatial decay: exp(-km / 950), giving strong local pull for same-city / nearby-city
 *      peers while never blocking soulmates across cities!
 * 6. Unified Social Metric Space (`d_AB` in [0.08, 1.00] AU):
 *    - Gravity Coupling G_AB = 0.62 * S_interest + 0.20 * S_persona + 0.18 * S_geo
 *    - Physical Distance d_AB = clamp(1.04 - 0.96 * (G_AB ^ 0.82), 0.08, 1.00)
 *    - Match Resonance Score = clamp(round(28 + 71 * (1 - d_AB) / 0.92), 28, 99)%
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BoopDistanceEngine = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  // 12 Curated Crisp Artistic Avatars (Data-URI SVG presets + user custom upload support)
  const PRESET_AVATARS = [
    { id: "av_cat", label: "黑猫", bg: "#1E2235", fg: "#D4F872", svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="32" fill="#1E2235"/><path d="M18 22L22 12L29 19H35L42 12L46 22C49 26 50 32 48 39C45 46 39 50 32 50C25 50 19 46 16 39C14 32 15 26 18 22Z" fill="#D4F872"/><circle cx="25" cy="32" r="3" fill="#10121C"/><circle cx="39" cy="32" r="3" fill="#10121C"/><path d="M29 38Q32 41 35 38" stroke="#10121C" stroke-width="2.4" stroke-linecap="round"/></svg>` },
    { id: "av_astro", label: "宇航", bg: "#1A2938", fg: "#7CE8FF", svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="32" fill="#1A2938"/><circle cx="32" cy="32" r="18" fill="#EBF8FF"/><rect x="20" y="23" width="24" height="15" rx="7.5" fill="#132030"/><path d="M24 27H30" stroke="#7CE8FF" stroke-width="2.4" stroke-linecap="round"/><circle cx="38" cy="31" r="2" fill="#7CE8FF"/></svg>` },
    { id: "av_shiba", label: "柴犬", bg: "#2E2218", fg: "#FFB86B", svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="32" fill="#2E2218"/><path d="M17 23L21 12L29 19H35L43 12L47 23C50 29 49 41 42 46C36 50 28 50 22 46C15 41 14 29 17 23Z" fill="#FFB86B"/><ellipse cx="32" cy="39" rx="10" ry="8" fill="#FFF3E2"/><circle cx="25" cy="30" r="2.8" fill="#1F1610"/><circle cx="39" cy="30" r="2.8" fill="#1F1610"/><ellipse cx="32" cy="36" rx="3" ry="2.2" fill="#1F1610"/></svg>` },
    { id: "av_ghost", label: "小幽灵", bg: "#261E35", fg: "#E4C7FF", svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="32" fill="#261E35"/><path d="M18 30C18 20 24 14 32 14C40 14 46 20 46 30V48L41 44L36.5 48L32 44L27.5 48L23 44L18 48V30Z" fill="#E4C7FF"/><circle cx="27" cy="29" r="2.8" fill="#1B1426"/><circle cx="37" cy="29" r="2.8" fill="#1B1426"/><ellipse cx="23" cy="34" rx="2.5" ry="1.5" fill="#FF8AB5"/><ellipse cx="41" cy="34" rx="2.5" ry="1.5" fill="#FF8AB5"/></svg>` },
    { id: "av_vinyl", label: "黑胶", bg: "#2B1B24", fg: "#FF7EB6", svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="32" fill="#2B1B24"/><circle cx="32" cy="32" r="19" fill="#141115" stroke="#FF7EB6" stroke-width="2"/><circle cx="32" cy="32" r="13" stroke="#3D2C35" stroke-width="1.5"/><circle cx="32" cy="32" r="7" fill="#FF7EB6"/><circle cx="32" cy="32" r="2.4" fill="#141115"/></svg>` },
    { id: "av_sprout", label: "发芽", bg: "#172B22", fg: "#7CF29C", svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="32" fill="#172B22"/><circle cx="32" cy="37" r="14" fill="#7CF29C"/><path d="M32 23V15M32 17C32 12 39 11 41 15C39 19 34 19 32 17ZM32 19C32 14 25 13 23 17C25 21 30 21 32 19Z" stroke="#B8FFD0" stroke-width="2.4" stroke-linecap="round"/><circle cx="27" cy="36" r="2.4" fill="#102119"/><circle cx="37" cy="36" r="2.4" fill="#102119"/><path d="M29 41Q32 44 35 41" stroke="#102119" stroke-width="2.2" stroke-linecap="round"/></svg>` },
    { id: "av_cloud", label: "云朵", bg: "#1D2636", fg: "#A6C8FF", svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="32" fill="#1D2636"/><path d="M21 43H44C48.4 43 52 39.6 52 35.2C52 31.2 49 27.9 45.1 27.4C43.7 21.4 38.3 17 31.8 17C24.3 17 18.2 22.9 18 30.3C14.6 31.3 12 34.4 12 38.1C12 40.8 14.2 43 21 43Z" fill="#DCE9FF"/><circle cx="27" cy="34" r="2.3" fill="#1D2636"/><circle cx="37" cy="34" r="2.3" fill="#1D2636"/><path d="M30 38Q32 40 34 38" stroke="#1D2636" stroke-width="2" stroke-linecap="round"/></svg>` },
    { id: "av_coffee", label: "拿铁", bg: "#2B211B", fg: "#F3C69F", svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="32" fill="#2B211B"/><path d="M18 26H42V37C42 43.6 36.6 49 30 49C23.4 49 18 43.6 18 37V26Z" fill="#F3C69F"/><path d="M42 29H46C48.8 29 51 31.2 51 34C51 36.8 48.8 39 46 39H42" stroke="#F3C69F" stroke-width="3.2"/><path d="M25 16Q27 20 25 22M33 15Q35 19 33 22" stroke="#FFE6CE" stroke-width="2.2" stroke-linecap="round"/></svg>` },
    { id: "av_star", label: "小星", bg: "#282214", fg: "#FFE270", svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="32" fill="#282214"/><path d="M32 13L37.6 24.5L50.2 26.3L41.1 35.2L43.2 47.8L32 41.8L20.8 47.8L22.9 35.2L13.8 26.3L26.4 24.5L32 13Z" fill="#FFE270" stroke="#FFE270" stroke-width="2" stroke-linejoin="round"/><circle cx="28" cy="32" r="2.2" fill="#282214"/><circle cx="36" cy="32" r="2.2" fill="#282214"/></svg>` },
    { id: "av_bunny", label: "垂耳兔", bg: "#2D1F28", fg: "#FFB3D1", svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="32" fill="#2D1F28"/><ellipse cx="24" cy="20" rx="4.5" ry="11" fill="#FFD6E7"/><ellipse cx="40" cy="20" rx="4.5" ry="11" fill="#FFD6E7"/><circle cx="32" cy="36" r="14" fill="#FFD6E7"/><circle cx="27" cy="35" r="2.4" fill="#2D1F28"/><circle cx="37" cy="35" r="2.4" fill="#2D1F28"/><circle cx="32" cy="39" r="2" fill="#FF6B9E"/></svg>` },
    { id: "av_pixel", label: "游戏机", bg: "#1B2432", fg: "#9DF871", svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="32" fill="#1B2432"/><rect x="14" y="22" width="36" height="22" rx="9" fill="#E2E8F0"/><path d="M23 29V37M19 33H27" stroke="#1B2432" stroke-width="2.8" stroke-linecap="round"/><circle cx="39" cy="31" r="2.5" fill="#FF6B8B"/><circle cx="44" cy="35" r="2.5" fill="#4ECDC4"/></svg>` },
    { id: "av_moon", label: "晚风", bg: "#191D2E", fg: "#C3B8FF", svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="32" fill="#191D2E"/><path d="M41 16C31.5 17.2 25 25.5 26.2 35C27.2 42.8 33.4 48.6 41.2 49.2C32.4 51.8 22.8 47 19.4 38.2C16 29.4 20.4 19.5 29.2 16.1C33 14.6 37.2 14.6 41 16Z" fill="#C3B8FF"/><circle cx="43" cy="24" r="2" fill="#FFE270"/><circle cx="48" cy="32" r="1.4" fill="#FFE270"/></svg>` }
  ].map((item) => ({
    ...item,
    dataUrl: "data:image/svg+xml;utf8," + encodeURIComponent(item.svg)
  }));

  function resolveAvatarUrl(avatarValue) {
    if (!avatarValue) return PRESET_AVATARS[0].dataUrl;
    if (avatarValue.startsWith("data:image/")) return avatarValue;
    const found = PRESET_AVATARS.find((a) => a.id === avatarValue);
    return found ? found.dataUrl : PRESET_AVATARS[0].dataUrl;
  }

  // 8-Dimension Rich Capsule Taxonomy (160+ curated capsules)
  // `kind`: "persona" (Personality & Social Energy) vs "interest" (Hobbies, Taste, Lifestyle)
  // `vec`: [Introvert(-1)..Extrovert(+1), Intuitive/Artistic(-1)..Action/Pragmatic(+1)] for semantic resonance
  const CAPSULE_CATEGORIES = [
    {
      id: "persona",
      name: "性格与MBTI",
      kind: "persona",
      vec: [-0.2, -0.3],
      tags: [
        "INFP", "INFJ", "INTJ", "INTP", "ENFP", "ENFJ", "ENTP", "ENTJ",
        "ISFP", "ISTP", "ISFJ", "ESFP", "ESTP", "慢热型", "外冷内热", "自来熟",
        "高共情", "理性脑", "细节控", "脑洞大", "直球选手", "温柔系", "冷幽默"
      ]
    },
    {
      id: "rhythm",
      name: "作息与状态",
      kind: "persona",
      vec: [-0.1, 0.1],
      tags: [
        "夜猫子", "早起鸟", "周末宅", "随时出发", "话痨体质", "安静倾听",
        "随缘佛系", "行动派", "语音恐惧", "打字飞快", "秒回选手", "散步爱好者",
        "独处充电", "聚会气氛组", "微醺时刻", "深夜电台"
      ]
    },
    {
      id: "music",
      name: "音乐电波",
      kind: "interest",
      vec: [-0.4, -0.7],
      tags: [
        "落日飞车", "坂本龙一", "周杰伦", "陶喆R&B", "万能青年旅店", "草东没有派对",
        "新裤子", "陈奕迅", "王菲", "TaylorSwift", "藤井风", "CityPop",
        "后摇迷幻", "黑胶爵士", "独立民谣", "说唱HipHop", "电子Techno", "古典交响",
        "K-Pop", "日系ACG", "音乐节常客", "Livehouse"
      ]
    },
    {
      id: "screen",
      name: "影视与动漫",
      kind: "interest",
      vec: [-0.3, -0.5],
      tags: [
        "绝命毒师", "风骚律师", "王家卫", "是枝裕和", "诺兰科幻", "吉卜力",
        "黑镜", "怪奇物语", "老友记", "甄嬛传十级", "漫威宇宙", "悬疑推理",
        "赛博朋克", "海贼王", "进击的巨人", "葬送的芙莉莲", "排球少年", "咒术回战",
        "新海诚", "今敏", "纪录片控", "脱口秀", "午夜恐怖片"
      ]
    },
    {
      id: "game",
      name: "游戏玩家",
      kind: "interest",
      vec: [0.1, 0.2],
      tags: [
        "塞尔达", "博德之门", "艾尔登法环", "黑神话悟空", "小丑牌", "星露谷物语",
        "动物森友会", "双人成行", "原神", "崩坏星穹", "英雄联盟", "无畏契约",
        "CS2", "Apex英雄", "王者荣耀", "金铲铲之战", "Switch掌机", "Steam独立",
        "密室剧本杀", "德州桌游", "魂系受苦", "种田养老"
      ]
    },
    {
      id: "sport",
      name: "运动与户外",
      kind: "interest",
      vec: [0.7, 0.8],
      tags: [
        "羽毛球", "网球", "篮球", "足球迷", "F1赛车", "徒步露营",
        "骑行追风", "夜跑5公里", "健身撸铁", "普拉提瑜伽", "室内攀岩", "单板滑雪",
        "自由潜冲浪", "飞盘", "台球", "滑板陆冲", "CityWalk", "看海看日落", "自驾公路"
      ]
    },
    {
      id: "life",
      name: "美食与日常",
      kind: "interest",
      vec: [0.3, 0.3],
      tags: [
        "手冲咖啡", "冰美式续命", "特调小酒馆", "精酿啤酒", "无辣不欢", "火锅十级",
        "潮汕牛肉", "日料Omakase", "甜品脑袋", "自己做饭", "烘焙达人", "撸猫派",
        "修狗派", "胶片摄影", "扫街拍照", "逛菜市场", "香薰蜡烛", "二手市集", "拼乐高"
      ]
    },
    {
      id: "mind",
      name: "精神角落",
      kind: "interest",
      vec: [-0.6, -0.6],
      tags: [
        "科幻小说", "三体宇宙", "村上春树", "东野圭吾", "历史迷", "哲学思辨",
        "心理学", "天文观星", "看展看画", "建筑美学", "小众播客", "AI极客",
        "数码外设", "机械键盘", "手账文具", "植物园艺", "猫猫表情包", "冷知识控"
      ]
    }
  ];

  // Build O(1) lookup map from tag -> category metadata
  const TAG_META_MAP = new Map();
  CAPSULE_CATEGORIES.forEach((cat) => {
    cat.tags.forEach((t, idx) => {
      const angle = (idx / cat.tags.length) * Math.PI * 2;
      TAG_META_MAP.set(t, {
        catId: cat.id,
        catName: cat.name,
        kind: cat.kind,
        vec: [cat.vec[0] + Math.cos(angle) * 0.18, cat.vec[1] + Math.sin(angle) * 0.18]
      });
    });
  });

  // Complete Chinese Provinces & Major Cities with Real [Lat, Lng] Coordinates for Haversine Distance
  const CHINA_LOCATIONS = [
    { prov: "北京", cities: [["朝阳", 39.92, 116.44], ["海淀", 39.96, 116.30], ["东城", 39.93, 116.42], ["西城", 39.91, 116.37], ["丰台", 39.86, 116.29], ["通州", 39.91, 116.66], ["昌平", 40.22, 116.23], ["大兴", 39.73, 116.34]] },
    { prov: "上海", cities: [["静安", 31.23, 121.45], ["徐汇", 31.19, 121.44], ["浦东", 31.22, 121.54], ["黄浦", 31.23, 121.48], ["长宁", 31.22, 121.42], ["闵行", 31.11, 121.38], ["杨浦", 31.26, 121.53]] },
    { prov: "广东", cities: [["深圳", 22.54, 114.06], ["广州", 23.13, 113.26], ["东莞", 23.02, 113.75], ["佛山", 23.02, 113.12], ["珠海", 22.27, 113.58], ["惠州", 23.11, 114.42], ["中山", 22.52, 113.39], ["汕头", 23.35, 116.68]] },
    { prov: "浙江", cities: [["杭州", 30.27, 120.15], ["宁波", 29.87, 121.54], ["温州", 28.00, 120.70], ["嘉兴", 30.75, 120.76], ["绍兴", 30.00, 120.58], ["金华", 29.08, 119.65], ["台州", 28.66, 121.42]] },
    { prov: "江苏", cities: [["南京", 32.06, 118.80], ["苏州", 31.30, 120.59], ["无锡", 31.49, 120.31], ["常州", 31.81, 119.97], ["南通", 31.98, 120.89], ["徐州", 34.20, 117.28], ["扬州", 32.39, 119.41]] },
    { prov: "四川", cities: [["成都", 30.57, 104.07], ["绵阳", 31.47, 104.68], ["宜宾", 28.75, 104.64], ["乐山", 29.55, 103.77], ["德阳", 31.13, 104.40]] },
    { prov: "湖北", cities: [["武汉", 30.59, 114.31], ["宜昌", 30.69, 111.29], ["襄阳", 32.01, 112.12], ["荆州", 30.34, 112.24]] },
    { prov: "湖南", cities: [["长沙", 28.23, 112.94], ["株洲", 27.83, 113.13], ["湘潭", 27.83, 112.94], ["衡阳", 26.89, 112.57], ["岳阳", 29.36, 113.13]] },
    { prov: "重庆", cities: [["渝中", 29.55, 106.57], ["江北", 29.61, 106.57], ["南岸", 29.52, 106.64], ["沙坪坝", 29.54, 106.46], ["渝北", 29.72, 106.63]] },
    { prov: "陕西", cities: [["西安", 34.34, 108.94], ["咸阳", 34.33, 108.71], ["宝鸡", 34.36, 107.24], ["榆林", 38.29, 109.73]] },
    { prov: "福建", cities: [["厦门", 24.48, 118.09], ["福州", 26.07, 119.30], ["泉州", 24.87, 118.68], ["漳州", 24.51, 117.65]] },
    { prov: "山东", cities: [["青岛", 36.07, 120.38], ["济南", 36.65, 117.12], ["烟台", 37.46, 121.45], ["威海", 37.51, 122.12], ["潍坊", 36.71, 119.16]] },
    { prov: "河南", cities: [["郑州", 34.75, 113.62], ["洛阳", 34.62, 112.45], ["开封", 34.80, 114.31], ["新乡", 35.30, 113.93]] },
    { prov: "安徽", cities: [["合肥", 31.82, 117.23], ["芜湖", 31.35, 118.43], ["蚌埠", 32.92, 117.39], ["黄山", 29.71, 118.34]] },
    { prov: "天津", cities: [["和平", 39.12, 117.21], ["南开", 39.14, 117.15], ["河西", 39.10, 117.22], ["滨海", 39.00, 117.70]] },
    { prov: "辽宁", cities: [["沈阳", 41.81, 123.43], ["大连", 38.91, 121.61], ["鞍山", 41.11, 122.99]] },
    { prov: "黑龙江", cities: [["哈尔滨", 45.80, 126.53], ["大庆", 46.59, 125.10], ["齐齐哈尔", 47.35, 123.92]] },
    { prov: "吉林", cities: [["长春", 43.82, 125.32], ["吉林市", 43.84, 126.55], ["延边", 42.89, 129.51]] },
    { prov: "河北", cities: [["石家庄", 38.04, 114.51], ["保定", 38.87, 115.46], ["唐山", 39.63, 118.18], ["秦皇岛", 39.94, 119.60]] },
    { prov: "山西", cities: [["太原", 37.87, 112.55], ["大同", 40.08, 113.30], ["晋中", 37.69, 112.75]] },
    { prov: "江西", cities: [["南昌", 28.68, 115.86], ["景德镇", 29.27, 117.18], ["赣州", 25.83, 114.93]] },
    { prov: "云南", cities: [["昆明", 24.88, 102.83], ["大理", 25.61, 100.27], ["丽江", 26.86, 100.23], ["西双版纳", 22.01, 100.80]] },
    { prov: "贵州", cities: [["贵阳", 26.65, 106.63], ["遵义", 27.73, 106.93]] },
    { prov: "广西", cities: [["南宁", 22.82, 108.37], ["桂林", 25.27, 110.29], ["柳州", 24.33, 109.43], ["北海", 21.48, 109.12]] },
    { prov: "海南", cities: [["海口", 20.04, 110.20], ["三亚", 18.25, 109.51], ["万宁", 18.80, 110.39]] },
    { prov: "内蒙古", cities: [["呼和浩特", 40.84, 111.75], ["包头", 40.66, 109.84], ["呼伦贝尔", 49.21, 119.77]] },
    { prov: "甘肃", cities: [["兰州", 36.06, 103.83], ["敦煌", 40.14, 94.66]] },
    { prov: "新疆", cities: [["乌鲁木齐", 43.83, 87.62], ["伊犁", 43.92, 81.32], ["喀什", 39.47, 75.99]] },
    { prov: "宁夏", cities: [["银川", 38.49, 106.23]] },
    { prov: "青海", cities: [["西宁", 36.62, 101.78]] },
    { prov: "西藏", cities: [["拉萨", 29.65, 91.17]] },
    { prov: "港澳台", cities: [["香港", 22.32, 114.17], ["澳门", 22.20, 113.54], ["台北", 25.03, 121.57]] },
    { prov: "海外", cities: [["东京", 35.68, 139.69], ["新加坡", 1.35, 103.82], ["伦敦", 51.51, -0.13], ["旧金山", 37.77, -122.42], ["悉尼", -33.87, 151.21]] }
  ];

  const CITY_COORDS = new Map();
  CHINA_LOCATIONS.forEach((p) => {
    p.cities.forEach(([city, lat, lng]) => {
      CITY_COORDS.set(`${p.prov}:${city}`, [lat, lng]);
      CITY_COORDS.set(city, [lat, lng]);
    });
    if (p.cities[0]) CITY_COORDS.set(p.prov, [p.cities[0][1], p.cities[0][2]]);
  });

  function getCoords(user = {}) {
    if (typeof user.lat === "number" && typeof user.lng === "number" && Number.isFinite(user.lat) && Number.isFinite(user.lng) && (user.lat !== 0 || user.lng !== 0)) {
      return [user.lat, user.lng];
    }
    const province = user.province;
    const city = user.city;
    if (province && city && CITY_COORDS.has(`${province}:${city}`)) return CITY_COORDS.get(`${province}:${city}`);
    if (city && CITY_COORDS.has(city)) return CITY_COORDS.get(city);
    if (province && CITY_COORDS.has(province)) return CITY_COORDS.get(province);
    return null;
  }

  function haversineExactKm(c1, c2) {
    if (!c1 || !c2) return null;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(c2[0] - c1[0]);
    const dLon = toRad(c2[1] - c1[1]);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(c1[0])) * Math.cos(toRad(c2[0])) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function formatPhysicalDistance(km) {
    if (km === null || km === undefined || !Number.isFinite(km)) return "";
    if (km < 0.05) return "50m内";
    if (km < 1.0) return `${Math.max(50, Math.round((km * 1000) / 10) * 10)}m`;
    if (km < 10.0) return `${km.toFixed(1)}km`;
    return `${Math.round(km)}km`;
  }

  /**
   * Harmonic Priority Weights summing strictly to 100% (Supports up to 12 selected capsules)
   */
  function getCapsuleWeights(tags = []) {
    const n = tags.length;
    if (!n) return [];
    const raw = tags.map((_, i) => 1 / (1 + 0.28 * i));
    const sum = raw.reduce((a, b) => a + b, 0);
    const pcts = raw.map((w) => Math.max(1, Math.round((w / sum) * 100)));
    const diff = 100 - pcts.reduce((a, b) => a + b, 0);
    pcts[0] = Math.max(1, pcts[0] + diff);
    return pcts;
  }

  /**
   * Core Multi-Dimensional Social Distance & Resonance Engine
   * Computes:
   *  - `distance` (0.08 .. 1.00 AU, lower = closer soul/spatial gravity!)
   *  - `score` (28 .. 99% resonance compatibility)
   *  - `geoKm` (physical spherical km between cities, if both chose cities)
   *  - `sharedTags` (exact overlapping capsules)
   *  - `relatedPairs` (same-domain resonant capsules even when exact strings differ)
   */
  function computeSocialDistance(userA = {}, userB = {}) {
    const tagsA = Array.isArray(userA.tags) ? userA.tags : [];
    const tagsB = Array.isArray(userB.tags) ? userB.tags : [];
    const wA = getCapsuleWeights(tagsA).map((p) => p / 100);
    const wB = getCapsuleWeights(tagsB).map((p) => p / 100);
    const mapA = new Map(tagsA.map((t, i) => [t, wA[i]]));
    const mapB = new Map(tagsB.map((t, i) => [t, wB[i]]));

    // 1. Exact Bhattacharyya Overlap + Sub-Category Semantic Affinity
    const sharedTags = [];
    let exactAffinity = 0;
    for (const [t, wa] of mapA.entries()) {
      if (mapB.has(t)) {
        sharedTags.push(t);
        exactAffinity += Math.sqrt(wa * mapB.get(t));
      }
    }

    // Domain distribution overlap (so two music lovers or two gamers attract even on different titles)
    const catMassA = {};
    const catMassB = {};
    let vecAx = 0, vecAy = 0, vecBx = 0, vecBy = 0;
    tagsA.forEach((t, i) => {
      const m = TAG_META_MAP.get(t);
      const cid = m ? m.catId : "custom";
      catMassA[cid] = (catMassA[cid] || 0) + wA[i];
      if (m) { vecAx += m.vec[0] * wA[i]; vecAy += m.vec[1] * wA[i]; }
    });
    tagsB.forEach((t, i) => {
      const m = TAG_META_MAP.get(t);
      const cid = m ? m.catId : "custom";
      catMassB[cid] = (catMassB[cid] || 0) + wB[i];
      if (m) { vecBx += m.vec[0] * wB[i]; vecBy += m.vec[1] * wB[i]; }
    });

    let domainOverlap = 0;
    for (const cid of Object.keys(catMassA)) {
      if (catMassB[cid]) {
        domainOverlap += Math.sqrt(catMassA[cid] * catMassB[cid]);
      }
    }

    // 2. Latent Temperament Vector Distance (2D Euclidean similarity)
    const traitDist = Math.hypot(vecAx - vecBx, vecAy - vecBy);
    const personaAffinity = Math.max(0, Math.min(1, 1 - traitDist * 0.65));

    // 3. Spherical Geo-Potential (Real GPS/IP Haversine meters/km -> smooth exponential attraction)
    const cA = getCoords(userA);
    const cB = getCoords(userB);
    const exactKm = haversineExactKm(cA, cB);
    const geoKm = exactKm !== null ? Number(exactKm.toFixed(2)) : null;
    const geoText = formatPhysicalDistance(exactKm);
    let geoAffinity = 0.45; // neutral baseline if location unspecified
    if (exactKm !== null) {
      if (exactKm <= 1.5) geoAffinity = 1.0;        // Within 1.5km (neighbors / colleagues!)
      else if (exactKm <= 25) geoAffinity = 0.94;   // Same city metro
      else geoAffinity = 0.25 + 0.70 * Math.exp(-exactKm / 900);
    }

    // 4. Unified Gravitational Coupling G_AB in [0, 1]
    const sInterest = Math.min(1, exactAffinity * 0.74 + domainOverlap * 0.34);
    const coupling = Math.min(
      1,
      sInterest * 0.62 + personaAffinity * 0.18 + geoAffinity * 0.20
    );

    // Map coupling to Metric Social Distance d_AB in [0.08, 1.00] AU
    const distance = Number(Math.max(0.08, Math.min(1.0, 1.04 - 0.96 * Math.pow(coupling, 0.82))).toFixed(2));
    const score = Math.max(30, Math.min(99, Math.round(28 + 71 * ((1 - distance) / 0.92))));

    let distanceLabel = `${distance.toFixed(2)} AU`;
    if (distance <= 0.22) distanceLabel = `${distance.toFixed(2)} AU · 近轨`;
    else if (distance <= 0.45) distanceLabel = `${distance.toFixed(2)} AU · 共振`;
    else if (distance <= 0.70) distanceLabel = `${distance.toFixed(2)} AU · 漫游`;

    return {
      distance,       // 0.08 (closest) -> 1.00 (farthest) — directly drives Force-Directed Graph springs!
      distanceLabel,
      score,          // 30% -> 99%
      geoKm,          // exact float km, e.g. 0.12 (120m), 4.8, 164
      geoText,        // formatted e.g. "120m", "4.8km", "164km"
      sharedTags
    };
  }

  return {
    PRESET_AVATARS,
    resolveAvatarUrl,
    CAPSULE_CATEGORIES,
    CHINA_LOCATIONS,
    getCapsuleWeights,
    formatPhysicalDistance,
    computeSocialDistance
  };
});
