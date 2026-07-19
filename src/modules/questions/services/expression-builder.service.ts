import Decimal from 'decimal.js';
import { RandomService } from './random.service';
import {
  EASY_NUMBER_RANGE,
  EASY_MULTIPLY_RANGE,
  EASY_DIVISOR_RANGE,
  EASY_QUOTIENT_RANGE,
  EASY_SMALL_RANGE,
  MEDIUM_NUMBER_RANGE,
  MEDIUM_SMALL_RANGE,
  MEDIUM_EXPONENT_BASE_RANGE,
  MEDIUM_EXPONENT_POWERS,
  MEDIUM_SQUARE_ROOT_BASE_RANGE,
  HARD_SMALL_RANGE,
  HARD_EXPONENT_BASE_RANGE,
  HARD_EXPONENT_POWERS,
  HARD_FRACTION_NUMERATOR_RANGE,
  HARD_FRACTION_DENOMINATOR_RANGE,
  HARD_DECIMAL_INTEGER_RANGE,
  HARD_DECIMAL_FRACTIONAL_MIN,
  HARD_DECIMAL_FRACTIONAL_MAX,
  HARD_PERCENTAGE_RANGE,
  HARD_PERCENTAGE_BASE_RANGE,
  HARD_ALGEBRA_COEFFICIENT_RANGE,
  HARD_ALGEBRA_SOLUTION_RANGE,
  HARD_ALGEBRA_CONSTANT_RANGE,
} from '../constants/question.constants';
import type { GeneratedQuestionContent } from '../types/question.types';
import { ApiError } from '@/utils/api-error';

export const EASY_TEMPLATE_IDS = [
  'addition',
  'subtraction',
  'multiplication',
  'division',
  'parentheses_add_multiply',
  'mixed_precedence',
] as const;

export const MEDIUM_TEMPLATE_IDS = [
  'larger_arithmetic',
  'multi_step',
  'exponent_medium',
  'square_root',
  'negative_subtraction',
  'nested_parentheses_medium',
] as const;

export const HARD_TEMPLATE_IDS = [
  'multi_step_nested',
  'exponent_hard',
  'nested_parentheses_hard',
  'fraction_sum',
  'decimal_sum',
  'percentage_of',
  'linear_equation_add',
  'linear_equation_subtract',
] as const;

export type TemplateId =
  | (typeof EASY_TEMPLATE_IDS)[number]
  | (typeof MEDIUM_TEMPLATE_IDS)[number]
  | (typeof HARD_TEMPLATE_IDS)[number];

/**
 * Builds a fully-formed question (expression + correct answer) from a
 * template id and a seed. Every builder computes its correct answer
 * directly from the same values used to construct the expression
 * string, so validation is always a pure recomputation — never a
 * separate parse-and-evaluate of the display text.
 */
export class ExpressionBuilderService {
  build(templateId: string, seed: number): GeneratedQuestionContent {
    const random = new RandomService(seed);

    switch (templateId) {
      case 'addition':
        return this.buildAddition(random);
      case 'subtraction':
        return this.buildSubtraction(random);
      case 'multiplication':
        return this.buildMultiplication(random);
      case 'division':
        return this.buildDivision(random);
      case 'parentheses_add_multiply':
        return this.buildParenthesesAddMultiply(random);
      case 'mixed_precedence':
        return this.buildMixedPrecedence(random);
      case 'larger_arithmetic':
        return this.buildLargerArithmetic(random);
      case 'multi_step':
        return this.buildMultiStep(random);
      case 'exponent_medium':
        return this.buildExponentMedium(random);
      case 'square_root':
        return this.buildSquareRoot(random);
      case 'negative_subtraction':
        return this.buildNegativeSubtraction(random);
      case 'nested_parentheses_medium':
        return this.buildNestedParenthesesMedium(random);
      case 'multi_step_nested':
        return this.buildMultiStepNested(random);
      case 'exponent_hard':
        return this.buildExponentHard(random);
      case 'nested_parentheses_hard':
        return this.buildNestedParenthesesHard(random);
      case 'fraction_sum':
        return this.buildFractionSum(random);
      case 'decimal_sum':
        return this.buildDecimalSum(random);
      case 'percentage_of':
        return this.buildPercentageOf(random);
      case 'linear_equation_add':
        return this.buildLinearEquationAdd(random);
      case 'linear_equation_subtract':
        return this.buildLinearEquationSubtract(random);
      default:
        throw ApiError.badRequest(`Unknown question template: ${templateId}`);
    }
  }

  // ------------------------------------------------------------
  // EASY
  // ------------------------------------------------------------

  private buildAddition(random: RandomService): GeneratedQuestionContent {
    const a = random.nextInt(EASY_NUMBER_RANGE.min, EASY_NUMBER_RANGE.max);
    const b = random.nextInt(EASY_NUMBER_RANGE.min, EASY_NUMBER_RANGE.max);

    return {
      templateId: 'addition',
      expression: `${a} + ${b}`,
      correctAnswer: new Decimal(a).plus(b),
      answerType: 'EXACT',
    };
  }

  private buildSubtraction(random: RandomService): GeneratedQuestionContent {
    const a = random.nextInt(EASY_NUMBER_RANGE.min, EASY_NUMBER_RANGE.max);
    const b = random.nextInt(1, a);

    return {
      templateId: 'subtraction',
      expression: `${a} - ${b}`,
      correctAnswer: new Decimal(a).minus(b),
      answerType: 'EXACT',
    };
  }

  private buildMultiplication(random: RandomService): GeneratedQuestionContent {
    const a = random.nextInt(EASY_MULTIPLY_RANGE.min, EASY_MULTIPLY_RANGE.max);
    const b = random.nextInt(EASY_MULTIPLY_RANGE.min, EASY_MULTIPLY_RANGE.max);

    return {
      templateId: 'multiplication',
      expression: `${a} × ${b}`,
      correctAnswer: new Decimal(a).times(b),
      answerType: 'EXACT',
    };
  }

  private buildDivision(random: RandomService): GeneratedQuestionContent {
    const quotient = random.nextInt(EASY_QUOTIENT_RANGE.min, EASY_QUOTIENT_RANGE.max);
    const divisor = random.nextInt(EASY_DIVISOR_RANGE.min, EASY_DIVISOR_RANGE.max);
    const dividend = quotient * divisor;

    return {
      templateId: 'division',
      expression: `${dividend} ÷ ${divisor}`,
      correctAnswer: new Decimal(quotient),
      answerType: 'EXACT',
    };
  }

  private buildParenthesesAddMultiply(random: RandomService): GeneratedQuestionContent {
    const a = random.nextInt(EASY_SMALL_RANGE.min, EASY_SMALL_RANGE.max);
    const b = random.nextInt(EASY_SMALL_RANGE.min, EASY_SMALL_RANGE.max);
    const c = random.nextInt(EASY_MULTIPLY_RANGE.min, EASY_MULTIPLY_RANGE.max);

    return {
      templateId: 'parentheses_add_multiply',
      expression: `(${a} + ${b}) × ${c}`,
      correctAnswer: new Decimal(a).plus(b).times(c),
      answerType: 'EXACT',
    };
  }

  private buildMixedPrecedence(random: RandomService): GeneratedQuestionContent {
    const a = random.nextInt(EASY_MULTIPLY_RANGE.min, EASY_MULTIPLY_RANGE.max);
    const b = random.nextInt(EASY_MULTIPLY_RANGE.min, EASY_MULTIPLY_RANGE.max);
    const c = random.nextInt(EASY_SMALL_RANGE.min, EASY_SMALL_RANGE.max);

    return {
      templateId: 'mixed_precedence',
      expression: `${a} × ${b} + ${c}`,
      correctAnswer: new Decimal(a).times(b).plus(c),
      answerType: 'EXACT',
    };
  }

  // ------------------------------------------------------------
  // MEDIUM
  // ------------------------------------------------------------

  private buildLargerArithmetic(random: RandomService): GeneratedQuestionContent {
    const isAddition = random.nextBoolean();
    const a = random.nextInt(MEDIUM_NUMBER_RANGE.min, MEDIUM_NUMBER_RANGE.max);

    if (isAddition) {
      const b = random.nextInt(MEDIUM_NUMBER_RANGE.min, MEDIUM_NUMBER_RANGE.max);
      return {
        templateId: 'larger_arithmetic',
        expression: `${a} + ${b}`,
        correctAnswer: new Decimal(a).plus(b),
        answerType: 'EXACT',
      };
    }

    const b = random.nextInt(MEDIUM_NUMBER_RANGE.min, a);
    return {
      templateId: 'larger_arithmetic',
      expression: `${a} - ${b}`,
      correctAnswer: new Decimal(a).minus(b),
      answerType: 'EXACT',
    };
  }

  private buildMultiStep(random: RandomService): GeneratedQuestionContent {
    const a = random.nextInt(MEDIUM_SMALL_RANGE.min, MEDIUM_SMALL_RANGE.max);
    const b = random.nextInt(MEDIUM_SMALL_RANGE.min, MEDIUM_SMALL_RANGE.max);
    const c = random.nextInt(MEDIUM_SMALL_RANGE.min, MEDIUM_SMALL_RANGE.max);

    return {
      templateId: 'multi_step',
      expression: `${a} + ${b} × ${c}`,
      correctAnswer: new Decimal(a).plus(new Decimal(b).times(c)),
      answerType: 'EXACT',
    };
  }

  private buildExponentMedium(random: RandomService): GeneratedQuestionContent {
    const base = random.nextInt(MEDIUM_EXPONENT_BASE_RANGE.min, MEDIUM_EXPONENT_BASE_RANGE.max);
    const power = random.pick(MEDIUM_EXPONENT_POWERS);

    return {
      templateId: 'exponent_medium',
      expression: `${base}^${power}`,
      correctAnswer: new Decimal(base).pow(power),
      answerType: 'EXACT',
    };
  }

  private buildSquareRoot(random: RandomService): GeneratedQuestionContent {
    const base = random.nextInt(MEDIUM_SQUARE_ROOT_BASE_RANGE.min, MEDIUM_SQUARE_ROOT_BASE_RANGE.max);
    const square = base * base;

    return {
      templateId: 'square_root',
      expression: `√${square}`,
      correctAnswer: new Decimal(base),
      answerType: 'EXACT',
    };
  }

  private buildNegativeSubtraction(random: RandomService): GeneratedQuestionContent {
    const a = random.nextInt(MEDIUM_SMALL_RANGE.min, MEDIUM_SMALL_RANGE.max);
    const b = random.nextInt(a + 1, MEDIUM_NUMBER_RANGE.max);

    return {
      templateId: 'negative_subtraction',
      expression: `${a} - ${b}`,
      correctAnswer: new Decimal(a).minus(b),
      answerType: 'EXACT',
    };
  }

  private buildNestedParenthesesMedium(random: RandomService): GeneratedQuestionContent {
    const a = random.nextInt(MEDIUM_SMALL_RANGE.min, MEDIUM_SMALL_RANGE.max);
    const b = random.nextInt(MEDIUM_SMALL_RANGE.min, MEDIUM_SMALL_RANGE.max);
    const c = random.nextInt(MEDIUM_SMALL_RANGE.min, MEDIUM_SMALL_RANGE.max);
    const d = random.nextInt(1, c);

    return {
      templateId: 'nested_parentheses_medium',
      expression: `(${a} + ${b}) × (${c} - ${d})`,
      correctAnswer: new Decimal(a).plus(b).times(new Decimal(c).minus(d)),
      answerType: 'EXACT',
    };
  }

  // ------------------------------------------------------------
  // HARD
  // ------------------------------------------------------------

  private buildMultiStepNested(random: RandomService): GeneratedQuestionContent {
    const a = random.nextInt(HARD_SMALL_RANGE.min, HARD_SMALL_RANGE.max);
    const b = random.nextInt(HARD_SMALL_RANGE.min, HARD_SMALL_RANGE.max);
    const c = random.nextInt(HARD_SMALL_RANGE.min, HARD_SMALL_RANGE.max);
    const d = random.nextInt(HARD_SMALL_RANGE.min, HARD_SMALL_RANGE.max);

    return {
      templateId: 'multi_step_nested',
      expression: `(${a} + ${b}) × ${c} - ${d}`,
      correctAnswer: new Decimal(a).plus(b).times(c).minus(d),
      answerType: 'EXACT',
    };
  }

  private buildExponentHard(random: RandomService): GeneratedQuestionContent {
    const base = random.nextInt(HARD_EXPONENT_BASE_RANGE.min, HARD_EXPONENT_BASE_RANGE.max);
    const power = random.pick(HARD_EXPONENT_POWERS);
    const addend = random.nextInt(HARD_SMALL_RANGE.min, HARD_SMALL_RANGE.max);

    return {
      templateId: 'exponent_hard',
      expression: `${base}^${power} + ${addend}`,
      correctAnswer: new Decimal(base).pow(power).plus(addend),
      answerType: 'EXACT',
    };
  }

  private buildNestedParenthesesHard(random: RandomService): GeneratedQuestionContent {
    const a = random.nextInt(HARD_SMALL_RANGE.min, HARD_SMALL_RANGE.max);
    const b = random.nextInt(HARD_SMALL_RANGE.min, HARD_SMALL_RANGE.max);
    const c = random.nextInt(HARD_SMALL_RANGE.min, HARD_SMALL_RANGE.max);
    const d = random.nextInt(HARD_SMALL_RANGE.min, HARD_SMALL_RANGE.max);
    const e = random.nextInt(HARD_SMALL_RANGE.min, HARD_SMALL_RANGE.max);

    return {
      templateId: 'nested_parentheses_hard',
      expression: `((${a} + ${b}) × ${c}) - (${d} × ${e})`,
      correctAnswer: new Decimal(a).plus(b).times(c).minus(new Decimal(d).times(e)),
      answerType: 'EXACT',
    };
  }

  private buildFractionSum(random: RandomService): GeneratedQuestionContent {
    const numeratorOne = random.nextInt(HARD_FRACTION_NUMERATOR_RANGE.min, HARD_FRACTION_NUMERATOR_RANGE.max);
    const denominatorOne = random.nextInt(
      HARD_FRACTION_DENOMINATOR_RANGE.min,
      HARD_FRACTION_DENOMINATOR_RANGE.max,
    );
    const numeratorTwo = random.nextInt(HARD_FRACTION_NUMERATOR_RANGE.min, HARD_FRACTION_NUMERATOR_RANGE.max);
    const denominatorTwo = random.nextInt(
      HARD_FRACTION_DENOMINATOR_RANGE.min,
      HARD_FRACTION_DENOMINATOR_RANGE.max,
    );

    const answer = new Decimal(numeratorOne)
      .dividedBy(denominatorOne)
      .plus(new Decimal(numeratorTwo).dividedBy(denominatorTwo));

    return {
      templateId: 'fraction_sum',
      expression: `${numeratorOne}/${denominatorOne} + ${numeratorTwo}/${denominatorTwo}`,
      correctAnswer: answer,
      answerType: 'TOLERANCE',
    };
  }

  private buildDecimalSum(random: RandomService): GeneratedQuestionContent {
    const integerOne = random.nextInt(HARD_DECIMAL_INTEGER_RANGE.min, HARD_DECIMAL_INTEGER_RANGE.max);
    const fractionalOne = random.nextInt(HARD_DECIMAL_FRACTIONAL_MIN, HARD_DECIMAL_FRACTIONAL_MAX);
    const integerTwo = random.nextInt(HARD_DECIMAL_INTEGER_RANGE.min, HARD_DECIMAL_INTEGER_RANGE.max);
    const fractionalTwo = random.nextInt(HARD_DECIMAL_FRACTIONAL_MIN, HARD_DECIMAL_FRACTIONAL_MAX);

    const valueOne = new Decimal(`${integerOne}.${fractionalOne}`);
    const valueTwo = new Decimal(`${integerTwo}.${fractionalTwo}`);

    return {
      templateId: 'decimal_sum',
      expression: `${valueOne.toString()} + ${valueTwo.toString()}`,
      correctAnswer: valueOne.plus(valueTwo),
      answerType: 'EXACT',
    };
  }

  private buildPercentageOf(random: RandomService): GeneratedQuestionContent {
    const percentage = random.nextInt(HARD_PERCENTAGE_RANGE.min, HARD_PERCENTAGE_RANGE.max);
    const base = random.nextInt(HARD_PERCENTAGE_BASE_RANGE.min, HARD_PERCENTAGE_BASE_RANGE.max);

    const answer = new Decimal(base).times(percentage).dividedBy(100);

    return {
      templateId: 'percentage_of',
      expression: `${percentage}% of ${base}`,
      correctAnswer: answer,
      answerType: 'EXACT',
    };
  }

  private buildLinearEquationAdd(random: RandomService): GeneratedQuestionContent {
    const solution = random.nextInt(HARD_ALGEBRA_SOLUTION_RANGE.min, HARD_ALGEBRA_SOLUTION_RANGE.max);
    const constant = random.nextInt(HARD_ALGEBRA_CONSTANT_RANGE.min, HARD_ALGEBRA_CONSTANT_RANGE.max);
    const rightHandSide = solution + constant;

    return {
      templateId: 'linear_equation_add',
      expression: `x + ${constant} = ${rightHandSide}`,
      correctAnswer: new Decimal(solution),
      answerType: 'EXACT',
    };
  }

  private buildLinearEquationSubtract(random: RandomService): GeneratedQuestionContent {
    const solution = random.nextInt(HARD_ALGEBRA_SOLUTION_RANGE.min, HARD_ALGEBRA_SOLUTION_RANGE.max);
    const coefficient = random.nextInt(HARD_ALGEBRA_COEFFICIENT_RANGE.min, HARD_ALGEBRA_COEFFICIENT_RANGE.max);
    const constant = random.nextInt(HARD_ALGEBRA_CONSTANT_RANGE.min, HARD_ALGEBRA_CONSTANT_RANGE.max);
    const rightHandSide = coefficient * solution - constant;

    return {
      templateId: 'linear_equation_subtract',
      expression: `${coefficient}x - ${constant} = ${rightHandSide}`,
      correctAnswer: new Decimal(solution),
      answerType: 'EXACT',
    };
  }
}