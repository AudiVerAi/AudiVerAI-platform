/*
  Warnings:

  - A unique constraint covering the columns `[id,organizationId]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateTable
CREATE TABLE `AuditProgramme` (
    `id` VARCHAR(30) NOT NULL,
    `organizationId` VARCHAR(30) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `objectives` TEXT NULL,
    `periodStart` DATE NOT NULL,
    `periodEnd` DATE NOT NULL,
    `managerUserId` VARCHAR(30) NULL,
    `status` ENUM('DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    `version` INTEGER NOT NULL DEFAULT 1,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `AuditProgramme_organizationId_status_idx`(`organizationId`, `status`),
    INDEX `AuditProgramme_organizationId_periodStart_periodEnd_idx`(`organizationId`, `periodStart`, `periodEnd`),
    UNIQUE INDEX `AuditProgramme_id_organizationId_key`(`id`, `organizationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProgrammeCoverage` (
    `id` VARCHAR(30) NOT NULL,
    `organizationId` VARCHAR(30) NOT NULL,
    `programmeId` VARCHAR(30) NOT NULL,
    `process` VARCHAR(191) NULL,
    `function` VARCHAR(191) NULL,
    `site` VARCHAR(191) NULL,
    `riskContext` TEXT NULL,
    `coverageRationale` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `ProgrammeCoverage_organizationId_programmeId_idx`(`organizationId`, `programmeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Audit` (
    `id` VARCHAR(30) NOT NULL,
    `organizationId` VARCHAR(30) NOT NULL,
    `programmeId` VARCHAR(30) NOT NULL,
    `auditParty` ENUM('FIRST', 'SECOND', 'THIRD') NOT NULL DEFAULT 'FIRST',
    `domain` VARCHAR(100) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `objective` TEXT NULL,
    `scope` TEXT NOT NULL,
    `criteriaReference` VARCHAR(191) NULL,
    `criteriaVersion` VARCHAR(100) NULL,
    `auditeeOrganization` VARCHAR(191) NULL,
    `providerOrganization` VARCHAR(191) NULL,
    `location` VARCHAR(191) NULL,
    `ownerUserId` VARCHAR(30) NOT NULL,
    `status` ENUM('DRAFT', 'PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Audit_organizationId_status_idx`(`organizationId`, `status`),
    INDEX `Audit_organizationId_programmeId_idx`(`organizationId`, `programmeId`),
    INDEX `Audit_ownerUserId_organizationId_idx`(`ownerUserId`, `organizationId`),
    UNIQUE INDEX `Audit_id_organizationId_key`(`id`, `organizationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AuditParticipant` (
    `id` VARCHAR(30) NOT NULL,
    `organizationId` VARCHAR(30) NOT NULL,
    `auditId` VARCHAR(30) NOT NULL,
    `userId` VARCHAR(30) NULL,
    `contactName` VARCHAR(191) NULL,
    `contactEmail` VARCHAR(191) NULL,
    `role` ENUM('LEAD_AUDITOR', 'AUDITOR', 'AUDITEE_CONTACT', 'APPROVER') NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AuditParticipant_organizationId_auditId_idx`(`organizationId`, `auditId`),
    INDEX `AuditParticipant_userId_organizationId_idx`(`userId`, `organizationId`),
    UNIQUE INDEX `AuditParticipant_auditId_userId_role_key`(`auditId`, `userId`, `role`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AuditPlan` (
    `id` VARCHAR(30) NOT NULL,
    `auditId` VARCHAR(30) NOT NULL,
    `organizationId` VARCHAR(30) NOT NULL,
    `plannedStart` DATETIME(3) NULL,
    `plannedEnd` DATETIME(3) NULL,
    `methods` TEXT NULL,
    `scheduleNotes` TEXT NULL,
    `status` ENUM('DRAFT', 'SUBMITTED', 'APPROVED') NOT NULL DEFAULT 'DRAFT',
    `approvedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `AuditPlan_organizationId_status_idx`(`organizationId`, `status`),
    UNIQUE INDEX `AuditPlan_auditId_organizationId_key`(`auditId`, `organizationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AuditScopeRevision` (
    `id` VARCHAR(30) NOT NULL,
    `organizationId` VARCHAR(30) NOT NULL,
    `auditId` VARCHAR(30) NOT NULL,
    `revisionNumber` INTEGER NOT NULL,
    `previousScope` TEXT NULL,
    `revisedScope` TEXT NOT NULL,
    `justification` TEXT NOT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `requestedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `reviewedAt` DATETIME(3) NULL,
    `approverUserId` VARCHAR(30) NULL,

    INDEX `AuditScopeRevision_organizationId_auditId_status_idx`(`organizationId`, `auditId`, `status`),
    UNIQUE INDEX `AuditScopeRevision_auditId_revisionNumber_key`(`auditId`, `revisionNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `User_id_organizationId_key` ON `User`(`id`, `organizationId`);

-- AddForeignKey
ALTER TABLE `AuditProgramme` ADD CONSTRAINT `AuditProgramme_organizationId_fkey` FOREIGN KEY (`organizationId`) REFERENCES `Organization`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuditProgramme` ADD CONSTRAINT `AuditProgramme_managerUserId_organizationId_fkey` FOREIGN KEY (`managerUserId`, `organizationId`) REFERENCES `User`(`id`, `organizationId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProgrammeCoverage` ADD CONSTRAINT `ProgrammeCoverage_programmeId_organizationId_fkey` FOREIGN KEY (`programmeId`, `organizationId`) REFERENCES `AuditProgramme`(`id`, `organizationId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Audit` ADD CONSTRAINT `Audit_organizationId_fkey` FOREIGN KEY (`organizationId`) REFERENCES `Organization`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Audit` ADD CONSTRAINT `Audit_programmeId_organizationId_fkey` FOREIGN KEY (`programmeId`, `organizationId`) REFERENCES `AuditProgramme`(`id`, `organizationId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Audit` ADD CONSTRAINT `Audit_ownerUserId_organizationId_fkey` FOREIGN KEY (`ownerUserId`, `organizationId`) REFERENCES `User`(`id`, `organizationId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuditParticipant` ADD CONSTRAINT `AuditParticipant_auditId_organizationId_fkey` FOREIGN KEY (`auditId`, `organizationId`) REFERENCES `Audit`(`id`, `organizationId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuditParticipant` ADD CONSTRAINT `AuditParticipant_userId_organizationId_fkey` FOREIGN KEY (`userId`, `organizationId`) REFERENCES `User`(`id`, `organizationId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuditPlan` ADD CONSTRAINT `AuditPlan_auditId_organizationId_fkey` FOREIGN KEY (`auditId`, `organizationId`) REFERENCES `Audit`(`id`, `organizationId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuditScopeRevision` ADD CONSTRAINT `AuditScopeRevision_auditId_organizationId_fkey` FOREIGN KEY (`auditId`, `organizationId`) REFERENCES `Audit`(`id`, `organizationId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuditScopeRevision` ADD CONSTRAINT `AuditScopeRevision_approverUserId_organizationId_fkey` FOREIGN KEY (`approverUserId`, `organizationId`) REFERENCES `User`(`id`, `organizationId`) ON DELETE RESTRICT ON UPDATE CASCADE;
