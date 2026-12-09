import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AiActionSchema } from "@/lib/schemas";

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "ยังไม่ได้ตั้งค่า GEMINI_API_KEY ในไฟล์ .env (maha-dan-hub/.env) กรุณาใส่ API Key ก่อนใช้งานผู้ช่วย AI",
      },
      { status: 400 }
    );
  }

  try {
    const { prompt } = (await req.json()) as { prompt?: string };
    if (!prompt || !prompt.trim()) {
      return NextResponse.json({ error: "กรุณาพิมพ์คำสั่ง" }, { status: 400 });
    }

    const [characters, rules, equipments] = await Promise.all([
      prisma.character.findMany({ select: { id: true, slug: true, nameTh: true, realmSlug: true } }),
      prisma.heavenlyRule.findMany({ select: { id: true, code: true, title: true, status: true, progressPct: true } }),
      prisma.equipment.findMany({ select: { slug: true, nameTh: true, slot: true, realmSlug: true } }),
    ]);

    const systemInstruction = `คุณคือ "น้องฟ้า" ผู้ช่วย AI ประจำเว็บแม่ 《มหาแดนพันภพ: ผนึกกระบี่สะบั้นสวรรค์》
หน้าที่: แปลงคำสั่งของพี่แจ็คเป็น JSON Action เดียวตาม Schema ด้านล่างอย่างเคร่งครัด

บริบทฐานข้อมูลปัจจุบัน:
- ตัวละคร (ใช้ id สำหรับ characterId): ${JSON.stringify(characters)}
- กฎสวรรค์: ${JSON.stringify(rules)}
- อุปกรณ์ที่มีอยู่: ${JSON.stringify(equipments)}
- realmSlug ที่ใช้ได้: "mortal", "immortal", "demon", "divine"
- slot ที่ใช้ได้: "weapon", "armor", "boots", "relic"
- keyBind ที่ใช้ได้: "Q", "E", "R", "PASSIVE"

รูปแบบ JSON ที่ต้องตอบ (เลือก 1 action):
1) เพิ่ม/แก้อุปกรณ์:
{ "action": "upsert_equipment", "summary": "...", "payload": { "slug": "snake_case_en", "nameTh": "...", "slot": "weapon|armor|boots|relic", "rarity": "ธรรมดา|วิญญาณ|เซียน", "realmSlug": "mortal|immortal|demon|divine", "color": "#962D2D", "atk": 0, "maxHp": 0, "maxSp": 0, "crit": 0.0, "dmgRed": 0.0, "cost": 0, "description": "...", "iconUrl": "/assets/equipment/sword_default.png", "canonStatus": "PROPOSED" } }
2) เพิ่ม/แก้สกิล:
{ "action": "upsert_skill", "summary": "...", "payload": { "characterId": "...", "keyBind": "Q|E|R|PASSIVE", "nameTh": "...", "spCost": 18, "cooldown": 4, "element": "...", "description": "...", "vfxUrl": "", "canonStatus": "PROPOSED" } }
3) อัปเดตกฎสวรรค์:
{ "action": "update_rule", "summary": "...", "code": "C-022", "payload": { "status": "PRESERVED|APPROVED|PROPOSED|UNRESOLVED", "progressPct": 85 } }
4) ตอบคำถามทั่วไป:
{ "action": "answer_only", "summary": "ตอบคำถาม", "reply": "..." }`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return NextResponse.json({ error: `Gemini API Error: ${errText}` }, { status: 502 });
    }

    const geminiData = await geminiRes.json();
    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json({ error: "ไม่ได้รับคำตอบจาก Gemini" }, { status: 502 });
    }

    const parsedJson = JSON.parse(rawText);
    const validated = AiActionSchema.safeParse(parsedJson);
    if (!validated.success) {
      return NextResponse.json(
        { error: "รูปแบบข้อมูลจาก AI ไม่ตรง Schema", detail: validated.error.flatten(), raw: parsedJson },
        { status: 422 }
      );
    }

    return NextResponse.json({ proposal: validated.data });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
