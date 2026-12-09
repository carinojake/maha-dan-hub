import { TEN_ACT_CAMPAIGN, type TenActChapterCanon } from "./tenActCanon";

export type ActThemeKind =
  | "village_bamboo"
  | "alchemy_crypt"
  | "demon_ancestral"
  | "abyss_fortress"
  | "azure_peak"
  | "clockwork_tower"
  | "primal_furnace"
  | "heaven_gate"
  | "imperial_palace"
  | "fate_nexus";

export interface ActSlicePalette {
  zone1Bg: string;
  zone1Path: string;
  zone2Bg: string;
  zone2Path: string;
  zone3Bg: string;
  arenaFill: string;
  arenaStroke: string;
  accent: string;
  hazardColor: string;
  bridgeColor: string;
  particleColor: string;
}

export interface ActSliceConfig extends TenActChapterCanon {
  slug: string;
  theme: ActThemeKind;
  zones: [string, string, string];
  landmarks: [string, string, string];
  minibossName: string;
  minibossSprite: string;
  minibossHp: number;
  bossSprite: string;
  bossHp: number;
  bossDmg: number;
  portalLabel: string;
  clearFlavor: string;
  palette: ActSlicePalette;
}

const THEME_OVERRIDES: Record<
  number,
  Omit<ActSliceConfig, keyof TenActChapterCanon | "slug">
> = {
  1: {
    theme: "village_bamboo",
    zones: [
      "โซน 1: หมู่บ้านชายแดน (Safe Zone)",
      "โซน 2: เส้นทางป่าไผ่ (Traversal)",
      "โซน 3: ลานหินชายป่า (Boss Arena)",
    ],
    landmarks: ["โรงตีเหล็ก", "เรือนชาวบ้าน", "โรงเก็บฟืน"],
    minibossName: "อสูรกลายพันธุ์ชายแดน",
    minibossSprite: "/assets/monsters/mb_ch1.png",
    minibossHp: 180,
    bossSprite: "/assets/monsters/boss_ch1.png",
    bossHp: 280,
    bossDmg: 24,
    portalLabel: "รอยแยกปราณชายป่า → บทที่ 2",
    clearFlavor:
      "เฉินซีฝ่าแนวป่าไผ่และสยบผู้พิทักษ์เตากลืนชีวา เปิดทางลงสู่หอโอสถลับใต้พิภพแล้ว",
    palette: {
      zone1Bg: "#1b1d19",
      zone1Path: "#2c2822",
      zone2Bg: "#101b16",
      zone2Path: "#1c2b22",
      zone3Bg: "#15161b",
      arenaFill: "#22242c",
      arenaStroke: "rgba(212, 175, 55, 0.4)",
      accent: "#34d399",
      hazardColor: "#163b4d",
      bridgeColor: "#4b5563",
      particleColor: "#4ade80",
    },
  },
  2: {
    theme: "alchemy_crypt",
    zones: [
      "โซน 1: โถงลับหอโอสถ (Entry)",
      "โซน 2: ระเบียงหม้อหลอมพิษ (Traversal)",
      "โซน 3: แท่นหลอมโอสถต้องห้าม (Boss Arena)",
    ],
    landmarks: ["ชั้นตำราโอสถ", "ห้องกลั่นหยก", "คลังสมุนไพรมาร"],
    minibossName: "ศิษย์โอสถมาร",
    minibossSprite: "/assets/monsters/mb_ch2.png",
    minibossHp: 210,
    bossSprite: "/assets/monsters/boss_ch2.png",
    bossHp: 320,
    bossDmg: 26,
    portalLabel: "ประตูอาคมใต้หอโอสถ → บทที่ 3",
    clearFlavor:
      "ความลับของเตากลืนชีวาถูกเปิดโปง! ประตูอาคมนำทางสู่รอยแยกแดนมารและโถงบรรพชนตระกูลเย่",
    palette: {
      zone1Bg: "#111b19",
      zone1Path: "#1c2b28",
      zone2Bg: "#0d1f1a",
      zone2Path: "#153229",
      zone3Bg: "#131720",
      arenaFill: "#1a242b",
      arenaStroke: "rgba(52, 211, 153, 0.45)",
      accent: "#10b981",
      hazardColor: "#14532d",
      bridgeColor: "#334155",
      particleColor: "#6ee7b7",
    },
  },
  3: {
    theme: "demon_ancestral",
    zones: [
      "โซน 1: สุสานบรรพชนตระกูลเย่ (Entry)",
      "โซน 2: ทางเดินเพลิงสุริยัน (Traversal)",
      "โซน 3: ลานเพลิงบรรพชน (Boss Arena)",
    ],
    landmarks: ["ป้ายวิญญาณบรรพชน", "ศาลเพลิงมาร", "คลังกระบี่ดำ"],
    minibossName: "องครักษ์เพลิงตระกูลเย่",
    minibossSprite: "/assets/monsters/mb_ch3.png",
    minibossHp: 240,
    bossSprite: "/assets/monsters/boss_ch3.png",
    bossHp: 360,
    bossDmg: 28,
    portalLabel: "รอยแยกแดนมาร → บทที่ 4",
    clearFlavor:
      "หลังปะทะประมุขตระกูลเย่ เย่ซางเย่ เส้นทางสู่รอยแยกด่านอสูรบรรพกาลก็เปิดออกเบื้องหน้า",
    palette: {
      zone1Bg: "#1d1214",
      zone1Path: "#2f1b1e",
      zone2Bg: "#221012",
      zone2Path: "#381a1d",
      zone3Bg: "#180d12",
      arenaFill: "#2a151b",
      arenaStroke: "rgba(239, 68, 68, 0.5)",
      accent: "#f87171",
      hazardColor: "#7f1d1d",
      bridgeColor: "#57534e",
      particleColor: "#fb923c",
    },
  },
  4: {
    theme: "abyss_fortress",
    zones: [
      "โซน 1: ปราการหินอสูร (Entry)",
      "โซน 2: สะพานโซ่โลหิต (Traversal)",
      "โซน 3: ลานทัพอสูรบรรพกาล (Boss Arena)",
    ],
    landmarks: ["หอคอยกระดูก", "ค่ายกักวิญญาณ", "คลังอาวุธอสูร"],
    minibossName: "นายกองอสูรบรรพกาล",
    minibossSprite: "/assets/monsters/mb_ch4.png",
    minibossHp: 260,
    bossSprite: "/assets/monsters/boss_ch4.png",
    bossHp: 400,
    bossDmg: 30,
    portalLabel: "ประตูเมฆาข้ามภพ → บทที่ 5",
    clearFlavor:
      "แม่ทัพอสูรกู่หมิงพ่ายแพ้ ประตูภพชั้นกลางเชื่อมเส้นทางขึ้นสู่ยอดเขาเมฆาครามแห่งแดนเซียน",
    palette: {
      zone1Bg: "#18131a",
      zone1Path: "#271d2a",
      zone2Bg: "#1f1118",
      zone2Path: "#331924",
      zone3Bg: "#140e16",
      arenaFill: "#261829",
      arenaStroke: "rgba(192, 132, 252, 0.45)",
      accent: "#c084fc",
      hazardColor: "#581c87",
      bridgeColor: "#44403c",
      particleColor: "#e879f9",
    },
  },
  5: {
    theme: "azure_peak",
    zones: [
      "โซน 1: บันไดเมฆาคราม (Entry)",
      "โซน 2: ศาลาหิมะหยก (Traversal)",
      "โซน 3: ลานกระบี่เมฆาคราม (Boss Arena)",
    ],
    landmarks: ["ศาลาหิมะหยก", "แท่นจารึกกระบี่", "หอพักศิษย์เซียน"],
    minibossName: "ศิษย์เอกกระบี่ฟ้า",
    minibossSprite: "/assets/monsters/mb_ch5.png",
    minibossHp: 280,
    bossSprite: "/assets/monsters/boss_ch5.png",
    bossHp: 430,
    bossDmg: 32,
    portalLabel: "ค่ายกลประตูมิติ → บทที่ 6",
    clearFlavor:
      "ผ่านบททดสอบของเจ้าสำนักกระบี่ฟ้า ลู่เทียน ปราณกระบี่หักสะบั้นสวรรค์ตื่นขึ้นอีกระดับ",
    palette: {
      zone1Bg: "#101a24",
      zone1Path: "#1b2c3d",
      zone2Bg: "#0e202c",
      zone2Path: "#173447",
      zone3Bg: "#111c29",
      arenaFill: "#1c2d40",
      arenaStroke: "rgba(56, 189, 248, 0.5)",
      accent: "#38bdf8",
      hazardColor: "#0c4a6e",
      bridgeColor: "#64748b",
      particleColor: "#bae6fd",
    },
  },
  6: {
    theme: "clockwork_tower",
    zones: [
      "โซน 1: โถงเฟืองหยก (Entry)",
      "โซน 2: สะพานวงแหวนค่ายกล (Traversal)",
      "โซน 3: แกนหอคอยหมื่นสวรรค์ (Boss Arena)",
    ],
    landmarks: ["ห้องเฟืองทองเหลือง", "หอคัมภีร์กลไก", "เสาสัญญาณหยก"],
    minibossName: "หุ่นกลไกหยกโบราณ",
    minibossSprite: "/assets/monsters/mb_ch6.png",
    minibossHp: 300,
    bossSprite: "/assets/monsters/boss_ch6.png",
    bossHp: 460,
    bossDmg: 34,
    portalLabel: "ประตูหลอมวิญญาณ → บทที่ 7",
    clearFlavor:
      "ถอดรหัสกลไกของปรมาจารย์เสวียนจีสำเร็จ เผยพิกัดแก่นแท้เตาหลอมบรรพกาลใต้พิภพ",
    palette: {
      zone1Bg: "#191812",
      zone1Path: "#2b281c",
      zone2Bg: "#141d1e",
      zone2Path: "#213133",
      zone3Bg: "#16161c",
      arenaFill: "#25242e",
      arenaStroke: "rgba(250, 204, 21, 0.5)",
      accent: "#facc15",
      hazardColor: "#155e75",
      bridgeColor: "#78716c",
      particleColor: "#fde047",
    },
  },
  7: {
    theme: "primal_furnace",
    zones: [
      "โซน 1: อุโมงค์หินหลอม (Entry)",
      "โซน 2: บ่อเพลิงนิพพาน (Traversal)",
      "โซน 3: แกนกลางเตาบรรพกาล (Boss Arena)",
    ],
    landmarks: ["ปล่องอัดปราณ", "แท่นบูชาเพลิง", "คลังเศษแกนเตา"],
    minibossName: "อสูรเพลิงนิพพาน",
    minibossSprite: "/assets/monsters/mb_ch7.png",
    minibossHp: 320,
    bossSprite: "/assets/monsters/boss_ch7.png",
    bossHp: 500,
    bossDmg: 36,
    portalLabel: "ทวารสวรรค์ข้ามภพ → บทที่ 8",
    clearFlavor:
      "แกนหลอมวิญญาณต้นกำเนิดถูกทำลาย คลี่คลายปมของผู้อาวุโสจ้าวเหยียน และเปิดทางสู่ทวารสวรรค์",
    palette: {
      zone1Bg: "#21130e",
      zone1Path: "#361e15",
      zone2Bg: "#29120b",
      zone2Path: "#421e11",
      zone3Bg: "#1c0e0c",
      arenaFill: "#331814",
      arenaStroke: "rgba(251, 146, 60, 0.55)",
      accent: "#fb923c",
      hazardColor: "#9a3412",
      bridgeColor: "#57534e",
      particleColor: "#fdba74",
    },
  },
  8: {
    theme: "heaven_gate",
    zones: [
      "โซน 1: ทวารสวรรค์ (Entry)",
      "โซน 2: สะพานเมฆาทอง (Traversal)",
      "โซน 3: ลานอัสนีพิพากษา (Boss Arena)",
    ],
    landmarks: ["ซุ้มทวารสวรรค์", "เสาอัสนีสุริยัน", "ศาลาผู้พิทักษ์"],
    minibossName: "ขุนพลอัสนีสวรรค์",
    minibossSprite: "/assets/monsters/mb_ch8.png",
    minibossHp: 350,
    bossSprite: "/assets/monsters/boss_ch8.png",
    bossHp: 540,
    bossDmg: 38,
    portalLabel: "ประตูชั้นในตำหนักสวรรค์ → บทที่ 9",
    clearFlavor:
      "ฝ่าด่านหอกอัสนีสุริยันของเทวราชอวี่หานสำเร็จ เส้นทางสู่ตำหนักกลางบัญชาสวรรค์เปิดออกแล้ว",
    palette: {
      zone1Bg: "#181826",
      zone1Path: "#26263b",
      zone2Bg: "#1c1a2e",
      zone2Path: "#2c2847",
      zone3Bg: "#141524",
      arenaFill: "#24253d",
      arenaStroke: "rgba(253, 224, 71, 0.55)",
      accent: "#eab308",
      hazardColor: "#312e81",
      bridgeColor: "#a16207",
      particleColor: "#fef08a",
    },
  },
  9: {
    theme: "imperial_palace",
    zones: [
      "โซน 1: ระเบียงเสามังกรทอง (Entry)",
      "โซน 2: ท้องพระโรงลิขิตฟ้า (Traversal)",
      "โซน 3: แท่นบัญชาสวรรค์ (Boss Arena)",
    ],
    landmarks: ["เสามังกรทอง", "หอจดหมายเหตุสวรรค์", "แท่นสุริยัน"],
    minibossName: "องครักษ์ลิขิตฟ้า",
    minibossSprite: "/assets/monsters/mb_ch9.png",
    minibossHp: 380,
    bossSprite: "/assets/monsters/boss_ch9.png",
    bossHp: 580,
    bossDmg: 40,
    portalLabel: "รอยแยกมหาผนึกสี่ภพ → บทที่ 10",
    clearFlavor:
      "โค่นผู้สำเร็จราชการสวรรค์ จ้าวหยวน และเปิดโปงความจริงของการสร้างวงล้อชะตากรรมทั้งสี่ภพ!",
    palette: {
      zone1Bg: "#211912",
      zone1Path: "#36281c",
      zone2Bg: "#261616",
      zone2Path: "#3d2222",
      zone3Bg: "#1c1414",
      arenaFill: "#33231d",
      arenaStroke: "rgba(212, 175, 55, 0.65)",
      accent: "#D4AF37",
      hazardColor: "#7c2d12",
      bridgeColor: "#b45309",
      particleColor: "#fde68a",
    },
  },
  10: {
    theme: "fate_nexus",
    zones: [
      "โซน 1: รอยแยกจุดบรรจบสี่ภพ (Entry)",
      "โซน 2: ทางเดินวงล้อชะตากรรม (Traversal)",
      "โซน 3: แท่นมหาผนึกกระบี่สะบั้นสวรรค์ (Final Boss)",
    ],
    landmarks: ["เสาภพมนุษย์-เซียน", "เสาภพมาร-เทพ", "แท่นเศษแกนกระบี่"],
    minibossName: "ผู้เฝ้าแกนวงล้อชะตา",
    minibossSprite: "/assets/monsters/mb_ch10.png",
    minibossHp: 420,
    bossSprite: "/assets/monsters/boss_ch10.png",
    bossHp: 680,
    bossDmg: 42,
    portalLabel: "มหาผนึกกระบี่สะบั้นสวรรค์ (บทสรุป)",
    clearFlavor:
      "逆天改命! มหาเทพวงล้อชะตากรรมสวรรค์ถูกพิชิต เฉินซีสถาปนากฎสวรรค์ใหม่เชื่อมทั้งสี่ภพภูมิสำเร็จ!",
    palette: {
      zone1Bg: "#120f1c",
      zone1Path: "#211933",
      zone2Bg: "#170e21",
      zone2Path: "#2b183d",
      zone3Bg: "#0d0914",
      arenaFill: "#1d132b",
      arenaStroke: "rgba(212, 175, 55, 0.8)",
      accent: "#D4AF37",
      hazardColor: "#4c1d95",
      bridgeColor: "#962D2D",
      particleColor: "#f59e0b",
    },
  },
};

export const ACT_SLICE_CONFIGS: ActSliceConfig[] = TEN_ACT_CAMPAIGN.map((canon) => ({
  ...canon,
  slug: `act${canon.act}-slice`,
  ...THEME_OVERRIDES[canon.act],
}));

export function getActSliceConfig(actNumber: number): ActSliceConfig {
  return ACT_SLICE_CONFIGS.find((c) => c.act === actNumber) ?? ACT_SLICE_CONFIGS[0];
}
