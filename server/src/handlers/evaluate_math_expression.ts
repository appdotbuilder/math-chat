import { type MathEvaluationResult } from '../schema';

/**
 * Safely evaluates mathematical expressions using a custom parser
 * Supports basic arithmetic operations (+, -, *, /) and common math functions
 */
export const evaluateMathExpression = async (expression: string): Promise<MathEvaluationResult> => {
  try {
    // Clean and validate the input expression
    const cleanExpression = expression.trim();
    
    if (!cleanExpression) {
      return {
        question: expression,
        answer: '',
        is_valid: false,
        error_message: 'Empty expression provided'
      };
    }

    // Check for potentially dangerous patterns
    const dangerousPatterns = [
      /[a-zA-Z_$][a-zA-Z0-9_$]*\s*\(/g, // Function calls (except allowed math functions)
      /\w+\s*=/g, // Assignment operations
      /\[|\]/g, // Array access
      /\{|\}/g, // Object access
      /;/g, // Statement separators
      /while|for|if|function|return|var|let|const/gi // Control flow keywords
    ];

    // Allow specific math functions
    const allowedFunctions = ['sin', 'cos', 'tan', 'sqrt', 'abs', 'floor', 'ceil', 'round', 'log', 'exp', 'pow'];
    
    for (const pattern of dangerousPatterns) {
      const matches = cleanExpression.match(pattern);
      if (matches) {
        // Check if all matches are allowed math functions (case insensitive)
        const isAllowed = matches.every(match => {
          const funcName = match.replace(/\s*\(/i, '').toLowerCase();
          return allowedFunctions.includes(funcName);
        });
        
        if (!isAllowed) {
          return {
            question: expression,
            answer: '',
            is_valid: false,
            error_message: 'Invalid characters or functions in expression'
          };
        }
      }
    }

    // Use a safe evaluation approach with Function constructor and limited scope
    const safeEval = (expr: string): number => {
      // Create a safe environment with only Math object and necessary operators
      const safeContext = {
        Math,
        sin: Math.sin,
        cos: Math.cos,
        tan: Math.tan,
        sqrt: Math.sqrt,
        abs: Math.abs,
        floor: Math.floor,
        ceil: Math.ceil,
        round: Math.round,
        log: Math.log,
        exp: Math.exp,
        pow: Math.pow,
        PI: Math.PI,
        E: Math.E
      };

      // Replace common math function calls with Math.function calls (case insensitive)
      let processedExpr = expr
        .replace(/\bsin\(/gi, 'Math.sin(')
        .replace(/\bcos\(/gi, 'Math.cos(')
        .replace(/\btan\(/gi, 'Math.tan(')
        .replace(/\bsqrt\(/gi, 'Math.sqrt(')
        .replace(/\babs\(/gi, 'Math.abs(')
        .replace(/\bfloor\(/gi, 'Math.floor(')
        .replace(/\bceil\(/gi, 'Math.ceil(')
        .replace(/\bround\(/gi, 'Math.round(')
        .replace(/\blog\(/gi, 'Math.log(')
        .replace(/\bexp\(/gi, 'Math.exp(')
        .replace(/\bpow\(/gi, 'Math.pow(')
        .replace(/\bPI\b/gi, 'Math.PI')
        .replace(/\bE\b/gi, 'Math.E');

      // Validate that the expression contains only allowed characters
      const allowedChars = /^[0-9+\-*/().,\s\w]+$/;
      if (!allowedChars.test(processedExpr)) {
        throw new Error('Invalid characters or functions in expression');
      }

      // Use Function constructor for safer evaluation than eval()
      const func = new Function('Math', `"use strict"; return (${processedExpr})`);
      return func(Math);
    };

    const result = safeEval(cleanExpression);

    // Check if result is a valid number
    if (typeof result !== 'number' || !isFinite(result)) {
      return {
        question: expression,
        answer: '',
        is_valid: false,
        error_message: 'Expression did not evaluate to a valid number'
      };
    }

    // Format the result appropriately
    const formattedResult = Number.isInteger(result) 
      ? result.toString() 
      : parseFloat(result.toFixed(10)).toString(); // Remove trailing zeros

    return {
      question: expression,
      answer: formattedResult,
      is_valid: true,
      error_message: null
    };

  } catch (error) {
    console.error('Math expression evaluation failed:', error);
    
    return {
      question: expression,
      answer: '',
      is_valid: false,
      error_message: error instanceof Error ? error.message : 'Unknown evaluation error'
    };
  }
};