-- CreateTable
CREATE TABLE "Realm" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nameTh" TEXT NOT NULL,
    "nameZh" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "setBonusName" TEXT NOT NULL,
    "setBonusDesc" TEXT NOT NULL,
    "setBonusStats" JSONB NOT NULL,
    "color" TEXT NOT NULL DEFAULT '#962D2D',
    "imageUrl" TEXT NOT NULL DEFAULT '/assets/env/floor_slate.png',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Realm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Character" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nameTh" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "altName" TEXT NOT NULL DEFAULT '',
    "realmSlug" TEXT NOT NULL,
    "canonStatus" TEXT NOT NULL DEFAULT 'CANON',
    "maxHp" INTEGER NOT NULL,
    "maxSp" INTEGER NOT NULL,
    "speed" DOUBLE PRECISION NOT NULL,
    "atk" INTEGER NOT NULL,
    "crit" DOUBLE PRECISION NOT NULL,
    "range" DOUBLE PRECISION NOT NULL,
    "isRanged" BOOLEAN NOT NULL DEFAULT false,
    "accentColor" TEXT NOT NULL DEFAULT '#962D2D',
    "portraitUrl" TEXT NOT NULL,
    "spriteUrl" TEXT NOT NULL,
    "loreSummary" TEXT NOT NULL,
    "canonNotes" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Character_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Skill" (
    "id" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "keyBind" TEXT NOT NULL,
    "nameTh" TEXT NOT NULL,
    "spCost" INTEGER NOT NULL DEFAULT 0,
    "cooldown" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "element" TEXT NOT NULL DEFAULT 'ปราณ',
    "description" TEXT NOT NULL,
    "vfxUrl" TEXT NOT NULL DEFAULT '',
    "canonStatus" TEXT NOT NULL DEFAULT 'PROPOSED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Equipment" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nameTh" TEXT NOT NULL,
    "slot" TEXT NOT NULL,
    "rarity" TEXT NOT NULL DEFAULT 'วิญญาณ',
    "realmSlug" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT '#962D2D',
    "atk" INTEGER NOT NULL DEFAULT 0,
    "maxHp" INTEGER NOT NULL DEFAULT 0,
    "maxSp" INTEGER NOT NULL DEFAULT 0,
    "crit" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "dmgRed" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cost" INTEGER NOT NULL DEFAULT 0,
    "description" TEXT NOT NULL,
    "iconUrl" TEXT NOT NULL,
    "canonStatus" TEXT NOT NULL DEFAULT 'PROPOSED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Equipment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HeavenlyRule" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'CANON',
    "status" TEXT NOT NULL DEFAULT 'PRESERVED',
    "progressPct" INTEGER NOT NULL DEFAULT 100,
    "description" TEXT NOT NULL,
    "evidenceRef" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HeavenlyRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoryChapter" (
    "id" TEXT NOT NULL,
    "chapterNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL DEFAULT '',
    "contentMd" TEXT NOT NULL,
    "canonStatus" TEXT NOT NULL DEFAULT 'CANON',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StoryChapter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SyncLog" (
    "id" TEXT NOT NULL,
    "targetProject" TEXT NOT NULL,
    "exportedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "summary" TEXT NOT NULL,
    "diffSnapshot" TEXT NOT NULL,

    CONSTRAINT "SyncLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Realm_slug_key" ON "Realm"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Character_slug_key" ON "Character"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Skill_characterId_keyBind_key" ON "Skill"("characterId", "keyBind");

-- CreateIndex
CREATE UNIQUE INDEX "Equipment_slug_key" ON "Equipment"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "HeavenlyRule_code_key" ON "HeavenlyRule"("code");

-- CreateIndex
CREATE UNIQUE INDEX "StoryChapter_chapterNumber_key" ON "StoryChapter"("chapterNumber");

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_realmSlug_fkey" FOREIGN KEY ("realmSlug") REFERENCES "Realm"("slug") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Skill" ADD CONSTRAINT "Skill_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Equipment" ADD CONSTRAINT "Equipment_realmSlug_fkey" FOREIGN KEY ("realmSlug") REFERENCES "Realm"("slug") ON DELETE RESTRICT ON UPDATE CASCADE;
