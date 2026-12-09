import { z } from "zod";

export const CanonStatusEnum = z.enum(["CANON", "PROPOSED", "UNRESOLVED"]);
export const SlotEnum = z.enum(["weapon", "armor", "boots", "relic"]);
export const SkillKeyEnum = z.enum(["Q", "E", "R", "PASSIVE"]);
export const RuleStatusEnum = z.enum(["PRESERVED", "APPROVED", "PROPOSED", "UNRESOLVED"]);

export const EquipmentInputSchema = z.object({
  slug: z.string().min(2).regex(/^[a-z0-9_]+$/),
  nameTh: z.string().min(1),
  slot: SlotEnum,
  rarity: z.string().min(1),
  realmSlug: z.string().min(1),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#962D2D"),
  atk: z.coerce.number().int().min(0).default(0),
  maxHp: z.coerce.number().int().min(0).default(0),
  maxSp: z.coerce.number().int().min(0).default(0),
  crit: z.coerce.number().min(0).max(1).default(0),
  dmgRed: z.coerce.number().min(0).max(1).default(0),
  cost: z.coerce.number().int().min(0).default(0),
  description: z.string().min(1),
  iconUrl: z.string().min(1).default("/assets/equipment/sword_default.png"),
  canonStatus: CanonStatusEnum.default("PROPOSED"),
});

export const SkillInputSchema = z.object({
  characterId: z.string().min(1),
  keyBind: SkillKeyEnum,
  nameTh: z.string().min(1),
  spCost: z.coerce.number().int().min(0).default(0),
  cooldown: z.coerce.number().min(0).default(0),
  element: z.string().min(1).default("ปราณ"),
  description: z.string().min(1),
  vfxUrl: z.string().default(""),
  canonStatus: CanonStatusEnum.default("PROPOSED"),
});

export const CharacterUpdateSchema = z.object({
  nameTh: z.string().min(1).optional(),
  title: z.string().min(1).optional(),
  canonStatus: CanonStatusEnum.optional(),
  maxHp: z.coerce.number().int().min(1).optional(),
  maxSp: z.coerce.number().int().min(0).optional(),
  atk: z.coerce.number().int().min(0).optional(),
  crit: z.coerce.number().min(0).max(1).optional(),
  portraitUrl: z.string().min(1).optional(),
  spriteUrl: z.string().min(1).optional(),
  loreSummary: z.string().optional(),
  canonNotes: z.string().optional(),
});

export const HeavenlyRuleUpdateSchema = z.object({
  title: z.string().min(1).optional(),
  status: RuleStatusEnum.optional(),
  progressPct: z.coerce.number().int().min(0).max(100).optional(),
  description: z.string().min(1).optional(),
  evidenceRef: z.string().optional(),
});

export const SyncRequestSchema = z.object({
  targets: z.array(z.string().min(1)).min(1),
});

export const ConceptSheetCategoryEnum = z.enum(["character", "monster", "boss", "world"]);
export const MonsterTierEnum = z.enum(["mob", "miniboss", "boss"]);

export const ConceptSheetInputSchema = z.object({
  slug: z.string().min(2).regex(/^[a-z0-9_]+$/),
  title: z.string().min(1),
  category: ConceptSheetCategoryEnum.default("character"),
  characterSlug: z.string().default(""),
  imageUrl: z.string().min(1),
  description: z.string().default(""),
  canonStatus: CanonStatusEnum.default("PROPOSED"),
});

export const MonsterInputSchema = z.object({
  slug: z.string().min(2).regex(/^[a-z0-9_]+$/),
  nameTh: z.string().min(1),
  title: z.string().default(""),
  tier: MonsterTierEnum.default("mob"),
  realmSlug: z.string().min(1).default("demon"),
  maxHp: z.coerce.number().int().min(1).default(100),
  atk: z.coerce.number().int().min(0).default(15),
  description: z.string().default(""),
  spriteUrl: z.string().min(1),
  sheetUrl: z.string().default(""),
  canonStatus: CanonStatusEnum.default("PROPOSED"),
});

export const AiActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("upsert_equipment"),
    summary: z.string(),
    payload: EquipmentInputSchema,
  }),
  z.object({
    action: z.literal("upsert_skill"),
    summary: z.string(),
    payload: SkillInputSchema,
  }),
  z.object({
    action: z.literal("update_rule"),
    summary: z.string(),
    code: z.string().regex(/^C-\d{3}$/),
    payload: HeavenlyRuleUpdateSchema,
  }),
  z.object({
    action: z.literal("answer_only"),
    summary: z.string(),
    reply: z.string(),
  }),
]);
