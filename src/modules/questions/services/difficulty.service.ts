import type { Difficulty } from '@prisma/client';
import { RandomService } from './random.service';
import {
  EASY_TEMPLATE_IDS,
  MEDIUM_TEMPLATE_IDS,
  HARD_TEMPLATE_IDS,
  type TemplateId,
} from './expression-builder.service';

/**
 * Maps an arena's difficulty to its eligible template pool, and
 * deterministically selects one template from that pool using a
 * seeded random draw. Player rank has no influence anywhere in this
 * service — difficulty depends only on the arena selected.
 */
export class DifficultyService {
  private readonly templatesByDifficulty: Record<Difficulty, readonly TemplateId[]> = {
    EASY: EASY_TEMPLATE_IDS,
    MEDIUM: MEDIUM_TEMPLATE_IDS,
    HARD: HARD_TEMPLATE_IDS,
  };

  getTemplatesFor(difficulty: Difficulty): readonly TemplateId[] {
    return this.templatesByDifficulty[difficulty];
  }

  selectTemplate(difficulty: Difficulty, seed: number): TemplateId {
    const templates = this.getTemplatesFor(difficulty);
    const random = new RandomService(seed);
    return random.pick(templates);
  }
}