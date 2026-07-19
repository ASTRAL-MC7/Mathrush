/**
 * Deterministic, seeded pseudo-random number generator (mulberry32).
 * Given the same seed, a fresh instance's call sequence always produces
 * the exact same output — this is the foundation of the entire
 * reproducible question system. Math.random() must never be used
 * anywhere in the question engine; it would make regenerating a
 * question for validation impossible.
 */
export class RandomService {
  private state: number;

  constructor(seed: number) {
    // A zero state produces a degenerate, non-random sequence for this
    // generator, so it is nudged to a nonzero value.
    this.state = (seed >>> 0) || 1;
  }

  private nextRaw(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Returns a float in the range [0, 1). */
  nextFloat(): number {
    return this.nextRaw();
  }

  /** Returns an integer in the inclusive range [min, max]. */
  nextInt(min: number, max: number): number {
    if (min > max) {
      throw new Error(`RandomService.nextInt: min (${min}) must not exceed max (${max})`);
    }
    return Math.floor(this.nextRaw() * (max - min + 1)) + min;
  }

  /** Returns true with the given probability (default 50%). */
  nextBoolean(probability = 0.5): boolean {
    return this.nextRaw() < probability;
  }

  /** Returns a uniformly random element from a non-empty array. */
  pick<T>(items: readonly T[]): T {
    if (items.length === 0) {
      throw new Error('RandomService.pick: cannot pick from an empty array');
    }
    const index = this.nextInt(0, items.length - 1);
    const item = items[index];
    if (item === undefined) {
      throw new Error('RandomService.pick: resolved index out of bounds');
    }
    return item;
  }
}