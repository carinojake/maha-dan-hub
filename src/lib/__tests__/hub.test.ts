import { describe, it, expect } from "vitest";
import {
  EquipmentInputSchema,
  SkillInputSchema,
  SyncRequestSchema,
  AiActionSchema,
  ConceptSheetInputSchema,
  MonsterInputSchema,
} from "../schemas";
import { generateDiffForTarget } from "../sync";
import { verifyBearerToken } from "../auth";

describe("Master Hub Zod Schemas", () => {
  it("validates a valid equipment payload", () => {
    const res = EquipmentInputSchema.safeParse({
      slug: "crimson_broken_sword",
      nameTh: "กระบี่หักปราณโลหิต",
      slot: "weapon",
      rarity: "เซียน",
      realmSlug: "mortal",
      atk: 35,
      crit: 0.15,
      cost: 120,
      description: "อาวุธประจำกายเฉินซี",
    });
    expect(res.success).toBe(true);
  });

  it("rejects invalid slug or negative atk", () => {
    const res = EquipmentInputSchema.safeParse({
      slug: "Invalid Slug!",
      nameTh: "Test",
      slot: "weapon",
      rarity: "เซียน",
      realmSlug: "mortal",
      atk: -5,
      description: "bad",
    });
    expect(res.success).toBe(false);
  });

  it("validates a valid skill payload", () => {
    const res = SkillInputSchema.safeParse({
      characterId: "char_123",
      keyBind: "Q",
      nameTh: "คมกระบี่หักผ่าเงา",
      spCost: 18,
      cooldown: 4,
      element: "โลหิต",
      description: "ฟาดฟันคมกระบี่หัก",
    });
    expect(res.success).toBe(true);
  });

  it("validates sync targets array", () => {
    expect(SyncRequestSchema.safeParse({ targets: ["maha-dan-morta"] }).success).toBe(true);
    expect(SyncRequestSchema.safeParse({ targets: [] }).success).toBe(false);
  });

  it("validates AI proposed action schema", () => {
    const res = AiActionSchema.safeParse({
      action: "update_rule",
      summary: "Update C-022 to 85%",
      code: "C-022",
      payload: { progressPct: 85 },
    });
    expect(res.success).toBe(true);
  });

  it("validates ConceptSheet and Monster schemas", () => {
    expect(
      ConceptSheetInputSchema.safeParse({
        slug: "chen_xi_sheet",
        title: "แผ่นออกแบบเฉินซี",
        category: "character",
        characterSlug: "chen_xi",
        imageUrl: "/assets/sheets/chen_xi_sheet.png",
      }).success
    ).toBe(true);
    expect(
      MonsterInputSchema.safeParse({
        slug: "boss_ch1",
        nameTh: "แม่ทัพอสูร",
        tier: "boss",
        maxHp: 950,
        atk: 28,
        spriteUrl: "/assets/monsters/boss_ch1.png",
      }).success
    ).toBe(true);
  });
});

describe("Scoped AI Bearer Token Auth", () => {
  const TOKENS = "tok_rw:chatgpt:read,upload,write;tok_ro:aistudio:read";

  it("allows valid token with required scope", () => {
    const res = verifyBearerToken("Bearer tok_rw", "write", TOKENS);
    expect(res.authorized).toBe(true);
    expect(res.actor).toBe("chatgpt");
  });

  it("denies valid token lacking required scope", () => {
    const res = verifyBearerToken("Bearer tok_ro", "write", TOKENS);
    expect(res.authorized).toBe(false);
    expect(res.actor).toBe("aistudio");
  });

  it("denies invalid or missing token", () => {
    expect(verifyBearerToken("Bearer wrong", "read", TOKENS).authorized).toBe(false);
    expect(verifyBearerToken(null, "read", TOKENS).authorized).toBe(false);
  });
});

describe("Diff-Preview Sync Engine", () => {
  it("generates a unified diff patch for an existing target project", () => {
    const preview = generateDiffForTarget("maha-dan-morta", JSON.stringify({ test: true }, null, 2));
    expect(preview.targetId).toBe("maha-dan-morta");
    expect(preview.projectExists).toBe(true);
    expect(preview.patch).toContain("maha-dan-morta/data/master_sync.json");
  });

  it("throws on unknown target project", () => {
    expect(() => generateDiffForTarget("unknown-repo", "{}")).toThrow();
  });
});
