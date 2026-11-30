// `calculate`: exact arithmetic for the agent, so it never has to work out numbers in its head. The expression is
// evaluated by a small parser written for this tool: no `eval`, no `Function`, nothing but numbers comes out.
import type { AgentTool } from './tools';

export const CALCULATE_TOOL: AgentTool = {
  name: 'calculate',
  source: 'agent',
  group: 'working',
  description:
    'Evaluate an arithmetic expression exactly and return the result. Use it for any calculation instead of working it out yourself: totals, differences, percentages (write them as decimals or /100), and checking figures you read on a page. Supports + - * / % and ^, parentheses, the functions sqrt, cbrt, abs, floor, ceil, round, exp, ln, log10, log2, sin, cos, tan, asin, acos, atan, min and max, and the constants pi, tau and e. One expression per call.',
  parameters: {
    type: 'object',
    properties: {
      expression: {
        type: 'string',
        description: 'The arithmetic expression to evaluate, for example "(1299 * 0.08) + 49.99"',
      },
    },
    required: ['expression'],
    additionalProperties: false,
  },
};

/** The longest expression the parser will take; a calculation is a line, not a document. */
export const MAX_EXPRESSION = 400;

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  tau: Math.PI * 2,
  e: Math.E,
};

const FUNCTIONS: Record<string, (...args: number[]) => number> = {
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log,
  log10: Math.log10,
  log2: Math.log2,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  min: (...args) => Math.min(...args),
  max: (...args) => Math.max(...args),
};

type Token = { kind: 'number'; value: number } | { kind: 'name'; value: string } | { kind: 'symbol'; value: string };

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (ch === ' ' || ch === '\t' || ch === '\n') {
      i++;
      continue;
    }
    if ('+-*/%^(),'.includes(ch)) {
      tokens.push({ kind: 'symbol', value: ch });
      i++;
      continue;
    }
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      const match = /^\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|^\.\d+(?:[eE][+-]?\d+)?/.exec(input.slice(i));
      if (!match) throw new Error(`a number is not written correctly near "${input.slice(i, i + 10)}"`);
      tokens.push({ kind: 'number', value: Number(match[0]) });
      i += match[0].length;
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      const match = /^[a-zA-Z][a-zA-Z0-9]*/.exec(input.slice(i)) as RegExpExecArray;
      tokens.push({ kind: 'name', value: match[0].toLowerCase() });
      i += match[0].length;
      continue;
    }
    throw new Error(`the character "${ch}" is not part of an arithmetic expression`);
  }
  return tokens;
}

/**
 * Recursive descent over the tokens. Precedence, loosest first: + and -, then * / and %, then unary signs, then ^
 * (right-associative, binding tighter than a leading sign, so -2^2 is -4), then atoms.
 */
class Parser {
  #tokens: Token[];
  #pos = 0;

  constructor(tokens: Token[]) {
    this.#tokens = tokens;
  }

  parse(): number {
    const value = this.#expr();
    if (this.#pos < this.#tokens.length) throw new Error('the expression has something left over at the end');
    return value;
  }

  #peek(): Token | undefined {
    return this.#tokens[this.#pos];
  }

  #takeSymbol(symbol: string): boolean {
    const t = this.#peek();
    if (t?.kind === 'symbol' && t.value === symbol) {
      this.#pos++;
      return true;
    }
    return false;
  }

  #expr(): number {
    let value = this.#term();
    for (;;) {
      if (this.#takeSymbol('+')) value += this.#term();
      else if (this.#takeSymbol('-')) value -= this.#term();
      else return value;
    }
  }

  #term(): number {
    let value = this.#factor();
    for (;;) {
      if (this.#takeSymbol('*')) value *= this.#factor();
      else if (this.#takeSymbol('/')) value /= this.#factor();
      else if (this.#takeSymbol('%')) value %= this.#factor();
      else return value;
    }
  }

  #factor(): number {
    if (this.#takeSymbol('-')) return -this.#factor();
    if (this.#takeSymbol('+')) return this.#factor();
    return this.#power();
  }

  #power(): number {
    const base = this.#atom();
    if (this.#takeSymbol('^')) return base ** this.#factor();
    return base;
  }

  #atom(): number {
    const t = this.#peek();
    if (!t) throw new Error('the expression ends where a number should be');
    if (t.kind === 'number') {
      this.#pos++;
      return t.value;
    }
    if (t.kind === 'symbol' && t.value === '(') {
      this.#pos++;
      const value = this.#expr();
      if (!this.#takeSymbol(')')) throw new Error('a "(" is never closed');
      return value;
    }
    if (t.kind === 'name') {
      this.#pos++;
      if (t.value in CONSTANTS) return CONSTANTS[t.value];
      const fn = FUNCTIONS[t.value];
      if (!fn) throw new Error(`"${t.value}" is not a number, a constant or a function this tool knows`);
      if (!this.#takeSymbol('(')) throw new Error(`the function "${t.value}" needs its arguments in parentheses`);
      const args: number[] = [];
      if (!this.#takeSymbol(')')) {
        args.push(this.#expr());
        while (this.#takeSymbol(',')) args.push(this.#expr());
        if (!this.#takeSymbol(')')) throw new Error(`the call to "${t.value}" is never closed`);
      }
      const value = fn(...args);
      if (Number.isNaN(value)) throw new Error(`"${t.value}" has no result for those arguments`);
      return value;
    }
    throw new Error('a number, a constant, a function or "(" was expected');
  }
}

/** Evaluates one arithmetic expression. Throws an Error with a plain reason when it cannot. */
export function evaluate(expression: string): number {
  const input = expression.trim();
  if (!input) throw new Error('the expression is empty');
  if (input.length > MAX_EXPRESSION) throw new Error(`the expression is longer than ${MAX_EXPRESSION} characters`);
  const value = new Parser(tokenize(input)).parse();
  if (!Number.isFinite(value)) throw new Error('the result is not a finite number (a division by zero, most likely)');
  return value;
}

/** A result written the way a person would write it: no float noise, no trailing zeros. */
export function formatResult(value: number): string {
  if (Object.is(value, -0)) return '0';
  return String(Number(value.toPrecision(12)));
}

/** Runs a `calculate` call: the evaluated result, or the reason it could not be evaluated. */
export function runCalculate(args: Record<string, unknown>): { text: string; isError: boolean } {
  const expression = typeof args.expression === 'string' ? args.expression : '';
  if (!expression.trim())
    return { text: 'error INVALID_ARGUMENT (nothing calculated)\nexpression must be text.', isError: true };
  try {
    const value = evaluate(expression);
    return { text: `calculate · ${expression.trim()} = ${formatResult(value)}`, isError: false };
  } catch (error) {
    return { text: `error INVALID_ARGUMENT (nothing calculated)\n${(error as Error).message}.`, isError: true };
  }
}
