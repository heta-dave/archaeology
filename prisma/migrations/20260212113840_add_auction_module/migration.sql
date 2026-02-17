/*
  Warnings:

  - You are about to drop the column `timestamp` on the `Bid` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Artifact" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "creator" TEXT,
    "year" INTEGER,
    "imageUrl" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "ownerId" TEXT NOT NULL,
    "medium" TEXT,
    "dimensions" TEXT,
    "provenance" TEXT,
    "conditionReport" TEXT,
    "storageEnv" TEXT,
    "expertNotes" TEXT,
    "currentBid" REAL,
    "lastSalePrice" REAL,
    "currentValuation" REAL,
    "auctionStart" DATETIME,
    "auctionEnd" DATETIME,
    "minBid" REAL,
    "isAuctionActive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Artifact_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Artifact" ("conditionReport", "createdAt", "creator", "currentBid", "currentValuation", "description", "dimensions", "expertNotes", "id", "imageUrl", "lastSalePrice", "medium", "ownerId", "provenance", "status", "storageEnv", "title", "updatedAt", "year") SELECT "conditionReport", "createdAt", "creator", "currentBid", "currentValuation", "description", "dimensions", "expertNotes", "id", "imageUrl", "lastSalePrice", "medium", "ownerId", "provenance", "status", "storageEnv", "title", "updatedAt", "year" FROM "Artifact";
DROP TABLE "Artifact";
ALTER TABLE "new_Artifact" RENAME TO "Artifact";
CREATE TABLE "new_Bid" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "amount" REAL NOT NULL,
    "bidTime" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "bidderId" TEXT NOT NULL,
    "artifactId" TEXT NOT NULL,
    CONSTRAINT "Bid_bidderId_fkey" FOREIGN KEY ("bidderId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Bid_artifactId_fkey" FOREIGN KEY ("artifactId") REFERENCES "Artifact" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Bid" ("amount", "artifactId", "bidderId", "id") SELECT "amount", "artifactId", "bidderId", "id" FROM "Bid";
DROP TABLE "Bid";
ALTER TABLE "new_Bid" RENAME TO "Bid";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
