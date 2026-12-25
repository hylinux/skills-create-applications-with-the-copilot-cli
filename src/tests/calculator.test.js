const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { calculate, modulo, power, squareRoot } = require('../calculator');

describe('calculate', () => {
  test.each([
    [2, '+', 3, 5],
    [0, '+', 0, 0],
    [-2, '+', 3, 1],
    [1.5, '+', 2.25, 3.75],
    [10, '-', 4, 6],
    [3, '-', 10, -7],
    [-2, '-', -3, 1],
    [2.5, '-', 0.5, 2],
    [45, '*', 2, 90],
    [-3, '*', 4, -12],
    [-3, '*', -4, 12],
    [5, '*', 0, 0],
    [1.5, '*', 2, 3],
    [20, '/', 5, 4],
    [7, '/', 2, 3.5],
    [-8, '/', 2, -4],
    [0, '/', 5, 0],
    [10, '%', 3, 1],
    [2, '^', 3, 8],
  ])('%s %s %s = %s', (left, operator, right, expected) => {
    expect(calculate(left, operator, right)).toBe(expected);
  });

  test.each([0, -0])('rejects division by zero (%s)', (zero) => {
    expect(() => calculate(5, '/', zero)).toThrow('Cannot divide by zero.');
  });

  test.each([NaN, Infinity, -Infinity, '2', null, undefined])(
    'rejects invalid operand %s',
    (invalid) => {
      expect(() => calculate(invalid, '+', 1)).toThrow('operands must be finite numbers');
      expect(() => calculate(1, '+', invalid)).toThrow('operands must be finite numbers');
    },
  );

  test('rejects unsupported operations', () => {
    expect(() => calculate(2, '?', 3)).toThrow('Invalid operation');
  });

  test('rejects non-finite results', () => {
    expect(() => calculate(Number.MAX_VALUE, '*', 2)).toThrow('Result is not a finite number');
  });
});

describe('modulo', () => {
  test.each([
    [5, 2, 1],
    [10, 3, 1],
    [-10, 3, -1],
    [10, -3, 1],
    [0, 3, 0],
    [5.5, 2, 1.5],
  ])('%s %% %s = %s', (a, b, expected) => {
    expect(modulo(a, b)).toBe(expected);
  });

  test.each([0, -0])('rejects a zero divisor (%s)', (zero) => {
    expect(() => modulo(3, zero)).toThrow('zero divisor');
  });

  test('rejects non-finite operands', () => {
    expect(() => modulo(Infinity, 2)).toThrow('finite numbers');
    expect(() => modulo(2, NaN)).toThrow('finite numbers');
  });
});

describe('power', () => {
  test.each([
    [2, 3, 8],
    [2, 0, 1],
    [2, -2, 0.25],
    [-2, 3, -8],
    [9, 0.5, 3],
  ])('%s ^ %s = %s', (base, exponent, expected) => {
    expect(power(base, exponent)).toBe(expected);
  });

  test('rejects invalid operands and non-finite results', () => {
    expect(() => power(Infinity, 2)).toThrow('finite numbers');
    expect(() => power(2, NaN)).toThrow('finite numbers');
    expect(() => power(-1, 0.5)).toThrow('Result is not a finite number');
    expect(() => power(0, -1)).toThrow('Result is not a finite number');
    expect(() => power(1e308, 2)).toThrow('Result is not a finite number');
  });
});

describe('squareRoot', () => {
  test.each([[16, 4], [9, 3], [0, 0], [0.25, 0.5]])('sqrt(%s) = %s', (n, expected) => {
    expect(squareRoot(n)).toBe(expected);
  });

  test('rejects negative and non-finite inputs', () => {
    expect(() => squareRoot(-1)).toThrow('negative number');
    expect(() => squareRoot(Infinity)).toThrow('finite numbers');
    expect(() => squareRoot(NaN)).toThrow('finite numbers');
  });
});

describe('calculator CLI', () => {
  const calculatorPath = path.join(__dirname, '..', 'calculator.js');
  const run = (...args) => spawnSync(process.execPath, [calculatorPath, ...args], {
    encoding: 'utf8',
  });

  test.each([
    [['2', '+', '3'], '5'],
    [['10', '-', '4'], '6'],
    [['45', '*', '2'], '90'],
    [['20', '/', '5'], '4'],
    [['1e2', '+', '.5'], '100.5'],
    [['5', '%', '2'], '1'],
    [['2', '^', '3'], '8'],
    [['sqrt', '16'], '4'],
  ])('prints the result of %j', (args, expected) => {
    const result = run(...args);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(expected);
    expect(result.stderr).toBe('');
  });

  test.each([
    [['1', '/', '0'], /divide by zero/i],
    [['1', '/', '-0'], /divide by zero/i],
    [['abc', '+', '1'], /invalid input/i],
    [['', '+', '1'], /invalid input/i],
    [['1e999', '+', '1'], /finite numbers/i],
    [['1', '?', '2'], /invalid operation/i],
    [['1', '+'], /usage/i],
    [['1', '+', '2', '3'], /usage/i],
    [['1e308', '*', '2'], /result is not a finite number/i],
    [['1', '%', '0'], /zero divisor/i],
    [['5', '%', '-0'], /zero divisor/i],
    [['-1', '^', '.5'], /result is not a finite number/i],
    [['sqrt', '-1'], /negative number/i],
    [['sqrt', '1e999'], /finite numbers/i],
    [['sqrt', 'abc'], /invalid input/i],
    [['sqrt', '9', '2'], /invalid input/i],
  ])('reports an error for %j', (args, message) => {
    const result = run(...args);
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).toMatch(message);
  });
});
