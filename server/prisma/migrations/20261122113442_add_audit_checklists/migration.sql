-- CreateTable
CREATE TABLE `AuditChecklistItem` (
    `id` VARCHAR(30) NOT NULL,
    `organizationId` VARCHAR(30) NOT NULL,
    `auditId` VARCHAR(30) NOT NULL,
    `section` VARCHAR(191) NULL,
    `question` TEXT NOT NULL,
    `criteriaReference` VARCHAR(191) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isRequired` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `AuditChecklistItem_organizationId_auditId_sortOrder_idx`(`organizationId`, `auditId`, `sortOrder`),
    UNIQUE INDEX `AuditChecklistItem_id_auditId_organizationId_key`(`id`, `auditId`, `organizationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AuditChecklistResponse` (
    `id` VARCHAR(30) NOT NULL,
    `organizationId` VARCHAR(30) NOT NULL,
    `auditId` VARCHAR(30) NOT NULL,
    `checklistItemId` VARCHAR(30) NOT NULL,
    `status` ENUM('CONFORMING', 'NON_CONFORMING', 'NOT_APPLICABLE', 'NOT_EVALUATED') NOT NULL DEFAULT 'NOT_EVALUATED',
    `notes` TEXT NULL,
    `evaluatedByUserId` VARCHAR(30) NULL,
    `evaluatedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `AuditChecklistResponse_organizationId_auditId_status_idx`(`organizationId`, `auditId`, `status`),
    INDEX `AuditChecklistResponse_evaluatedByUserId_organizationId_idx`(`evaluatedByUserId`, `organizationId`),
    UNIQUE INDEX `AuditChecklistResponse_checklistItemId_auditId_organizationI_key`(`checklistItemId`, `auditId`, `organizationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `AuditChecklistItem` ADD CONSTRAINT `AuditChecklistItem_auditId_organizationId_fkey` FOREIGN KEY (`auditId`, `organizationId`) REFERENCES `Audit`(`id`, `organizationId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuditChecklistResponse` ADD CONSTRAINT `AuditChecklistResponse_checklistItemId_auditId_organization_fkey` FOREIGN KEY (`checklistItemId`, `auditId`, `organizationId`) REFERENCES `AuditChecklistItem`(`id`, `auditId`, `organizationId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuditChecklistResponse` ADD CONSTRAINT `AuditChecklistResponse_evaluatedByUserId_organizationId_fkey` FOREIGN KEY (`evaluatedByUserId`, `organizationId`) REFERENCES `User`(`id`, `organizationId`) ON DELETE RESTRICT ON UPDATE CASCADE;
