import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Maha Dan Panpaph Master Hub...");

  // 1. 4 Realms
  const realms = [
    {
      slug: "mortal",
      nameTh: "แดนมนุษย์",
      nameZh: "人界",
      description:
        "โลกของมนุษย์ผู้มีอายุขัยจำกัด เกิด แก่ เจ็บ ตาย มีความสัมพันธ์ สายเลือด ปราณชีวิต และเจตจำนงที่ไม่ยอมจำนนต่อลิขิตฟ้า",
      setBonusName: "เซ็ตแดนมนุษย์: สัจจะผู้ไร้ชะตา",
      setBonusDesc: "Max HP +15% · ลดดาเมจที่ได้รับ 15% เมื่อ HP < 30%",
      setBonusStats: { max_hp_pct: 0.15, low_hp_dmg_red: 0.15 },
      color: "#ef4444",
      imageUrl: "/assets/env/floor_bamboo.png",
    },
    {
      slug: "immortal",
      nameTh: "แดนเซียน",
      nameZh: "仙界",
      description:
        "ดินแดนของผู้ฝึกตนและผู้แสวงหาความเป็นอมตะ ท่ามกลางทะเลหมอกขาวและยอดเขาเสียดฟ้า แต่เบื้องหลังอาจซ่อนความละโมบในพลังชีวิตมนุษย์",
      setBonusName: "เซ็ตแดนเซียน: ไอเหมันต์และยันต์อาคม",
      setBonusDesc: "ATK +8% · ปราณสูงสุด +20% · ลดคูลดาวน์สกิล 12%",
      setBonusStats: { atk_pct: 0.08, max_sp_pct: 0.2, cd_red: 0.12 },
      color: "#38bdf8",
      imageUrl: "/assets/env/prop_jade_crystal.png",
    },
    {
      slug: "demon",
      nameTh: "แดนมาร",
      nameZh: "魔界",
      description:
        "ดินแดนแห่งรอยแยกหินผาสีดำและเพลิงทมิฬ โลกของเผ่ามาร ความทะเยอทะยาน การแย่งชิงอำนาจ และศาสตร์แห่งวิญญาณ",
      setBonusName: "เซ็ตแดนมาร: เพลิงทมิฬและหนามโลหิต",
      setBonusDesc: "ATK +6% · คริติคอล +12% · ดูดซับ HP 3% เมื่อติดคริติคอล",
      setBonusStats: { atk_pct: 0.06, crit: 0.12, lifesteal_crit: 0.03 },
      color: "#a855f7",
      imageUrl: "/assets/env/prop_brazier.png",
    },
    {
      slug: "divine",
      nameTh: "แดนเทพ",
      nameZh: "神界",
      description:
        "ดินแดนแห่งกฎ ระเบียบ สมดุล และวงล้อชะตากรรมสวรรค์ วิหารทองคำลอยฟ้าที่ยึดมั่นในระบบระเบียบเหนือชีวิตปุถุชน",
      setBonusName: "เซ็ตแดนเทพ: ทัณฑ์ระเบียบอัสนี",
      setBonusDesc: "ATK +12% · โจมตีครบ 5 ครั้งเรียกสายฟ้าฟาด +20% ATK",
      setBonusStats: { atk_pct: 0.12, lightning_proc: 0.2 },
      color: "#fbbf24",
      imageUrl: "/assets/env/prop_dragon_pillar.png",
    },
  ];

  for (const r of realms) {
    await prisma.realm.upsert({
      where: { slug: r.slug },
      update: r,
      create: r,
    });
  }

  // 2. 7 Heroes + 21 Skills (synced with hero_data.gd & AI Handoff v1.2)
  const heroes = [
    {
      slug: "chen_xi",
      nameTh: "เฉินซี",
      title: "มนุษย์ · กระบี่หักโลหิต",
      altName: "ชุดเกราะศึก",
      realmSlug: "mortal",
      canonStatus: "CANON",
      maxHp: 210,
      maxSp: 115,
      speed: 325,
      atk: 36,
      crit: 0.35,
      range: 155,
      isRanged: false,
      accentColor: "#ef4444",
      portraitUrl: "/assets/heroes/chen_xi/portrait.png",
      spriteUrl: "/assets/heroes/chen_xi/idle_front.png",
      loreSummary:
        "มนุษย์ผู้เกิดมาโดยไร้รากวิญญาณ (C-005, C-021) ผู้ครอบครองกระบี่หักสะบั้นสวรรค์ที่ปลดปล่อยประกายปราณโลหิตสีแดงชาด (C-006, C-007)",
      canonNotes:
        "CANON: ไร้รากวิญญาณโดยกำเนิด | UNRESOLVED: บ้านเกิด ครอบครัว และอดีตก่อนเริ่มเรื่อง",
      skills: [
        {
          keyBind: "Q",
          nameTh: "คมกระบี่หักผ่าเงา",
          spCost: 18,
          cooldown: 4,
          element: "โลหิต",
          description: "ฟาดฟันคมกระบี่หักผ่าเงา สร้างความเสียหายปราณโลหิตอย่างรวดเร็ว",
          vfxUrl: "/assets/heroes/chen_xi/skill_1.png",
          canonStatus: "PROPOSED",
        },
        {
          keyBind: "E",
          nameTh: "ประกายปราณโลหิต",
          spCost: 30,
          cooldown: 8,
          element: "โลหิต",
          description: "ระเบิดประกายปราณโลหิตสีแดงชาดรอบตัว เพิ่มพลังโจมตีและคริติคอล",
          vfxUrl: "/assets/heroes/chen_xi/skill_2.png",
          canonStatus: "CANON",
        },
        {
          keyBind: "R",
          nameTh: "สังหารโลหิตสะบั้นฟ้า",
          spCost: 50,
          cooldown: 16,
          element: "โลหิต",
          description: "ท่าไม้ตายปลดปล่อยเศษแกนกลางกระบี่หักสะบั้นสวรรค์ผ่าชะตา",
          vfxUrl: "/assets/heroes/chen_xi/ultimate.png",
          canonStatus: "PROPOSED",
        },
      ],
    },
    {
      slug: "bai_yueling",
      nameTh: "ไป๋เยว่หลิง",
      title: "เซียนกระบี่เหมันต์",
      altName: "ชุดคลุมหิมะ",
      realmSlug: "immortal",
      canonStatus: "CANON",
      maxHp: 190,
      maxSp: 120,
      speed: 335,
      atk: 30,
      crit: 0.28,
      range: 145,
      isRanged: false,
      accentColor: "#38bdf8",
      portraitUrl: "/assets/heroes/bai_yueling/portrait.png",
      spriteUrl: "/assets/heroes/bai_yueling/idle_front.png",
      loreSummary:
        "เซียนหญิงในชุดขาวเงินขลิบหยกคราม ใช้กระบี่บินผลึกหยกและไอเกล็ดหิมะ (C-008) ร่วมสืบความจริงใต้หอโอสถกับเฉินซี (C-015)",
      canonNotes: "CANON: C-008, C-015, C-016 | UNRESOLVED: ชื่อสำนักต้นสังกัด",
      skills: [
        {
          keyBind: "Q",
          nameTh: "ปราณกระบี่ 3 แฉก",
          spCost: 18,
          cooldown: 4,
          element: "เหมันต์",
          description: "ปล่อยปราณกระบี่ผลึกหยก 3 แฉกโจมตีศัตรูเบื้องหน้า",
          vfxUrl: "/assets/heroes/bai_yueling/skill_1.png",
          canonStatus: "PROPOSED",
        },
        {
          keyBind: "E",
          nameTh: "พายุหนามน้ำแข็ง",
          spCost: 32,
          cooldown: 8,
          element: "เหมันต์",
          description: "เรียกพายุเกล็ดหิมะและหนามน้ำแข็งแช่แข็งศัตรูในพื้นที่",
          vfxUrl: "/assets/heroes/bai_yueling/skill_2.png",
          canonStatus: "PROPOSED",
        },
        {
          keyBind: "R",
          nameTh: "แดนเหมันต์หมื่นกระบี่",
          spCost: 50,
          cooldown: 16,
          element: "เหมันต์",
          description: "กางอาณาเขตเหมันต์ เรียกหมื่นกระบี่ผลึกหยกถล่มศัตรู",
          vfxUrl: "/assets/heroes/bai_yueling/ultimate.png",
          canonStatus: "PROPOSED",
        },
      ],
    },
    {
      slug: "song_ren",
      nameTh: "ซ่งเหริน",
      title: "นักพรตยันต์แปดทิศ",
      altName: "ชุดนักเดินทาง",
      realmSlug: "immortal",
      canonStatus: "CANON",
      maxHp: 175,
      maxSp: 140,
      speed: 315,
      atk: 26,
      crit: 0.22,
      range: 420,
      isRanged: true,
      accentColor: "#facc15",
      portraitUrl: "/assets/heroes/song_ren/portrait.png",
      spriteUrl: "/assets/heroes/song_ren/idle_front.png",
      loreSummary:
        "เซียนฝึกหัดในชุดสีฟ้าครามและขาวขุ่น ใช้ผ้ายันต์สีเหลืองมัสตาร์ดสลักหมึกแดง (C-009)",
      canonNotes: "CANON: C-009 | เชี่ยวชาญการโจมตีระยะไกลและค่ายกลแปดทิศ",
      skills: [
        {
          keyBind: "Q",
          nameTh: "ยันต์สายฟ้า 5 ทิศ",
          spCost: 18,
          cooldown: 4,
          element: "อัสนี",
          description: "ซัดผ้ายันต์หมึกแดง 5 แผ่นระเบิดสายฟ้าโจมตีระยะไกล",
          vfxUrl: "/assets/heroes/song_ren/skill_1.png",
          canonStatus: "PROPOSED",
        },
        {
          keyBind: "E",
          nameTh: "ค่ายกลแปดทิศ",
          spCost: 32,
          cooldown: 9,
          element: "ยันต์",
          description: "วางค่ายกลแปดทิศตรึงศัตรูและเสริมพลังฝ่ายเดียวกัน",
          vfxUrl: "/assets/heroes/song_ren/skill_2.png",
          canonStatus: "PROPOSED",
        },
        {
          keyBind: "R",
          nameTh: "อัสนีบาตสวรรค์",
          spCost: 50,
          cooldown: 16,
          element: "อัสนี",
          description: "อัญเชิญมหาอัสนีบาตสวรรค์ฟาดลงกลางวงล้อมศัตรู",
          vfxUrl: "/assets/heroes/song_ren/ultimate.png",
          canonStatus: "PROPOSED",
        },
      ],
    },
    {
      slug: "hei_shan",
      nameTh: "เฮยซานเหล่ากุ่ย",
      title: "เซียน · พฤกษาพิทักษ์",
      altName: "ชุดบุปผา",
      realmSlug: "immortal",
      canonStatus: "PROPOSED",
      maxHp: 200,
      maxSp: 140,
      speed: 310,
      atk: 30,
      crit: 0.22,
      range: 160,
      isRanged: false,
      accentColor: "#f472b6",
      portraitUrl: "/assets/heroes/hei_shan/portrait.png",
      spriteUrl: "/assets/heroes/hei_shan/idle_front.png",
      loreSummary:
        "ตัวละครสายเซียนผู้พิทักษ์ที่มาพร้อมจิ้งจอกขาวคู่ใจ โดดเด่นด้านการสนับสนุนและควบคุมพื้นที่ด้วยบุปผา",
      canonNotes: "PROPOSED: Character Bible v1.0 ระบุความเชื่อมโยงกับไป๋เยว่หลิง",
      skills: [
        {
          keyBind: "Q",
          nameTh: "กลีบสังหารปลิดวิญญาณ",
          spCost: 18,
          cooldown: 4,
          element: "พฤกษา",
          description: "ซัดกลีบบุปผาคมกริบโจมตีศัตรูเป็นแนวตรง",
          vfxUrl: "/assets/heroes/hei_shan/skill_1.png",
          canonStatus: "PROPOSED",
        },
        {
          keyBind: "E",
          nameTh: "พฤกษาพิทักษ์ทีม",
          spCost: 30,
          cooldown: 10,
          element: "พฤกษา",
          description: "สร้างม่านพฤกษาฟื้นฟูและลดความเสียหายให้สมาชิกในทีม",
          vfxUrl: "/assets/heroes/hei_shan/skill_2.png",
          canonStatus: "PROPOSED",
        },
        {
          keyBind: "R",
          nameTh: "สวนสวรรค์ร้อยบุปผา",
          spCost: 48,
          cooldown: 16,
          element: "พฤกษา",
          description: "เนรมิตสวนสวรรค์ร้อยบุปผา ฟื้นฟูทีมพร้อมสร้างความเสียหายต่อเนื่อง",
          vfxUrl: "/assets/heroes/hei_shan/ultimate.png",
          canonStatus: "PROPOSED",
        },
      ],
    },
    {
      slug: "zhao_yan",
      nameTh: "ผู้อาวุโสจ้าวเหยียน",
      title: "ผู้อาวุโส · เตาโอสถ",
      altName: "ชุดต่อสู้",
      realmSlug: "immortal",
      canonStatus: "CANON",
      maxHp: 195,
      maxSp: 145,
      speed: 295,
      atk: 28,
      crit: 0.2,
      range: 150,
      isRanged: false,
      accentColor: "#fb923c",
      portraitUrl: "/assets/heroes/zhao_yan/portrait.png",
      spriteUrl: "/assets/heroes/zhao_yan/idle_front.png",
      loreSummary:
        "ผู้อาวุโสผู้เกี่ยวข้องโดยตรงกับเตากลืนชีวาและการหลอมโอสถต่ออายุขัยใต้หอโอสถ (C-013, C-014, C-015)",
      canonNotes: "CANON: C-014, C-015 | UNRESOLVED: ตำแหน่งที่แน่นอนในสำนักและแรงจูงใจลึกสุด",
      skills: [
        {
          keyBind: "Q",
          nameTh: "ลูกไฟโอสถ",
          spCost: 18,
          cooldown: 4,
          element: "อัคคี",
          description: "ยิงลูกไฟวิญญาณจากเตาโอสถเผาผลาญเป้าหมาย",
          vfxUrl: "/assets/heroes/zhao_yan/skill_1.png",
          canonStatus: "PROPOSED",
        },
        {
          keyBind: "E",
          nameTh: "เปลวโอสถดูดวิญญาณ",
          spCost: 30,
          cooldown: 9,
          element: "วิญญาณ",
          description: "ปลดปล่อยเปลวไฟเตากลืนชีวาสูบพลังชีวิตศัตรู",
          vfxUrl: "/assets/heroes/zhao_yan/skill_2.png",
          canonStatus: "PROPOSED",
        },
        {
          keyBind: "R",
          nameTh: "มหาเตาหลอมฟื้นกายา",
          spCost: 48,
          cooldown: 16,
          element: "วิญญาณ",
          description: "เปิดเตากลืนชีวาขนาดมหึมาหลอมรวมพลังวิญญาณในสนามรบ",
          vfxUrl: "/assets/heroes/zhao_yan/ultimate.png",
          canonStatus: "PROPOSED",
        },
      ],
    },
    {
      slug: "ye_shangye",
      nameTh: "เยี่ยซางเยี่ย",
      title: "จอมมารโซ่โลหิต",
      altName: "ชุดนักเดินทาง",
      realmSlug: "demon",
      canonStatus: "CANON",
      maxHp: 260,
      maxSp: 120,
      speed: 300,
      atk: 40,
      crit: 0.2,
      range: 165,
      isRanged: false,
      accentColor: "#a855f7",
      portraitUrl: "/assets/heroes/ye_shangye/portrait.png",
      spriteUrl: "/assets/heroes/ye_shangye/idle_front.png",
      loreSummary:
        "องค์ชายเผ่ามารในเกราะทมิฬขลิบทองแดง ชายผ้าสีม่วงเข้ม ใช้โซ่หนามโลหิตและไอเพลิงดำ (C-010, C-016)",
      canonNotes: "CANON: C-010, C-016 | UNRESOLVED: เป้าหมายที่แท้จริงและโครงสร้างราชวงศ์มาร",
      skills: [
        {
          keyBind: "Q",
          nameTh: "โซ่หนามกระชาก",
          spCost: 18,
          cooldown: 4,
          element: "มาร",
          description: "ฟาดโซ่หนามโลหิตดึงศัตรูเข้ามาประชิดพร้อมสร้างความเสียหาย",
          vfxUrl: "/assets/heroes/ye_shangye/skill_1.png",
          canonStatus: "PROPOSED",
        },
        {
          keyBind: "E",
          nameTh: "คลื่นเพลิงทมิฬ",
          spCost: 32,
          cooldown: 8,
          element: "เพลิงดำ",
          description: "ซัดคลื่นเพลิงทมิฬเผาไหม้ศัตรูในรัศมีกว้าง",
          vfxUrl: "/assets/heroes/ye_shangye/skill_2.png",
          canonStatus: "PROPOSED",
        },
        {
          keyBind: "R",
          nameTh: "ราชันมารกลืนพิภพ",
          spCost: 50,
          cooldown: 16,
          element: "มาร",
          description: "ระเบิดพลังจอมมารโซ่โลหิตกลืนกินพลังชีวิตศัตรูทั้งสนาม",
          vfxUrl: "/assets/heroes/ye_shangye/ultimate.png",
          canonStatus: "PROPOSED",
        },
      ],
    },
    {
      slug: "yu_han",
      nameTh: "เทวราชอวี่หาน",
      title: "เทพ · หอกอัสนีสุริยัน",
      altName: "ชุดนักเดินทาง",
      realmSlug: "divine",
      canonStatus: "CANON",
      maxHp: 225,
      maxSp: 125,
      speed: 310,
      atk: 33,
      crit: 0.24,
      range: 185,
      isRanged: false,
      accentColor: "#fbbf24",
      portraitUrl: "/assets/heroes/yu_han/portrait.png",
      spriteUrl: "/assets/heroes/yu_han/idle_front.png",
      loreSummary:
        "ตัวละครฝ่ายเทพในเกราะทองคำสลักลายมังกร พร้อมวงแหวนทองคำด้านหลังและหอกอัสนีสุริยัน (C-011)",
      canonNotes: "CANON: C-011 | UNRESOLVED: ขอบเขตอำนาจที่แน่นอนในแดนเทพ",
      skills: [
        {
          keyBind: "Q",
          nameTh: "หอกทะลวงอัสนี",
          spCost: 18,
          cooldown: 4,
          element: "อัสนี",
          description: "พุ่งแทงหอกอัสนีสุริยันทะลุแนวป้องกันศัตรู",
          vfxUrl: "/assets/heroes/yu_han/skill_1.png",
          canonStatus: "PROPOSED",
        },
        {
          keyBind: "E",
          nameTh: "หอกอัสนีสุริยัน",
          spCost: 32,
          cooldown: 8,
          element: "อัสนี",
          description: "กวาดหอกปลดปล่อยคลื่นแสงสุริยันและสายฟ้าสวรรค์",
          vfxUrl: "/assets/heroes/yu_han/skill_2.png",
          canonStatus: "PROPOSED",
        },
        {
          keyBind: "R",
          nameTh: "ทัณฑ์สวรรค์เก้าชั้นฟ้า",
          spCost: 50,
          cooldown: 16,
          element: "อัสนี",
          description: "เรียกทัณฑ์สวรรค์เก้าชั้นฟ้าลงทัณฑ์ผู้ฝ่าฝืนกฎสวรรค์",
          vfxUrl: "/assets/heroes/yu_han/ultimate.png",
          canonStatus: "PROPOSED",
        },
      ],
    },
  ];

  for (const h of heroes) {
    const { skills, ...charData } = h;
    const char = await prisma.character.upsert({
      where: { slug: charData.slug },
      update: charData,
      create: charData,
    });
    for (const sk of skills) {
      await prisma.skill.upsert({
        where: {
          characterId_keyBind: {
            characterId: char.id,
            keyBind: sk.keyBind,
          },
        },
        update: { ...sk, characterId: char.id },
        create: { ...sk, characterId: char.id },
      });
    }
  }

  // 3. Equipment (15 items from equip_data.gd)
  const equipments = [
    { slug: "jade_sword", nameTh: "กระบี่หยกเหมันต์", slot: "weapon", rarity: "ธรรมดา", realmSlug: "mortal", color: "#38bdf8", atk: 8, maxHp: 0, maxSp: 0, crit: 0.04, dmgRed: 0, cost: 0, description: "+8 ATK · +4% คริติคอล (อาวุธเริ่มต้น)", iconUrl: "/assets/equipment/jade_sword.png", canonStatus: "PROPOSED" },
    { slug: "thunder_spear", nameTh: "ทวนอัสนีสวรรค์", slot: "weapon", rarity: "วิญญาณ", realmSlug: "divine", color: "#fbbf24", atk: 16, maxHp: 0, maxSp: 15, crit: 0.06, dmgRed: 0, cost: 45, description: "+16 ATK · +15 ปราณ · +6% คริติคอล", iconUrl: "/assets/equipment/thunder_spear.png", canonStatus: "PROPOSED" },
    { slug: "blood_blade", nameTh: "ดาบโลหิตอสูร", slot: "weapon", rarity: "วิญญาณ", realmSlug: "demon", color: "#f87171", atk: 22, maxHp: 30, maxSp: 0, crit: 0.05, dmgRed: 0, cost: 60, description: "+22 ATK · +30 Max HP · +5% คริติคอล", iconUrl: "/assets/equipment/blood_blade.png", canonStatus: "PROPOSED" },
    { slug: "star_fan", nameTh: "พัดดาราแปดทิศ", slot: "weapon", rarity: "เซียน", realmSlug: "immortal", color: "#c084fc", atk: 26, maxHp: 25, maxSp: 35, crit: 0.12, dmgRed: 0, cost: 95, description: "+26 ATK · +25 Max HP · +35 ปราณ · +12% คริติคอล", iconUrl: "/assets/equipment/star_fan.png", canonStatus: "PROPOSED" },
    { slug: "heaven_halberd", nameTh: "ง้าวสะบั้นเก้าชั้นฟ้า", slot: "weapon", rarity: "เซียน", realmSlug: "divine", color: "#fde047", atk: 28, maxHp: 35, maxSp: 20, crit: 0.08, dmgRed: 0, cost: 130, description: "+28 ATK · +35 Max HP · +20 ปราณ · +8% คริ", iconUrl: "/assets/equipment/heaven_halberd.png", canonStatus: "PROPOSED" },
    { slug: "patched_hemp_robe", nameTh: "เสื้อผ้าป่านปะชุนกรำศึก", slot: "armor", rarity: "ธรรมดา", realmSlug: "mortal", color: "#a3e635", atk: 0, maxHp: 45, maxSp: 0, crit: 0, dmgRed: 0.03, cost: 0, description: "+45 Max HP · ลดดาเมจ 3% (เกราะเริ่มต้น)", iconUrl: "/assets/equipment/patched_hemp_robe.png", canonStatus: "PROPOSED" },
    { slug: "talisman_ward_vestment", nameTh: "อาภรณ์ยันต์คุ้มภัย", slot: "armor", rarity: "วิญญาณ", realmSlug: "immortal", color: "#60a5fa", atk: 0, maxHp: 80, maxSp: 25, crit: 0, dmgRed: 0.05, cost: 50, description: "+80 Max HP · +25 ปราณ · ลดดาเมจ 5%", iconUrl: "/assets/equipment/talisman_ward_vestment.png", canonStatus: "PROPOSED" },
    { slug: "obsidian_copper_plate", nameTh: "เกราะทมิฬขลิบทองแดง", slot: "armor", rarity: "วิญญาณ", realmSlug: "demon", color: "#fb923c", atk: 8, maxHp: 110, maxSp: 0, crit: 0, dmgRed: 0.06, cost: 70, description: "+110 Max HP · +8 ATK · ลดดาเมจ 6%", iconUrl: "/assets/equipment/obsidian_copper_plate.png", canonStatus: "CANON" },
    { slug: "frost_silk_robe", nameTh: "อาภรณ์ไหมขาวขลิบหยก", slot: "armor", rarity: "เซียน", realmSlug: "immortal", color: "#93c5fd", atk: 0, maxHp: 130, maxSp: 45, crit: 0.02, dmgRed: 0.09, cost: 105, description: "+130 Max HP · +45 ปราณ · ลดดาเมจ 9%", iconUrl: "/assets/equipment/frost_silk_robe.png", canonStatus: "CANON" },
    { slug: "golden_dragon_armor", nameTh: "เกราะทองคำสลักลายมังกร", slot: "armor", rarity: "เซียน", realmSlug: "divine", color: "#facc15", atk: 10, maxHp: 150, maxSp: 30, crit: 0.03, dmgRed: 0.1, cost: 145, description: "+150 Max HP · +10 ATK · +30 ปราณ · ลดดาเมจ 10%", iconUrl: "/assets/equipment/golden_dragon_armor.png", canonStatus: "CANON" },
    { slug: "spirit_orb", nameTh: "ลูกแก้วปราณบริสุทธิ์", slot: "relic", rarity: "ธรรมดา", realmSlug: "mortal", color: "#34d399", atk: 0, maxHp: 35, maxSp: 15, crit: 0, dmgRed: 0, cost: 0, description: "+35 Max HP · +15 ปราณ (เครื่องรางเริ่มต้น)", iconUrl: "/assets/equipment/spirit_orb.png", canonStatus: "PROPOSED" },
    { slug: "bagua_charm", nameTh: "ยันต์แปดทิศพิทักษ์กาย", slot: "relic", rarity: "วิญญาณ", realmSlug: "immortal", color: "#22d3ee", atk: 6, maxHp: 60, maxSp: 20, crit: 0.03, dmgRed: 0, cost: 50, description: "+60 Max HP · +20 ปราณ · +6 ATK · +3% คริ", iconUrl: "/assets/equipment/bagua_charm.png", canonStatus: "PROPOSED" },
    { slug: "frost_jade", nameTh: "หยกเหมันต์พันปี", slot: "relic", rarity: "วิญญาณ", realmSlug: "immortal", color: "#60a5fa", atk: 10, maxHp: 45, maxSp: 30, crit: 0.08, dmgRed: 0, cost: 65, description: "+10 ATK · +45 Max HP · +30 ปราณ · +8% คริ", iconUrl: "/assets/equipment/frost_jade.png", canonStatus: "PROPOSED" },
    { slug: "demon_heart", nameTh: "แก่นอสูรทมิฬ", slot: "relic", rarity: "เซียน", realmSlug: "demon", color: "#fb7185", atk: 18, maxHp: 85, maxSp: 0, crit: 0.1, dmgRed: 0, cost: 100, description: "+18 ATK · +85 Max HP · +10% คริติคอล", iconUrl: "/assets/equipment/demon_heart.png", canonStatus: "PROPOSED" },
    { slug: "immortal_pill", nameTh: "โอสถเซียนเก้าวัฏจักร", slot: "relic", rarity: "เซียน", realmSlug: "divine", color: "#4ade80", atk: 12, maxHp: 120, maxSp: 40, crit: 0.06, dmgRed: 0, cost: 125, description: "+120 Max HP · +40 ปราณ · +12 ATK · +6% คริ", iconUrl: "/assets/equipment/immortal_pill.png", canonStatus: "PROPOSED" },
    // Signature weapons, armors, relics & 4-realm boots
    { slug: "crimson_broken_sword", nameTh: "กระบี่หักปราณโลหิต", slot: "weapon", rarity: "เซียน", realmSlug: "mortal", color: "#dc2626", atk: 32, maxHp: 20, maxSp: 0, crit: 0.15, dmgRed: 0, cost: 140, description: "อาวุธประจำตัวเฉินซี (C-006/C-007) · +32 ATK · +15% คริ · ประกายปราณโลหิต", iconUrl: "/assets/equipment/crimson_broken_sword.png", canonStatus: "CANON" },
    { slug: "jade_flying_sword", nameTh: "กระบี่บินผลึกหยก", slot: "weapon", rarity: "เซียน", realmSlug: "immortal", color: "#38bdf8", atk: 26, maxHp: 0, maxSp: 25, crit: 0.1, dmgRed: 0, cost: 110, description: "อาวุธประจำตัวไป๋เยว่หลิง (C-008) · +26 ATK · +25 ปราณ · ไอเกล็ดหิมะ", iconUrl: "/assets/equipment/jade_flying_sword.png", canonStatus: "CANON" },
    { slug: "mustard_talisman_scroll", nameTh: "ผ้ายันต์เหลืองมัสตาร์ดหมึกแดง", slot: "weapon", rarity: "วิญญาณ", realmSlug: "immortal", color: "#eab308", atk: 24, maxHp: 0, maxSp: 40, crit: 0.08, dmgRed: 0, cost: 90, description: "อาวุธประจำตัวซ่งเหริน (C-009) · +24 ATK · +40 ปราณ · +8% คริ", iconUrl: "/assets/equipment/mustard_talisman_scroll.png", canonStatus: "CANON" },
    { slug: "blood_thorn_chain", nameTh: "โซ่หนามโลหิต", slot: "weapon", rarity: "เซียน", realmSlug: "demon", color: "#a855f7", atk: 34, maxHp: 40, maxSp: 0, crit: 0.08, dmgRed: 0, cost: 135, description: "อาวุธประจำตัวเยี่ยซางเยี่ย (C-010) · +34 ATK · +40 Max HP · ไอเพลิงดำ", iconUrl: "/assets/equipment/blood_thorn_chain.png", canonStatus: "CANON" },
    { slug: "sun_thunder_spear", nameTh: "หอกอัสนีสุริยัน", slot: "weapon", rarity: "เซียน", realmSlug: "divine", color: "#fbbf24", atk: 30, maxHp: 20, maxSp: 25, crit: 0.1, dmgRed: 0, cost: 135, description: "อาวุธประจำตัวเทวราชอวี่หาน (C-011) · +30 ATK · +25 ปราณ · +10% คริ", iconUrl: "/assets/equipment/sun_thunder_spear.png", canonStatus: "CANON" },
    { slug: "hanfu_crimson_gold", nameTh: "ฮั่นฝูขาว-ชาด-ทอง", slot: "armor", rarity: "เซียน", realmSlug: "immortal", color: "#f43f5e", atk: 4, maxHp: 120, maxSp: 35, crit: 0.02, dmgRed: 0.08, cost: 115, description: "อาภรณ์ประจำตัวเฮยซานเหล่ากุ่ย · +120 Max HP · +35 ปราณ · ลดดาเมจ 8%", iconUrl: "/assets/equipment/hanfu_crimson_gold.png", canonStatus: "PROPOSED" },
    { slug: "muted_green_elder_robe", nameTh: "ชุดคลุมเขียวหม่น", slot: "armor", rarity: "วิญญาณ", realmSlug: "immortal", color: "#4ade80", atk: 0, maxHp: 115, maxSp: 40, crit: 0, dmgRed: 0.07, cost: 95, description: "อาภรณ์ประจำตัวผู้อาวุโสจ้าวเหยียน · +115 Max HP · +40 ปราณ · ลดดาเมจ 7%", iconUrl: "/assets/equipment/muted_green_elder_robe.png", canonStatus: "PROPOSED" },
    { slug: "white_fox_guardian", nameTh: "จิ้งจอกขาวพิทักษ์", slot: "relic", rarity: "เซียน", realmSlug: "immortal", color: "#f8fafc", atk: 8, maxHp: 90, maxSp: 35, crit: 0.05, dmgRed: 0.03, cost: 110, description: "สัตว์วิญญาณคู่กายเฮยซานเหล่ากุ่ย · +90 Max HP · +35 ปราณ · +8 ATK", iconUrl: "/assets/equipment/white_fox_guardian.png", canonStatus: "PROPOSED" },
    { slug: "soul_devouring_furnace", nameTh: "เตากลืนชีวาไฟวิญญาณ", slot: "relic", rarity: "เซียน", realmSlug: "immortal", color: "#fb923c", atk: 16, maxHp: 80, maxSp: 30, crit: 0.06, dmgRed: 0, cost: 120, description: "วัตถุอาคมประจำตัวจ้าวเหยียน (C-013/C-014) · +16 ATK · +80 Max HP · +30 ปราณ", iconUrl: "/assets/equipment/soul_devouring_furnace.png", canonStatus: "CANON" },
    { slug: "divine_golden_halo", nameTh: "วงแหวนทองคำแห่งเทวราช", slot: "relic", rarity: "เซียน", realmSlug: "divine", color: "#facc15", atk: 14, maxHp: 100, maxSp: 35, crit: 0.06, dmgRed: 0.04, cost: 140, description: "เครื่องรางประจำตัวเทวราชอวี่หาน (C-011) · +14 ATK · +100 Max HP · +35 ปราณ", iconUrl: "/assets/equipment/divine_golden_halo.png", canonStatus: "CANON" },
    { slug: "mortal_straw_sandals", nameTh: "รองเท้าฟางนักเดินทาง", slot: "boots", rarity: "ธรรมดา", realmSlug: "mortal", color: "#a16207", atk: 0, maxHp: 25, maxSp: 0, crit: 0.03, dmgRed: 0.02, cost: 20, description: "รองเท้าแดนมนุษย์ · +25 Max HP · +3% คริ · ลดดาเมจ 2%", iconUrl: "/assets/equipment/mortal_straw_sandals.png", canonStatus: "PROPOSED" },
    { slug: "cloud_stepping_boots", nameTh: "รองเท้าเหยียบเมฆา", slot: "boots", rarity: "วิญญาณ", realmSlug: "immortal", color: "#38bdf8", atk: 4, maxHp: 40, maxSp: 20, crit: 0.05, dmgRed: 0.03, cost: 65, description: "รองเท้าแดนเซียน · +40 Max HP · +20 ปราณ · +5% คริ", iconUrl: "/assets/equipment/cloud_stepping_boots.png", canonStatus: "PROPOSED" },
    { slug: "shadow_stride_greaves", nameTh: "รองเท้าเกราะทมิฬทะยานเงา", slot: "boots", rarity: "วิญญาณ", realmSlug: "demon", color: "#a855f7", atk: 10, maxHp: 50, maxSp: 0, crit: 0.06, dmgRed: 0.03, cost: 80, description: "รองเท้าแดนมาร · +10 ATK · +50 Max HP · +6% คริ", iconUrl: "/assets/equipment/shadow_stride_greaves.png", canonStatus: "PROPOSED" },
    { slug: "celestial_lightning_boots", nameTh: "รองเท้าอัสนีเหินฟ้า", slot: "boots", rarity: "เซียน", realmSlug: "divine", color: "#fbbf24", atk: 12, maxHp: 60, maxSp: 25, crit: 0.06, dmgRed: 0.04, cost: 110, description: "รองเท้าแดนเทพ · +12 ATK · +60 Max HP · +25 ปราณ · ลดดาเมจ 4%", iconUrl: "/assets/equipment/celestial_lightning_boots.png", canonStatus: "PROPOSED" },
    { slug: "spirit_petal_fan", nameTh: "พัดบุปผาปลิดวิญญาณ", slot: "weapon", rarity: "เซียน", realmSlug: "immortal", color: "#f472b6", atk: 27, maxHp: 30, maxSp: 30, crit: 0.1, dmgRed: 0, cost: 115, description: "อาวุธประจำตัวเฮยซานเหล่ากุ่ย · +27 ATK · +30 Max HP · +30 ปราณ", iconUrl: "/assets/equipment/spirit_petal_fan.png", canonStatus: "PROPOSED" },
    { slug: "elder_alchemy_staff", nameTh: "ไม้เท้าโอสถวิญญาณ", slot: "weapon", rarity: "วิญญาณ", realmSlug: "immortal", color: "#fb923c", atk: 22, maxHp: 40, maxSp: 45, crit: 0.06, dmgRed: 0, cost: 100, description: "อาวุธประจำตัวผู้อาวุโสจ้าวเหยียน · +22 ATK · +40 Max HP · +45 ปราณ", iconUrl: "/assets/equipment/elder_alchemy_staff.png", canonStatus: "PROPOSED" },
    { slug: "bagua_taoist_boots", nameTh: "รองเท้านักพรตแปดทิศ", slot: "boots", rarity: "วิญญาณ", realmSlug: "immortal", color: "#facc15", atk: 4, maxHp: 35, maxSp: 25, crit: 0.05, dmgRed: 0.03, cost: 65, description: "รองเท้าประจำตัวซ่งเหริน · +35 Max HP · +25 ปราณ · +5% คริ", iconUrl: "/assets/equipment/bagua_taoist_boots.png", canonStatus: "PROPOSED" },
    { slug: "crimson_blossom_boots", nameTh: "รองเท้าปักลายบุปผา", slot: "boots", rarity: "เซียน", realmSlug: "immortal", color: "#f43f5e", atk: 6, maxHp: 45, maxSp: 20, crit: 0.06, dmgRed: 0.03, cost: 85, description: "รองเท้าประจำตัวเฮยซานเหล่ากุ่ย · +6 ATK · +45 Max HP · +6% คริ", iconUrl: "/assets/equipment/crimson_blossom_boots.png", canonStatus: "PROPOSED" },
    { slug: "alchemy_hall_boots", nameTh: "รองเท้าศิลาหอโอสถ", slot: "boots", rarity: "วิญญาณ", realmSlug: "immortal", color: "#4ade80", atk: 2, maxHp: 50, maxSp: 30, crit: 0.03, dmgRed: 0.04, cost: 75, description: "รองเท้าประจำตัวผู้อาวุโสจ้าวเหยียน · +50 Max HP · +30 ปราณ · ลดดาเมจ 4%", iconUrl: "/assets/equipment/alchemy_hall_boots.png", canonStatus: "PROPOSED" },
  ];

  for (const eq of equipments) {
    await prisma.equipment.upsert({
      where: { slug: eq.slug },
      update: eq,
      create: eq,
    });
  }

  // 4. Heavenly Rules C-001 .. C-022
  const rules = [
    { code: "C-001", title: "จักรวาล", category: "CANON", status: "PRESERVED", progressPct: 100, description: "ชื่อจักรวาล 《มหาแดนพันภพ》", evidenceRef: "Maha_Dan_Panpaph_AI_Handoff_v1.2.md" },
    { code: "C-002", title: "ชื่อผลงาน", category: "CANON", status: "PRESERVED", progressPct: 100, description: "《มหาแดนพันภพ: ผนึกกระบี่สะบั้นสวรรค์》", evidenceRef: "Maha_Dan_Panpaph_AI_Handoff_v1.2.md" },
    { code: "C-003", title: "ปรัชญาหลัก", category: "CANON", status: "PRESERVED", progressPct: 100, description: "逆天改命 — การท้าทายชะตากรรมและเปลี่ยนแปลงลิขิตฟ้า", evidenceRef: "Maha_Dan_Panpaph_AI_Handoff_v1.2.md" },
    { code: "C-004", title: "ภพภูมิหลัก", category: "CANON", status: "PRESERVED", progressPct: 100, description: "มีสี่ภพภูมิ ได้แก่ เทพ 神, เซียน 仙, มาร 魔 และมนุษย์ 人", evidenceRef: "Maha_Dan_Panpaph_AI_Handoff_v1.2.md" },
    { code: "C-005", title: "ตัวเอก", category: "CANON", status: "PRESERVED", progressPct: 100, description: "เฉินซีเป็นมนุษย์ไร้รากวิญญาณ", evidenceRef: "hero_data.gd / Character Bible" },
    { code: "C-006", title: "อาวุธหลัก", category: "CANON", status: "PRESERVED", progressPct: 100, description: "กระบี่หักสะบั้นสวรรค์", evidenceRef: "hero_data.gd" },
    { code: "C-007", title: "เอฟเฟกต์กระบี่", category: "CANON", status: "PRESERVED", progressPct: 100, description: "เมื่อเฉินซีใช้พลัง จะมีประกายปราณโลหิตสีแดงชาด", evidenceRef: "assets/heroes/chen_xi" },
    { code: "C-008", title: "ตัวละครเซียน", category: "CANON", status: "PRESERVED", progressPct: 100, description: "ไป๋เยว่หลิงเป็นเซียนหญิง มีชุดขาวเงิน ขลิบหยกคราม กระบี่บินผลึกหยกและไอเกล็ดหิมะ", evidenceRef: "assets/heroes/bai_yueling" },
    { code: "C-009", title: "ตัวละครเซียนฝึกหัด", category: "CANON", status: "PRESERVED", progressPct: 100, description: "ซ่งเหรินเป็นเซียนฝึกหัด สวมชุดสีฟ้าครามและขาวขุ่น ใช้ผ้ายันต์สีเหลืองมัสตาร์ดสลักหมึกแดง", evidenceRef: "assets/heroes/song_ren" },
    { code: "C-010", title: "ตัวละครมาร", category: "CANON", status: "PRESERVED", progressPct: 100, description: "เยี่ยซางเยี่ยเป็นองค์ชายเผ่ามาร สวมเกราะทมิฬขลิบทองแดง มีชายผ้าสีม่วงเข้ม โซ่หนามโลหิตและไอเพลิงดำ", evidenceRef: "assets/heroes/ye_shangye" },
    { code: "C-011", title: "ตัวละครเทพ", category: "CANON", status: "PRESERVED", progressPct: 100, description: "เทวราชอวี่หานเป็นตัวละครฝ่ายเทพ สวมเกราะทองคำสลักลายมังกร มีวงแหวนทองคำด้านหลังและหอกอัสนีสุริยัน", evidenceRef: "assets/heroes/yu_han" },
    { code: "C-012", title: "สัญลักษณ์จักรวาล", category: "CANON", status: "PRESERVED", progressPct: 90, description: "มีวงล้อชะตากรรมสวรรค์", evidenceRef: "Maha_Dan_Panpaph_AI_Handoff_v1.2.md" },
    { code: "C-013", title: "วัตถุอาคม", category: "CANON", status: "PRESERVED", progressPct: 90, description: "มีเตากลืนชีวาที่ใช้เกี่ยวข้องกับการหลอมโอสถต่ออายุขัยโดยอาศัยพลังชีวิต/วิญญาณมนุษย์", evidenceRef: "chapter_data.gd" },
    { code: "C-014", title: "ผู้อาวุโส", category: "CANON", status: "PRESERVED", progressPct: 95, description: "ผู้อาวุโสจ้าวเหยียนเกี่ยวข้องกับเตากลืนชีวา", evidenceRef: "assets/heroes/zhao_yan" },
    { code: "C-015", title: "เหตุการณ์ Chapter 2", category: "CANON", status: "PRESERVED", progressPct: 85, description: "เฉินซีและไป๋เยว่หลิงค้นพบความจริงใต้หอโอสถเกี่ยวกับเตากลืนชีวาที่สูบวิญญาณมนุษย์โดยมีผู้อาวุโสจ้าวเหยียนเกี่ยวข้อง", evidenceRef: "chapter_data.gd" },
    { code: "C-016", title: "เหตุการณ์ Chapter 3", category: "CANON", status: "PRESERVED", progressPct: 85, description: "การเผชิญหน้าครั้งแรกในรอยแยกแดนมารระหว่างเฉินซี ไป๋เยว่หลิง และเยี่ยซางเยี่ย", evidenceRef: "chapter_data.gd" },
    { code: "C-017", title: "อัตลักษณ์ภาพ", category: "CANON", status: "PRESERVED", progressPct: 100, description: "Chinese Xianxia Dark Fantasy ผสม 2D Retro Pixel Art และองค์ประกอบศิลปะหมึกจีน", evidenceRef: "maha-dan-morta" },
    { code: "C-018", title: "Separate Dimensional Realms", category: "NEW_CANON", status: "APPROVED", progressPct: 80, description: "สี่ภพภูมิหลักเป็นมิติที่แยกจากกัน แต่ละภพมีโครงสร้างมิติของตนเอง", evidenceRef: "Approved 2026-11-02" },
    { code: "C-019", title: "Four-Realm Co-Creation", category: "NEW_CANON", status: "APPROVED", progressPct: 75, description: "วงล้อชะตากรรมสวรรค์ถูกสร้างขึ้นจากความร่วมมือของทั้งสี่ภพ ไม่มีภพใดเป็นผู้สร้างแต่ฝ่ายเดียว", evidenceRef: "Approved 2026-11-02" },
    { code: "C-020", title: "Destiny Wheel Core Fragment", category: "NEW_CANON", status: "APPROVED", progressPct: 75, description: "กระบี่หักสะบั้นสวรรค์มีต้นกำเนิดจากเศษแกนกลางของวงล้อชะตากรรมสวรรค์", evidenceRef: "Approved 2026-11-02" },
    { code: "C-021", title: "Naturally Unrooted Chen Xi", category: "NEW_CANON", status: "APPROVED", progressPct: 100, description: "เฉินซีเป็นมนุษย์ที่เกิดมาโดยไม่มีรากวิญญาณ ไม่ใช่การถูกผนึกหรือสูญเสียรากวิญญาณภายหลัง", evidenceRef: "Approved 2026-11-02" },
    { code: "C-022", title: "New Heavenly Order", category: "NEW_CANON", status: "APPROVED", progressPct: 70, description: "เป้าหมายปลายทางของเรื่องคือการสร้างกฎสวรรค์ใหม่ ไม่ใช่เพียงทำลายวงล้อและปล่อยให้จักรวาลล่มสลาย", evidenceRef: "Approved 2026-11-02" },
    { code: "C-023", title: "Canonical Ten-Act Campaign & Realm Flow", category: "NEW_CANON", status: "APPROVED", progressPct: 100, description: "โครงสร้างการดำเนินเรื่อง 10 บท (บทที่ 1–10) เชื่อมโยงสี่ภพภูมิผ่านประตูภพและรอยแยกมิติตามกฎ C-018 โดยกำหนดพื้นที่หลักและบอสประจำบทอย่างเป็นทางการ (World Bible v1.3)", evidenceRef: "Approved 2026-11-26 · LOG-002 / World Bible v1.3" },
  ];

  for (const rl of rules) {
    await prisma.heavenlyRule.upsert({
      where: { code: rl.code },
      update: rl,
      create: rl,
    });
  }

  // 5. Story Chapters from STORY_FOR_AI_STUDIO.md
  let storyMd = "";
  const storyPath = path.resolve(process.cwd(), "../STORY_FOR_AI_STUDIO.md");
  if (fs.existsSync(storyPath)) {
    storyMd = fs.readFileSync(storyPath, "utf8");
  }

  await prisma.storyChapter.upsert({
    where: { chapterNumber: 1 },
    update: {
      title: "ปฐมบท: เรื่องราวและสถาปัตยกรรม 《มหาแดนพันภพ》",
      subtitle: "บันทึกจักรวาลและพัฒนาการจาก STORY_FOR_AI_STUDIO.md",
      contentMd:
        storyMd ||
        "เฉินซี มนุษย์ไร้รากวิญญาณผู้ถือกระบี่หักสะบั้นสวรรค์ เริ่มต้นการเดินทางท้าทายชะตากรรม 逆天改命",
      canonStatus: "CANON",
    },
    create: {
      chapterNumber: 1,
      title: "ปฐมบท: เรื่องราวและสถาปัตยกรรม 《มหาแดนพันภพ》",
      subtitle: "บันทึกจักรวาลและพัฒนาการจาก STORY_FOR_AI_STUDIO.md",
      contentMd:
        storyMd ||
        "เฉินซี มนุษย์ไร้รากวิญญาณผู้ถือกระบี่หักสะบั้นสวรรค์ เริ่มต้นการเดินทางท้าทายชะตากรรม 逆天改命",
      canonStatus: "CANON",
    },
  });

  // 6. Monsters & Bosses (5 initial from monster_data.gd)
  const monsters = [
    { slug: "boss_demon_general", nameTh: "แม่ทัพอสูรดาบต้องสาป", title: "บอสประจำบท", tier: "boss", realmSlug: "demon", maxHp: 950, atk: 28, description: "แม่ทัพอสูรผู้ถือดาบต้องสาป พลังโจมตีรุนแรงและระยะกว้าง", spriteUrl: "/assets/monsters/boss_demon_general.png", sheetUrl: "/assets/sheets/boss_ch1_sheet.png", canonStatus: "PROPOSED" },
    { slug: "boss_moon_demon", nameTh: "จอมมารจันทราทมิฬ", title: "บอสแดนมาร", tier: "boss", realmSlug: "demon", maxHp: 880, atk: 32, description: "จอมมารแห่งรอยแยกจันทราทมิฬ ใช้เวทเงาและพลังวิญญาณ", spriteUrl: "/assets/monsters/boss_moon_demon.png", sheetUrl: "", canonStatus: "PROPOSED" },
    { slug: "jade_golem", nameTh: "โกเลมหยกต้องสาป", title: "ผู้พิทักษ์หอโอสถ", tier: "miniboss", realmSlug: "immortal", maxHp: 220, atk: 22, description: "หุ่นศิลาหยกต้องสาปที่เฝ้าทางเดินใต้หอโอสถ", spriteUrl: "/assets/monsters/jade_golem.png", sheetUrl: "", canonStatus: "PROPOSED" },
    { slug: "shadow_cultist", nameTh: "มารดาบเงา", title: "สมุนเผ่ามาร", tier: "mob", realmSlug: "demon", maxHp: 100, atk: 14, description: "นักรบดาบเงาเคลื่อนที่ไว โจมตีประชิด", spriteUrl: "/assets/monsters/shadow_cultist.png", sheetUrl: "", canonStatus: "PROPOSED" },
    { slug: "shadow_hound", nameTh: "อสูรหมาป่าทมิฬ", title: "สัตว์อสูรลาดตระเวน", tier: "mob", realmSlug: "demon", maxHp: 80, atk: 12, description: "อสูรหมาป่าทมิฬความเร็วสูง ไล่ล่าผู้บุกรุกรอยแยก", spriteUrl: "/assets/monsters/shadow_hound.png", sheetUrl: "", canonStatus: "PROPOSED" },
  ];

  for (const m of monsters) {
    await prisma.monster.upsert({
      where: { slug: m.slug },
      update: m,
      create: m,
    });
  }

  // 7. Concept Sheets (แผ่นออกแบบเต็มใบ แยกจาก Portrait/Sprite)
  const sheets = [
    { slug: "bai_yueling_sheet", title: "แผ่นออกแบบ: ไป๋เยว่หลิง เซียนหญิงน้ำแข็ง", category: "character", characterSlug: "bai_yueling", imageUrl: "/assets/sheets/bai_yueling_sheet.png", description: "ชีตอ้างอิง C-008 พื้นน้ำเงิน แสดงชุดขาวเงินขลิบหยกคราม ท่าเคลื่อนไหว ท่ากระบี่ สีหน้า และชุดต่าง ๆ ใช้อ้างอิงรูปลักษณ์ของไป๋เยว่หลิงในการสร้างตัวละคร", canonStatus: "CANON" },
    { slug: "song_ren_sheet", title: "แผ่นออกแบบ: ซ่งเหริน นักปรุงยันต์แห่งแดนเซียน", category: "character", characterSlug: "song_ren", imageUrl: "/assets/sheets/song_ren_sheet.png", description: "ชีตตัวละครซ่งเหริน ชุดฟ้าครามและผ้ายันต์เหลืองมัสตาร์ด (C-009)", canonStatus: "CANON" },
    { slug: "ye_shangye_sheet", title: "แผ่นออกแบบ: เยี่ยซางเยี่ย คัมภีร์จอมมารแห่งแดนมาร", category: "character", characterSlug: "ye_shangye", imageUrl: "/assets/sheets/ye_shangye_sheet.png", description: "แผ่นออกแบบตัวละครเยี่ยซางเยี่ย เกราะทมิฬขลิบทองแดงและโซ่หนามโลหิต (C-010)", canonStatus: "CANON" },
    { slug: "boss_ch1_sheet", title: "แผ่นออกแบบ: บอสประจำบทที่ 1", category: "boss", characterSlug: "", imageUrl: "/assets/sheets/boss_ch1_sheet.png", description: "สไปรต์ชีตบอสประจำบทที่ 1 จากเอนจิน maha-dan-morta", canonStatus: "PROPOSED" },
  ];

  for (const s of sheets) {
    await prisma.conceptSheet.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    });
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
