import { randomInt } from 'node:crypto';

const MIN_SEED = 1;
const MAX_SEED = 2_147_483_646; // stays within a signed 32-bit range

/**
 * Produces cryptographically-random master seeds for new questions, and
 * deterministically derives sub-seeds from an existing seed plus a
 * salt (a template id). Derivation gives each template's internal
 * randomness its own independent stream, decoupled from whichever
 * random draw selected that template in the first place — this is what
 * lets a question be exactly reconstructed later from just
 * (seed, templateId), without replaying the original selection step.
 */
export class SeedService {
  generateSeed(): number {
    return randomInt(MIN_SEED, MAX_SEED);
  }

  deriveSeed(seed: number, salt: string): number {
    let hash = (0x811c9dc5 ^ seed) >>> 0;

    for (let index = 0; index < salt.length; index += 1) {
      hash ^= salt.charCodeAt(index);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }

    // Final avalanche mix so structurally similar salts (e.g. template
    // ids sharing a prefix) still produce well-distributed seeds.
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 0x85ebca6b) >>> 0;
    hash ^= hash >>> 13;
    hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
    hash ^= hash >>> 16;

    return (hash >>> 0) || 1;
  }
}

export const seedService = new SeedService();