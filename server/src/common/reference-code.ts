import type { Prisma } from '../generated/prisma/client.js';

export type ReferencePrefix =
  | 'ORG'
  | 'USR'
  | 'PRG'
  | 'AUD'
  | 'CHK'
  | 'EVD';

/**
 * Generates the next human-readable reference code.
 * Must be called inside the transaction that creates the record.
 */
export async function generateReferenceCode(
  tx: Prisma.TransactionClient,
  prefix: ReferencePrefix,
): Promise<string> {
  const sequence = await tx.referenceSequence.upsert({
    where: { prefix },
    create: {
      prefix,
      nextValue: 1,
    },
    update: {
      nextValue: { increment: 1 },
    },
    select: {
      nextValue: true,
    },
  });

  return `${prefix}-${String(sequence.nextValue).padStart(6, '0')}`;
}