/*
  Warnings:

  - Added the required column `endDate` to the `InsurancePolicy` table without a default value. This is not possible if the table is not empty.
  - Added the required column `policyNumber` to the `InsurancePolicy` table without a default value. This is not possible if the table is not empty.
  - Added the required column `riskCategory` to the `InsurancePolicy` table without a default value. This is not possible if the table is not empty.
  - Added the required column `startDate` to the `InsurancePolicy` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_InsurancePolicy" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "policyNumber" TEXT NOT NULL,
    "coverageAmount" REAL NOT NULL,
    "premium" REAL NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "riskCategory" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "insurerId" TEXT NOT NULL,
    "artifactId" TEXT NOT NULL,
    CONSTRAINT "InsurancePolicy_insurerId_fkey" FOREIGN KEY ("insurerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "InsurancePolicy_artifactId_fkey" FOREIGN KEY ("artifactId") REFERENCES "Artifact" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_InsurancePolicy" ("artifactId", "coverageAmount", "id", "insurerId", "premium", "status") SELECT "artifactId", "coverageAmount", "id", "insurerId", "premium", "status" FROM "InsurancePolicy";
DROP TABLE "InsurancePolicy";
ALTER TABLE "new_InsurancePolicy" RENAME TO "InsurancePolicy";
CREATE UNIQUE INDEX "InsurancePolicy_policyNumber_key" ON "InsurancePolicy"("policyNumber");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
