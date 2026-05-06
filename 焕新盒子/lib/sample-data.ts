import { formatPaletteColorLabel } from "./palette-color-label"

export interface PaletteColor {
  name: string
  hex: string
  role: "主色" | "辅助色" | "点睛色"
}

/** 生成结果预算拆分（Step 5 契约） */
export interface BudgetLineItem {
  itemName: string
  unitPrice: number
  qty: number
  subtotal: number
}

/** 每条预算明细对应的行动指引（规则生成；将来可换为 LLM，字段保持稳定） */
export interface RefreshGuideStep {
  itemName: string
  qty: number
  /** 加什么 */
  what: string
  /** 为什么（规则/LLM 可填；当前结果页仅展示加什么/怎么放） */
  why: string
  /** 怎么放 */
  where: string
}

export interface RefreshRecipe {
  id: "warm" | "cool" | "neutral"
  title: string
  subtitle: string
  temperature: string
  mood: string
  palette: PaletteColor[]
  instructions: string[]
  psychology: string
  balance: string
  keywords: {
    xiaohongshu: string[]
    taobao: string[]
  }
  /** 展示用摘要，如「≤ 188 元」 */
  budget: string
  /** 按物品拆分；与 budgetTotal 同时存在时以明细为准展示 */
  budgetBreakdown?: BudgetLineItem[]
  budgetTotal?: number
  /** 有值时 UI 按物品展示「加什么 / 为什么 / 怎么放」；缺省时仍用 instructions */
  guideSteps?: RefreshGuideStep[]
}

export const MOOD_TAGS = [
  { id: "breath", label: "呼吸感", hint: "留白、透气、松弛" },
  { id: "minimal", label: "极简", hint: "去繁就简，形随功能" },
  { id: "retro", label: "复古", hint: "做旧、怀旧、岁月感" },
  { id: "lively", label: "活泼", hint: "撞色、跳跃、有趣" },
  { id: "quiet", label: "静谧", hint: "低饱和、安静、内省" },
  /** 扩展氛围（产品侧有意多于 PRD 核心 5 项，便于细分表达；核心五项仍为表内前 5 个） */
  { id: "cozy", label: "温柔", hint: "柔和、安抚、包裹感" },
  { id: "clean", label: "清爽", hint: "干净、利落、少杂物感" },
  { id: "warm", label: "暖调", hint: "偏暖色、亲近感" },
  { id: "cool", label: "冷调", hint: "偏冷色、克制感" },
  { id: "natural", label: "自然", hint: "原木、棉麻、低加工感" },
  { id: "zen", label: "禅意", hint: "留白、克制、安静" },
  { id: "playful", label: "俏皮", hint: "轻松、有趣、小惊喜" },
  { id: "vintage", label: "旧物感", hint: "怀旧、岁月、手工感" },
] as const

export type MoodTagId = (typeof MOOD_TAGS)[number]["id"]

export const DETECTED_COLORS = [
  { name: "奶油墙白", hex: "#EEE4D0", role: "墙面基调" },
  { name: "红棕木纹", hex: "#8B5A3C", role: "书桌面" },
  { name: "雾橄榄绿", hex: "#6A7A58", role: "绿植区域" },
]

export const SAMPLE_INTENT = "想让书桌看起来更利索一点，有点治愈感，下班回来坐下就想喝杯茶。"

export const RECIPES: RefreshRecipe[] = [
  {
    id: "warm",
    title: "拿铁时光",
    subtitle: "Latte Hour",
    temperature: "暖色调",
    mood: "治愈 · 包裹感",
    palette: [
      { name: formatPaletteColorLabel("#E8D4B0"), hex: "#E8D4B0", role: "主色" },
      { name: formatPaletteColorLabel("#C46B4B"), hex: "#C46B4B", role: "辅助色" },
      { name: formatPaletteColorLabel("#B08D3E"), hex: "#B08D3E", role: "点睛色" },
    ],
    instructions: [
      "换一张燕麦色棉麻桌布，盖住约 1/2 桌面，让木纹变得不那么「跳」",
      "点 1 个陶土色小陶罐做笔筒，搭配 1 支黄铜色烛台做点睛",
    ],
    psychology:
      "燕麦奶油能中和红棕木色的艳度，让「下班的紧绷」先松一口气；陶土橘是低饱和的暖色，像是夕阳把一杯热拿铁推到你面前。",
    balance:
      "红棕木纹已经提供了「深」的锚点，所以主色必须亮一度、柔一度；黄铜点睛与木色同色系但更高明度，让画面有层次不单调。",
    keywords: {
      xiaohongshu: [
        "书桌焕新 奶油治愈风",
        "小户型租房 拿铁色书桌",
        "燕麦色桌布 搭配灵感",
      ],
      taobao: [
        "燕麦色 棉麻桌布 60x120",
        "陶土色 陶罐笔筒 磨砂",
        "黄铜色 蜡烛台 小号",
      ],
    },
    budget: "≤ 180 元",
  },
  {
    id: "cool",
    title: "鼠尾草晨雾",
    subtitle: "Sage Mist",
    temperature: "冷色调",
    mood: "静谧 · 呼吸感",
    palette: [
      { name: formatPaletteColorLabel("#9CAF96"), hex: "#9CAF96", role: "主色" },
      { name: formatPaletteColorLabel("#D6DEE0"), hex: "#D6DEE0", role: "辅助色" },
      { name: formatPaletteColorLabel("#6A8E94"), hex: "#6A8E94", role: "点睛色" },
    ],
    instructions: [
      "换一块鼠尾草绿的亚麻桌旗（窄款约 30cm 宽），压在桌面偏侧",
      "换 1 个磨砂玻璃 / 釉面青瓷的杯子替代现在的马克杯",
    ],
    psychology:
      "鼠尾草绿是「降低心率」的颜色，与你照片里的橄榄绿植呼应，延展出一片安静的呼吸区；雾月白作为留白，让视线有「歇脚」的地方。",
    balance:
      "红棕木纹是暖的，所以用冷的鼠尾草做对抗，但中间放月白做缓冲带；青瓷点睛与绿植构成「深-浅-深」节奏，整个桌面不会被冷色压下去。",
    keywords: {
      xiaohongshu: [
        "鼠尾草绿 桌面改造",
        "书桌呼吸感 静谧风",
        "亚麻桌旗 极简布置",
      ],
      taobao: [
        "鼠尾草绿 亚麻桌旗 30x140",
        "磨砂玻璃杯 带把手",
        "釉面青瓷 小花器",
      ],
    },
    budget: "≤ 155 元",
  },
  {
    id: "neutral",
    title: "奶盐燕麦",
    subtitle: "Oat & Salt",
    temperature: "中性色",
    mood: "极简 · 利索",
    palette: [
      { name: formatPaletteColorLabel("#EFE9DC"), hex: "#EFE9DC", role: "主色" },
      { name: formatPaletteColorLabel("#A8A39A"), hex: "#A8A39A", role: "辅助色" },
      { name: formatPaletteColorLabel("#D9B4A2"), hex: "#D9B4A2", role: "点睛色" },
    ],
    instructions: [
      "换一个米白针织收纳筐，把散乱的线和本子藏进去（约 20cm 立方）",
      "贴 1 张裸粉色小幅无框画或卡纸（A4 以内），挂在视线正前方",
    ],
    psychology:
      "中性色不制造情绪，只「清理情绪」。米白和雾灰是「利索」最直接的视觉语言，裸粉是一点点人味儿，避免桌面像样板间一样冷。",
    balance:
      "奶油墙白 + 奶盐米白做同色系叠加，让整面墙延伸到桌面；雾灰原石压住红棕木色的活泼；裸粉与绿植互为补色，产生一个小小的「呼吸点」。",
    keywords: {
      xiaohongshu: [
        "书桌极简改造 米白风",
        "小收纳筐 桌面整理",
        "裸粉 无框画 治愈",
      ],
      taobao: [
        "米白 针织 收纳筐 20cm",
        "裸粉 无框装饰画 A4",
        "雾灰 陶瓷 托盘 长方形",
      ],
    },
    budget: "≤ 135 元",
  },
]
