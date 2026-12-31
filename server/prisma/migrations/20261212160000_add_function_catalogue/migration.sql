-- AUD-FUN-01: Add organization-scoped function catalogue and code counter.
-- Additive only: no existing tables or records are modified.

CREATE TABLE `Function` (
    `id` VARCHAR(30) NOT NULL,
    `organizationId` VARCHAR(30) NOT NULL,
    `code` VARCHAR(30) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `parentFunctionId` VARCHAR(30) NULL,
    `status` ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Function_organizationId_status_idx`(`organizationId`, `status`),
    INDEX `Function_organizationId_parentFunctionId_idx`(`organizationId`, `parentFunctionId`),
    UNIQUE INDEX `Function_id_organizationId_key`(`id`, `organizationId`),
    UNIQUE INDEX `Function_organizationId_code_key`(`organizationId`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `FunctionCodeSequence` (
    `organizationId` VARCHAR(30) NOT NULL,
    `nextValue` INTEGER NOT NULL DEFAULT 0,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`organizationId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `Function`
    ADD CONSTRAINT `Function_organizationId_fkey`
    FOREIGN KEY (`organizationId`) REFERENCES `Organization`(`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `Function`
    ADD CONSTRAINT `Function_parentFunctionId_organizationId_fkey`
    FOREIGN KEY (`parentFunctionId`, `organizationId`)
    REFERENCES `Function`(`id`, `organizationId`)
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `FunctionCodeSequence`
    ADD CONSTRAINT `FunctionCodeSequence_organizationId_fkey`
    FOREIGN KEY (`organizationId`) REFERENCES `Organization`(`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE;
