/*
  Warnings:

  - Added the required column `authenticityScore` to the `Certificate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `healthScore` to the `Certificate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `qualityGrade` to the `Certificate` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Artifact" ADD COLUMN "expertNotes" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Certificate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "issuedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,
    "authenticityScore" INTEGER NOT NULL,
    "healthScore" INTEGER NOT NULL,
    "qualityGrade" TEXT NOT NULL,
    "verifierId" TEXT NOT NULL,
    "artifactId" TEXT NOT NULL,
    CONSTRAINT "Certificate_verifierId_fkey" FOREIGN KEY ("verifierId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Certificate_artifactId_fkey" FOREIGN KEY ("artifactId") REFERENCES "Artifact" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Certificate" ("artifactId", "id", "issuedAt", "notes", "verifierId") SELECT "artifactId", "id", "issuedAt", "notes", "verifierId" FROM "Certificate";
DROP TABLE "Certificate";
ALTER TABLE "new_Certificate" RENAME TO "Certificate";
CREATE UNIQUE INDEX "Certificate_artifactId_key" ON "Certificate"("artifactId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
