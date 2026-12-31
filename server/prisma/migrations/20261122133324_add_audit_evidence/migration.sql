-- CreateTable
CREATE TABLE `Evidence` (
    `id` VARCHAR(30) NOT NULL,
    `organizationId` VARCHAR(30) NOT NULL,
    `auditId` VARCHAR(30) NOT NULL,
    `checklistItemId` VARCHAR(30) NULL,
    `uploadedByUserId` VARCHAR(30) NOT NULL,
    `originalFileName` VARCHAR(255) NOT NULL,
    `storageKey` VARCHAR(255) NOT NULL,
    `mimeType` VARCHAR(127) NOT NULL,
    `sizeBytes` INTEGER NOT NULL,
    `sha256` CHAR(64) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Evidence_storageKey_key`(`storageKey`),
    INDEX `Evidence_organizationId_auditId_createdAt_idx`(`organizationId`, `auditId`, `createdAt`),
    INDEX `Evidence_checklistItemId_auditId_organizationId_idx`(`checklistItemId`, `auditId`, `organizationId`),
    INDEX `Evidence_uploadedByUserId_organizationId_idx`(`uploadedByUserId`, `organizationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Evidence` ADD CONSTRAINT `Evidence_auditId_organizationId_fkey` FOREIGN KEY (`auditId`, `organizationId`) REFERENCES `Audit`(`id`, `organizationId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Evidence` ADD CONSTRAINT `Evidence_checklistItemId_auditId_organizationId_fkey` FOREIGN KEY (`checklistItemId`, `auditId`, `organizationId`) REFERENCES `AuditChecklistItem`(`id`, `auditId`, `organizationId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Evidence` ADD CONSTRAINT `Evidence_uploadedByUserId_organizationId_fkey` FOREIGN KEY (`uploadedByUserId`, `organizationId`) REFERENCES `User`(`id`, `organizationId`) ON DELETE RESTRICT ON UPDATE CASCADE;
