/*
  Warnings:

  - A unique constraint covering the columns `[referenceCode]` on the table `Audit` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[referenceCode]` on the table `AuditChecklistItem` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[referenceCode]` on the table `AuditProgramme` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[referenceCode]` on the table `Evidence` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[referenceCode]` on the table `Organization` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[referenceCode]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `Audit` ADD COLUMN `referenceCode` VARCHAR(20) NULL;

-- AlterTable
ALTER TABLE `AuditChecklistItem` ADD COLUMN `referenceCode` VARCHAR(20) NULL;

-- AlterTable
ALTER TABLE `AuditProgramme` ADD COLUMN `referenceCode` VARCHAR(20) NULL;

-- AlterTable
ALTER TABLE `Evidence` ADD COLUMN `referenceCode` VARCHAR(20) NULL;

-- AlterTable
ALTER TABLE `Organization` ADD COLUMN `referenceCode` VARCHAR(20) NULL;

-- AlterTable
ALTER TABLE `User` ADD COLUMN `referenceCode` VARCHAR(20) NULL;

-- CreateTable
CREATE TABLE `ReferenceSequence` (
    `prefix` VARCHAR(10) NOT NULL,
    `nextValue` INTEGER NOT NULL DEFAULT 0,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`prefix`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Backfill readable reference codes for existing records.
-- Keep all existing CUID primary keys unchanged.

UPDATE Organization
JOIN (
    SELECT id, ROW_NUMBER() OVER (ORDER BY createdAt, id) AS rn
    FROM (SELECT id, createdAt FROM Organization) AS source_rows
) AS numbered ON numbered.id = Organization.id
SET Organization.referenceCode = CONCAT('ORG-', LPAD(numbered.rn, GREATEST(6, CHAR_LENGTH(CAST(numbered.rn AS CHAR))), '0'));

UPDATE User
JOIN (
    SELECT id, ROW_NUMBER() OVER (ORDER BY createdAt, id) AS rn
    FROM (SELECT id, createdAt FROM User) AS source_rows
) AS numbered ON numbered.id = User.id
SET User.referenceCode = CONCAT('USR-', LPAD(numbered.rn, GREATEST(6, CHAR_LENGTH(CAST(numbered.rn AS CHAR))), '0'));

UPDATE AuditProgramme
JOIN (
    SELECT id, ROW_NUMBER() OVER (ORDER BY createdAt, id) AS rn
    FROM (SELECT id, createdAt FROM AuditProgramme) AS source_rows
) AS numbered ON numbered.id = AuditProgramme.id
SET AuditProgramme.referenceCode = CONCAT('PRG-', LPAD(numbered.rn, GREATEST(6, CHAR_LENGTH(CAST(numbered.rn AS CHAR))), '0'));

UPDATE Audit
JOIN (
    SELECT id, ROW_NUMBER() OVER (ORDER BY createdAt, id) AS rn
    FROM (SELECT id, createdAt FROM Audit) AS source_rows
) AS numbered ON numbered.id = Audit.id
SET Audit.referenceCode = CONCAT('AUD-', LPAD(numbered.rn, GREATEST(6, CHAR_LENGTH(CAST(numbered.rn AS CHAR))), '0'));

UPDATE AuditChecklistItem
JOIN (
    SELECT id, ROW_NUMBER() OVER (ORDER BY createdAt, id) AS rn
    FROM (SELECT id, createdAt FROM AuditChecklistItem) AS source_rows
) AS numbered ON numbered.id = AuditChecklistItem.id
SET AuditChecklistItem.referenceCode = CONCAT('CHK-', LPAD(numbered.rn, GREATEST(6, CHAR_LENGTH(CAST(numbered.rn AS CHAR))), '0'));

UPDATE Evidence
JOIN (
    SELECT id, ROW_NUMBER() OVER (ORDER BY createdAt, id) AS rn
    FROM (SELECT id, createdAt FROM Evidence) AS source_rows
) AS numbered ON numbered.id = Evidence.id
SET Evidence.referenceCode = CONCAT('EVD-', LPAD(numbered.rn, GREATEST(6, CHAR_LENGTH(CAST(numbered.rn AS CHAR))), '0'));

-- Initialize counters so newly created codes continue after existing records.
INSERT INTO ReferenceSequence (prefix, nextValue, updatedAt)
SELECT 'ORG', COUNT(*), CURRENT_TIMESTAMP(3) FROM Organization;

INSERT INTO ReferenceSequence (prefix, nextValue, updatedAt)
SELECT 'USR', COUNT(*), CURRENT_TIMESTAMP(3) FROM User;

INSERT INTO ReferenceSequence (prefix, nextValue, updatedAt)
SELECT 'PRG', COUNT(*), CURRENT_TIMESTAMP(3) FROM AuditProgramme;

INSERT INTO ReferenceSequence (prefix, nextValue, updatedAt)
SELECT 'AUD', COUNT(*), CURRENT_TIMESTAMP(3) FROM Audit;

INSERT INTO ReferenceSequence (prefix, nextValue, updatedAt)
SELECT 'CHK', COUNT(*), CURRENT_TIMESTAMP(3) FROM AuditChecklistItem;

INSERT INTO ReferenceSequence (prefix, nextValue, updatedAt)
SELECT 'EVD', COUNT(*), CURRENT_TIMESTAMP(3) FROM Evidence;
-- CreateIndex
CREATE UNIQUE INDEX `Audit_referenceCode_key` ON `Audit`(`referenceCode`);

-- CreateIndex
CREATE UNIQUE INDEX `AuditChecklistItem_referenceCode_key` ON `AuditChecklistItem`(`referenceCode`);

-- CreateIndex
CREATE UNIQUE INDEX `AuditProgramme_referenceCode_key` ON `AuditProgramme`(`referenceCode`);

-- CreateIndex
CREATE UNIQUE INDEX `Evidence_referenceCode_key` ON `Evidence`(`referenceCode`);

-- CreateIndex
CREATE UNIQUE INDEX `Organization_referenceCode_key` ON `Organization`(`referenceCode`);

-- CreateIndex
CREATE UNIQUE INDEX `User_referenceCode_key` ON `User`(`referenceCode`);
