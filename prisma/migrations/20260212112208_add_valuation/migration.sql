-- AlterTable
ALTER TABLE "Artifact" ADD COLUMN "currentValuation" REAL;
ALTER TABLE "Artifact" ADD COLUMN "lastSalePrice" REAL;

-- CreateTable
CREATE TABLE "Valuation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "amount" REAL NOT NULL,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reason" TEXT NOT NULL,
    "artifactId" TEXT NOT NULL,
    CONSTRAINT "Valuation_artifactId_fkey" FOREIGN KEY ("artifactId") REFERENCES "Artifact" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
