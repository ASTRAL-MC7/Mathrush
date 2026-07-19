/**
 * Public surface of the Question Engine module. Other modules
 * (future: match-engine) should import only from here, never reach
 * into services/, controllers/, or utils/ directly.
 */
export { questionRouter } from './routes/question.routes';
export { questionGeneratorService } from './services/question-generator.service';
export type { PublicQuestion, ValidateAnswerResult } from './types/question.types';