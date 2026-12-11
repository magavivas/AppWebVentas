-- CreateTable
CREATE TABLE "home_banner" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "title" VARCHAR(80) NOT NULL,
    "linkText" VARCHAR(40) NOT NULL,
    "linkTarget" TEXT NOT NULL,
    "imagePath" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "home_banner_pkey" PRIMARY KEY ("id")
);

-- Hand-written: a single record, closed to the Supabase public API
ALTER TABLE "home_banner" ADD CONSTRAINT "home_banner_single_row" CHECK ("id" = 1);
ALTER TABLE "home_banner" ENABLE ROW LEVEL SECURITY;
