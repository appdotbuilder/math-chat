import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { evaluateMathExpression } from '../handlers/evaluate_math_expression';
import { type MathEvaluationResult } from '../schema';

describe('evaluateMathExpression', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  describe('basic arithmetic operations', () => {
    it('should evaluate simple addition', async () => {
      const result = await evaluateMathExpression('2 + 3');

      expect(result.question).toEqual('2 + 3');
      expect(result.answer).toEqual('5');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });

    it('should evaluate simple subtraction', async () => {
      const result = await evaluateMathExpression('10 - 4');

      expect(result.question).toEqual('10 - 4');
      expect(result.answer).toEqual('6');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });

    it('should evaluate multiplication', async () => {
      const result = await evaluateMathExpression('7 * 8');

      expect(result.question).toEqual('7 * 8');
      expect(result.answer).toEqual('56');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });

    it('should evaluate division', async () => {
      const result = await evaluateMathExpression('15 / 3');

      expect(result.question).toEqual('15 / 3');
      expect(result.answer).toEqual('5');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });

    it('should handle decimal results', async () => {
      const result = await evaluateMathExpression('10 / 3');

      expect(result.question).toEqual('10 / 3');
      expect(result.answer).toEqual('3.3333333333');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });
  });

  describe('complex expressions', () => {
    it('should evaluate expressions with parentheses', async () => {
      const result = await evaluateMathExpression('(2 + 3) * 4');

      expect(result.question).toEqual('(2 + 3) * 4');
      expect(result.answer).toEqual('20');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });

    it('should respect order of operations', async () => {
      const result = await evaluateMathExpression('2 + 3 * 4');

      expect(result.question).toEqual('2 + 3 * 4');
      expect(result.answer).toEqual('14');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });

    it('should handle negative numbers', async () => {
      const result = await evaluateMathExpression('-5 + 3');

      expect(result.question).toEqual('-5 + 3');
      expect(result.answer).toEqual('-2');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });
  });

  describe('mathematical functions', () => {
    it('should evaluate sqrt function', async () => {
      const result = await evaluateMathExpression('sqrt(16)');

      expect(result.question).toEqual('sqrt(16)');
      expect(result.answer).toEqual('4');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });

    it('should evaluate abs function', async () => {
      const result = await evaluateMathExpression('abs(-10)');

      expect(result.question).toEqual('abs(-10)');
      expect(result.answer).toEqual('10');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });

    it('should evaluate trigonometric functions', async () => {
      const result = await evaluateMathExpression('sin(0)');

      expect(result.question).toEqual('sin(0)');
      expect(result.answer).toEqual('0');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });

    it('should evaluate pow function', async () => {
      const result = await evaluateMathExpression('pow(2, 3)');

      expect(result.question).toEqual('pow(2, 3)');
      expect(result.answer).toEqual('8');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });

    it('should handle mathematical constants', async () => {
      const result = await evaluateMathExpression('PI * 2');

      expect(result.question).toEqual('PI * 2');
      expect(parseFloat(result.answer)).toBeCloseTo(Math.PI * 2, 10);
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });
  });

  describe('error handling', () => {
    it('should handle empty expression', async () => {
      const result = await evaluateMathExpression('');

      expect(result.question).toEqual('');
      expect(result.answer).toEqual('');
      expect(result.is_valid).toBe(false);
      expect(result.error_message).toEqual('Empty expression provided');
    });

    it('should handle whitespace-only expression', async () => {
      const result = await evaluateMathExpression('   ');

      expect(result.question).toEqual('   ');
      expect(result.answer).toEqual('');
      expect(result.is_valid).toBe(false);
      expect(result.error_message).toEqual('Empty expression provided');
    });

    it('should handle division by zero', async () => {
      const result = await evaluateMathExpression('5 / 0');

      expect(result.question).toEqual('5 / 0');
      expect(result.answer).toEqual('');
      expect(result.is_valid).toBe(false);
      expect(result.error_message).toEqual('Expression did not evaluate to a valid number');
    });

    it('should reject dangerous code injection attempts', async () => {
      const result = await evaluateMathExpression('console.log("hack")');

      expect(result.question).toEqual('console.log("hack")');
      expect(result.answer).toEqual('');
      expect(result.is_valid).toBe(false);
      expect(result.error_message).toEqual('Invalid characters or functions in expression');
    });

    it('should reject variable assignments', async () => {
      const result = await evaluateMathExpression('x = 5');

      expect(result.question).toEqual('x = 5');
      expect(result.answer).toEqual('');
      expect(result.is_valid).toBe(false);
      expect(result.error_message).toEqual('Invalid characters or functions in expression');
    });

    it('should reject control flow keywords', async () => {
      const result = await evaluateMathExpression('if (true) 5');

      expect(result.question).toEqual('if (true) 5');
      expect(result.answer).toEqual('');
      expect(result.is_valid).toBe(false);
      expect(result.error_message).toEqual('Invalid characters or functions in expression');
    });

    it('should handle invalid mathematical expressions', async () => {
      const result = await evaluateMathExpression('2 +');

      expect(result.question).toEqual('2 +');
      expect(result.answer).toEqual('');
      expect(result.is_valid).toBe(false);
      expect(result.error_message).toBeDefined();
    });

    it('should handle invalid function calls', async () => {
      const result = await evaluateMathExpression('invalidFunc(5)');

      expect(result.question).toEqual('invalidFunc(5)');
      expect(result.answer).toEqual('');
      expect(result.is_valid).toBe(false);
      expect(result.error_message).toEqual('Invalid characters or functions in expression');
    });
  });

  describe('edge cases', () => {
    it('should handle very large numbers', async () => {
      const result = await evaluateMathExpression('999999 * 999999');

      expect(result.question).toEqual('999999 * 999999');
      expect(result.answer).toEqual('999998000001');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });

    it('should handle very small decimal results', async () => {
      const result = await evaluateMathExpression('1 / 1000000');

      expect(result.question).toEqual('1 / 1000000');
      expect(result.answer).toEqual('0.000001');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });

    it('should trim whitespace from expressions', async () => {
      const result = await evaluateMathExpression('  2 + 3  ');

      expect(result.question).toEqual('  2 + 3  ');
      expect(result.answer).toEqual('5');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });

    it('should handle expressions with mixed case function names', async () => {
      const result = await evaluateMathExpression('SQRT(25)');

      expect(result.question).toEqual('SQRT(25)');
      expect(result.answer).toEqual('5');
      expect(result.is_valid).toBe(true);
      expect(result.error_message).toBeNull();
    });
  });
});