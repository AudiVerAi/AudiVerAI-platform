-- FM-02: add organization-scoped, effective-dated Function representatives.
-- Additive only; this migration is prepared for review and is not applied here.
CREATE TABLE `FunctionRepresentativeAssignment` (
    `id` VARCHAR(30) NOT NULL,
    `organizationId` VARCHAR(30) NOT NULL,
    `functionId` VARCHAR(30) NOT NULL,
    `userId` VARCHAR(30) NOT NULL,
    `assignmentType` ENUM('PRIMARY', 'BACKUP') NOT NULL,
    `effectiveFrom` DATE NOT NULL,
    `effectiveTo` DATE NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdByUserId` VARCHAR(30) NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,
    `endedAt` DATETIME(3) NULL,
    `endedByUserId` VARCHAR(30) NULL,
    `cancelledAt` DATETIME(3) NULL,
    `cancelledByUserId` VARCHAR(30) NULL,

    INDEX `FRep_org_function_dates_idx` (`organizationId`, `functionId`, `effectiveFrom`, `effectiveTo`),
    INDEX `FRep_org_user_dates_idx` (`organizationId`, `userId`, `effectiveFrom`, `effectiveTo`),
    PRIMARY KEY (`id`),
    CONSTRAINT `FRep_effective_range_chk`
        CHECK (`effectiveTo` IS NULL OR `effectiveTo` > `effectiveFrom`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `FunctionRepresentativeAssignment`
    ADD CONSTRAINT `FRep_function_org_fk`
    FOREIGN KEY (`functionId`, `organizationId`) REFERENCES `Function` (`id`, `organizationId`)
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `FunctionRepresentativeAssignment`
    ADD CONSTRAINT `FRep_user_org_fk`
    FOREIGN KEY (`userId`, `organizationId`) REFERENCES `User` (`id`, `organizationId`)
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `FunctionRepresentativeAssignment`
    ADD CONSTRAINT `FRep_creator_org_fk`
    FOREIGN KEY (`createdByUserId`, `organizationId`) REFERENCES `User` (`id`, `organizationId`)
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `FunctionRepresentativeAssignment`
    ADD CONSTRAINT `FRep_ender_org_fk`
    FOREIGN KEY (`endedByUserId`, `organizationId`) REFERENCES `User` (`id`, `organizationId`)
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `FunctionRepresentativeAssignment`
    ADD CONSTRAINT `FRep_canceller_org_fk`
    FOREIGN KEY (`cancelledByUserId`, `organizationId`) REFERENCES `User` (`id`, `organizationId`)
    ON DELETE RESTRICT ON UPDATE CASCADE;
