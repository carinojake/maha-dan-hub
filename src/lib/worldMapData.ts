export type RealmId = 'mortal' | 'immortal' | 'demon' | 'divine';

export interface RealmTerritory {
  id: RealmId;
  nameTh: string;
  nameEn: string;
  hanzi: string;
  zoneLabel: string;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  svgPath: string;
  labelPos: { x: number; y: number };
  subRegions: string[];
}

export interface StageSubMarker {
  id: string;
  label: string;
  xPercent: number;
  yPercent: number;
  role: string;
  description: string;
}

export interface MapPinData {
  id: string;
  number: string;
  title: string;
  realmId: RealmId;
  realmTag: string;
  threatLevel: string;
  shortLore: string;
  fullDescription: string;
  xPercent: number;
  yPercent: number;
  stageImage: string;
  enemies: string[];
  resources: string[];
  anomalyNote?: string;
  subMarkers?: StageSubMarker[];
  launchPath: string;
  launchLabel: string;
}

export const REALM_TERRITORIES: RealmTerritory[] = [
  {
    id: 'mortal',
    nameTh: 'แดนมนุษย์',
    nameEn: 'Mortal Realm',
    hanzi: '人界',
    zoneLabel: 'Bottom-Left to Mid-Left',
    primaryColor: '#76513B',
    secondaryColor: '#D97706',
    glowColor: 'rgba(217, 119, 6, 0.35)',
    badgeBg: 'bg-[#76513B]/30',
    badgeBorder: 'border-[#D97706]/60',
    badgeText: 'text-[#FCD34D]',
    svgPath:
      'M 28 248 Q 190 218 355 268 Q 455 315 478 445 L 462 542 L 24 542 Z',
    labelPos: { x: 220, y: 390 },
    subRegions: [
      'หมู่บ้านชายแดน (โรงตีเหล็ก, กังหันน้ำ)',
      'เมืองกำแพงใหญ่',
      'วังหลวง',
      'ชายฝั่งทะเลขอบแผ่นดิน',
      'ซากป้อมปราการชายแดน',
    ],
  },
  {
    id: 'immortal',
    nameTh: 'แดนเซียน',
    nameEn: 'Immortal Realm',
    hanzi: '仙界',
    zoneLabel: 'Top-Left to Top-Center',
    primaryColor: '#3A7D8C',
    secondaryColor: '#5EEAD4',
    glowColor: 'rgba(58, 125, 140, 0.42)',
    badgeBg: 'bg-[#3A7D8C]/25',
    badgeBorder: 'border-[#5EEAD4]/55',
    badgeText: 'text-[#99F6E4]',
    svgPath:
      'M 28 24 L 548 24 Q 565 140 495 215 Q 370 250 205 218 Q 85 205 28 232 Z',
    labelPos: { x: 270, y: 120 },
    subRegions: [
      'ยอดเขาทะเลหมอก',
      'บันไดศิลาพันขั้น',
      'หอโอสถและเตากลืนชีวา',
    ],
  },
  {
    id: 'demon',
    nameTh: 'แดนมาร',
    nameEn: 'Demon Realm',
    hanzi: '魔界',
    zoneLabel: 'Mid-Right to Bottom-Right',
    primaryColor: '#55266E',
    secondaryColor: '#9C6348',
    glowColor: 'rgba(139, 92, 246, 0.38)',
    badgeBg: 'bg-[#55266E]/35',
    badgeBorder: 'border-[#C084FC]/55',
    badgeText: 'text-[#E9D5FF]',
    svgPath:
      'M 515 245 Q 725 225 972 252 L 972 542 L 502 542 Q 485 400 515 245 Z',
    labelPos: { x: 750, y: 400 },
    subRegions: [
      'หุบเขารอยแยกมิติ',
      'ปราสาททมิฬ',
      'เหวเพลิงดำ',
    ],
  },
  {
    id: 'divine',
    nameTh: 'แดนเทพ',
    nameEn: 'Divine Realm',
    hanzi: '神界',
    zoneLabel: 'Top-Right',
    primaryColor: '#D6AD4F',
    secondaryColor: '#FEF08A',
    glowColor: 'rgba(214, 173, 79, 0.4)',
    badgeBg: 'bg-[#D6AD4F]/25',
    badgeBorder: 'border-[#D6AD4F]/70',
    badgeText: 'text-[#FEF08A]',
    svgPath:
      'M 575 24 L 972 24 L 972 228 Q 770 212 585 215 Q 555 128 575 24 Z',
    labelPos: { x: 785, y: 118 },
    subRegions: [
      'ประตูหนานเทียนเหมิน',
      'สะพานหยกขาว',
      'วิหารแห่งกฎและวงล้อชะตากรรม',
    ],
  },
];

export const DEFAULT_WORLD_MAP_PINS: MapPinData[] = [
  {
    id: 'pin-01',
    number: '01',
    title: 'ซากป้อมปราการและเทือกเขาชายแดน',
    realmId: 'mortal',
    realmTag: 'แดนมนุษย์',
    threatLevel: '★☆☆☆☆',
    shortLore:
      'ด่านหน้าชายแดนที่ผุกร่อน เต็มไปด้วยฝุ่นทรายและศัสตราวุธขึ้นสนิม',
    fullDescription:
      'ซากป้อมปราการศิลาเก่าแก่บริเวณเชิงเทือกเขาชายแดน จุดเริ่มต้นของการสืบค้นร่องรอยผนึกกระบี่และไอปราณผิดปกติที่รั่วไหลเข้าสู่แดนมนุษย์',
    xPercent: 18,
    yPercent: 72,
    stageImage: '/images/stage_01_frontier_fortress.jpg',
    enemies: ['ทหารวิญญาณสนิม', 'หมาป่าทรายคลั่ง', 'จ่ากองซากป้อม'],
    resources: ['เศษเหล็กกล้าโบราณ', 'สมุนไพรชายแดน', 'แผ่นจารึกแตกหัก'],
    launchPath: '/act1-slice',
    launchLabel: 'เข้าสู่ฉากนี้ (Act 1 Slice)',
  },
  {
    id: 'pin-02',
    number: '02',
    title: 'โครงสร้างแดนมนุษย์: หมู่บ้านชายแดน ➔ เมืองกำแพงใหญ่ ➔ วังหลวง',
    realmId: 'mortal',
    realmTag: 'แดนมนุษย์',
    threatLevel: 'Safe / Hub',
    shortLore:
      'เส้นทางหลักเชื่อมหมู่บ้านโรงตีเหล็ก เมืองกำแพงใหญ่ และวังหลวง สู่ชายฝั่งทะเลขอบแผ่นดิน',
    fullDescription:
      'หัวใจของอารยธรรมแดนมนุษย์ ไล่ระดับจากหมู่บ้านชายแดนที่มีโรงตีเหล็กและกังหันน้ำ ไปยังเมืองกำแพงใหญ่ วังหลวงอันโอ่อ่า และสุดเขตที่ชายฝั่งทะเลขอบแผ่นดิน',
    xPercent: 30,
    yPercent: 60,
    stageImage: '/images/stage_02_mortal_zones.jpg',
    enemies: ['โจรภูเขาลาดตระเวน (นอกกำแพง)', 'สายลับพรรคเงา'],
    resources: ['ร้านตีเหล็ก & หลอมศาสตรา', 'ตลาดแลกเปลี่ยน', 'หอข่าวสารวังหลวง'],
    subMarkers: [
      {
        id: 'mortal-village',
        label: 'หมู่บ้านชายแดน',
        xPercent: 20,
        yPercent: 68,
        role: 'จุดเริ่มต้น & โรงตีเหล็ก / กังหันน้ำ',
        description:
          'หมู่บ้านสงบริมลำธาร มีช่างตีเหล็กประจำถิ่นและกังหันน้ำโบราณสำหรับหลอมอาวุธขั้นต้น',
      },
      {
        id: 'mortal-walled-city',
        label: 'เมืองกำแพงใหญ่',
        xPercent: 45,
        yPercent: 52,
        role: 'ศูนย์กลางการค้า & กองกำลัง',
        description:
          'ปราการหินสูงตระหง่านที่กั้นภัยจากชายแดน มีโรงเตี๊ยม ตลาดสมุนไพร และลานประลองยุทธ์',
      },
      {
        id: 'mortal-imperial-palace',
        label: 'วังหลวง',
        xPercent: 69,
        yPercent: 34,
        role: 'ศูนย์บัญชาการราชสำนัก',
        description:
          'ตำหนักทองคำใจกลางแผ่นดิน เก็บรักษาบันทึกโบราณว่าด้วยพันธสัญญา 4 ภพภูมิ',
      },
      {
        id: 'mortal-coastline',
        label: 'ชายฝั่งทะเลขอบแผ่นดิน',
        xPercent: 84,
        yPercent: 72,
        role: 'ท่าเรือสุดเขตแดนมนุษย์',
        description:
          'หน้าผาหินริมทะเลหมอก จุดเชื่อมเส้นทางเรือข้ามฟากสู่เกาะลี้ลับและรอยแยกมิติ',
      },
    ],
    launchPath: '/act2-slice',
    launchLabel: 'เข้าสู่ฉากนี้ (Act 2 Slice)',
  },
  {
    id: 'pin-03',
    number: '03',
    title: 'เส้นทางมอนสเตอร์ / หุบเขารอยแยก',
    realmId: 'demon',
    realmTag: 'รอยต่อแดนมนุษย์–มาร',
    threatLevel: '★★★☆☆',
    shortLore:
      'ทางหินคดเคี้ยวอับแสง เต็มไปด้วยตอไม้ตาย ซากกระดูก และรอยแตกไอหมอกสีม่วงหม่น',
    fullDescription:
      'ช่องเขาอับแสงที่ปราณมารซึมผ่านรอยแยกมิติ พื้นดินแตกระแหงด้วยไอหมอกสีม่วงหม่น เป็นทางผ่านของเหล่าอสูรที่หลุดรอดเข้ามายังแดนมนุษย์',
    xPercent: 51,
    yPercent: 64,
    stageImage: '/images/stage_03_monster_rift.jpg',
    enemies: ['อสูรป่าไผ่ทมิฬ', 'วิญญาณหลงทาง', 'จ้าวหุบเขารอยแยก'],
    resources: ['แก่นมารบริสุทธิ์', 'หินรอยแยกสีม่วง', 'ผงกระดูกอสูร'],
    anomalyNote:
      'Rift Anomaly: แรงสั่นสะเทือนมิติระดับ 3 — ลดความเสถียรของปราณเซียนลง 15% และเพิ่มโอกาสเกิดมอนสเตอร์กลายพันธุ์',
    launchPath: '/act3-slice',
    launchLabel: 'เข้าสู่ฉากนี้ (Act 3 Slice)',
  },
  {
    id: 'pin-04',
    number: '04',
    title: 'หอโอสถใต้ดิน',
    realmId: 'immortal',
    realmTag: 'แดนเซียน',
    threatLevel: '★★☆☆☆',
    shortLore:
      'ห้องโถงหลอมโอสถเร้นลับที่ซ่อนเตากลืนชีวาและตำรับยาต้องห้ามของเหล่าเซียน',
    fullDescription:
      'หอโอสถชั้นใต้ดินใต้ยอดเขาทะเลหมอก เต็มไปด้วยไอร้อนจากเตาหลอมโบราณและผู้พิทักษ์กลไกศิลา',
    xPercent: 23,
    yPercent: 27,
    stageImage: '/images/stage_04_alchemy.jpg',
    enemies: ['หุ่นศิลาเฝ้าเตา', 'ผู้พิทักษ์เตากลืนชีวา'],
    resources: ['โอสถฟื้นปราณ', 'เถ้าอัคคีเซียน', 'ตำรับหลอมระดับสูง'],
    launchPath: '/act4-slice',
    launchLabel: 'เข้าสู่ฉากนี้ (Act 4 Slice)',
  },
  {
    id: 'pin-05',
    number: '05',
    title: 'ป้อมรอยแยกสามฝ่าย',
    realmId: 'demon',
    realmTag: 'แดนมาร',
    threatLevel: '★★★☆☆',
    shortLore:
      'สมรภูมิชิงอำนาจระหว่างมนุษย์ เซียน และมาร บนปราการหินที่ถูกล้อมด้วยเพลิงดำ',
    fullDescription:
      'ป้อมปราการยุทธศาสตร์กลางเขตรอยแยก ที่ทั้งสามภพภูมิส่งยอดฝีมือมาปะทะเพื่อชิงเศษผนึกกระบี่',
    xPercent: 62,
    yPercent: 52,
    stageImage: '/images/stage_05_tripartite.jpg',
    enemies: ['แม่ทัพเงาทมิฬ', 'นักพรตทรยศ', 'อสูรเกราะทองแดง'],
    resources: ['ตราบัญชาการสามฝ่าย', 'หินปราณมารเข้มข้น'],
    launchPath: '/act5-slice',
    launchLabel: 'เข้าสู่ฉากนี้ (Act 5 Slice)',
  },
  {
    id: 'pin-06',
    number: '06',
    title: 'บันไดศิลาพันขั้น',
    realmId: 'immortal',
    realmTag: 'แดนเซียน',
    threatLevel: '★★★☆☆',
    shortLore:
      'ทางขึ้นสู่ยอดเขาทะเลหมอกที่ทดสอบจิตใจและปราณกระบี่ของผู้บำเพ็ญเพียร',
    fullDescription:
      'ขั้นบันไดศิลาโบราณที่ทอดยาวเหนือม่านเมฆ มีค่ายกลกระบี่คุ้มกันตลอดเส้นทางสู่สำนักเซียน',
    xPercent: 40,
    yPercent: 21,
    stageImage: '/images/stage_06_stairs.jpg',
    enemies: ['ศิษย์เฝ้าประตูเซียน', 'เงากระบี่พิทักษ์'],
    resources: ['หยกทะเลหมอก', 'คัมภีร์กระบี่สายลม'],
    launchPath: '/act6-slice',
    launchLabel: 'เข้าสู่ฉากนี้ (Act 6 Slice)',
  },
  {
    id: 'pin-07',
    number: '07',
    title: 'ค่ายกลกลืนวิญญาณ',
    realmId: 'demon',
    realmTag: 'แดนมาร',
    threatLevel: '★★★★☆',
    shortLore:
      'ปราสาททมิฬและเหวเพลิงดำ ศูนย์กลางพลังอาคมที่ดูดกลืนวิญญาณนักรบผู้หลงเข้ามา',
    fullDescription:
      'เขตต้องห้ามใจกลางแดนมาร ล้อมรอบด้วยเสาอาคมสีม่วงดำและเหวเพลิงที่ไม่มีวันดับ',
    xPercent: 80,
    yPercent: 68,
    stageImage: '/images/stage_07_soul_array.jpg',
    enemies: ['จอมอาคมวิญญาณ', 'อสูรเพลิงดำ', 'ราชันย์เงา'],
    resources: ['แกนวิญญาณมาร', 'ผลึกเพลิงทมิฬ'],
    launchPath: '/act7-slice',
    launchLabel: 'เข้าสู่ฉากนี้ (Act 7 Slice)',
  },
  {
    id: 'pin-08',
    number: '08',
    title: 'ประตูหนานเทียนเหมิน',
    realmId: 'divine',
    realmTag: 'แดนเทพ',
    threatLevel: '★★★★☆',
    shortLore:
      'ซุ้มประตูสวรรค์สีทองอร่าม ด่านหน้าสู่สะพานหยกขาวและเขตปกครองแห่งทวยเทพ',
    fullDescription:
      'ประตูใหญ่แห่งแดนเทพที่เฝ้ารักษาโดยทวารบาลสวรรค์ ผู้ไม่คู่ควรไม่อาจก้าวข้ามธรณีประตูนี้ได้',
    xPercent: 67,
    yPercent: 25,
    stageImage: '/images/stage_08_nantian_gate.jpg',
    enemies: ['ทวารบาลสวรรค์', 'ทหารเทพเกราะทอง'],
    resources: ['ตราสวรรค์หนานเทียน', 'ละอองแสงเทวะ'],
    launchPath: '/act8-slice',
    launchLabel: 'เข้าสู่ฉากนี้ (Act 8 Slice)',
  },
  {
    id: 'pin-09',
    number: '09',
    title: 'วิหารแห่งกฎ',
    realmId: 'divine',
    realmTag: 'แดนเทพ',
    threatLevel: '★★★★★',
    shortLore:
      'มหาวิหารที่ประดิษฐานวงล้อชะตากรรมและกฎเกณฑ์สวรรค์ทั้ง 23 ข้อ (Canon C-001–C-023)',
    fullDescription:
      'ใจกลางอำนาจแห่งแดนเทพ สถานที่ที่ชะตาของทั้งสี่ภพภูมิถูกบันทึกและควบคุมด้วยวงล้อแห่งกฎ',
    xPercent: 82,
    yPercent: 18,
    stageImage: '/images/stage_09_temple_of_law.jpg',
    enemies: ['ตุลาการแห่งกฎ', 'เทพผู้พิทักษ์วงล้อ'],
    resources: ['จารึกกฎสวรรค์', 'หยกขาวบริสุทธิ์'],
    launchPath: '/act9-slice',
    launchLabel: 'เข้าสู่ฉากนี้ (Act 9 Slice)',
  },
  {
    id: 'pin-10',
    number: '10',
    title: 'ลานศึกสุดท้าย',
    realmId: 'divine',
    realmTag: 'แดนเทพ / ศูนย์กลางรอยแยก',
    threatLevel: '★★★★★',
    shortLore:
      'สมรภูมิตัดสินชะตา 4 ภพภูมิ ณ จุดบรรจบของผนึกกระบี่สะบั้นสวรรค์',
    fullDescription:
      'แท่นศิลาลอยฟ้าเหนือจุดบรรจบของทั้งสี่ภพภูมิ การต่อสู้ครั้งสุดท้ายเพื่อปลดปล่อยหรือผนึกกระบี่สะบั้นสวรรค์ตลอดกาล',
    xPercent: 52,
    yPercent: 16,
    stageImage: '/images/stage_10_final_arena.jpg',
    enemies: ['มหาเทพผู้คุมผนึก', 'เงาสะท้อนกระบี่สะบั้นสวรรค์'],
    resources: ['เศษผนึกกระบี่สะบั้นสวรรค์', 'แก่นปราณนิรันดร์'],
    launchPath: '/act10-slice',
    launchLabel: 'เข้าสู่ฉากนี้ (Act 10 Slice)',
  },
];
