// Supports +, -, *, /, remainder (%), power (^), and square root (sqrt).
const usage = 'Usage: node src/calculator.js <number> <+|-|*|/|%|^> <number>\n' +
  '       node src/calculator.js sqrt <number>';
const numberPattern = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;

function requireFinite(...values) {
  if (!values.every(Number.isFinite)) {
    throw new Error('Invalid input: operands must be finite numbers.');
  }
}

function finiteResult(result) {
  if (!Number.isFinite(result)) {
    throw new Error('Result is not a finite number.');
  }
  return result;
}

function modulo(a, b) {
  requireFinite(a, b);
  if (b === 0) {
    throw new Error('Cannot calculate remainder with a zero divisor.');
  }
  return a % b;
}

function power(base, exponent) {
  requireFinite(base, exponent);
  return finiteResult(base ** exponent);
}

function squareRoot(n) {
  requireFinite(n);
  if (n < 0) {
    throw new Error('Cannot calculate the square root of a negative number.');
  }
  return Math.sqrt(n);
}

function calculate(left, operator, right) {
  requireFinite(left, right);

  let result;
  switch (operator) {
    case '+':
      result = left + right;
      break;
    case '-':
      result = left - right;
      break;
    case '*':
      result = left * right;
      break;
    case '/':
      if (right === 0) {
        throw new Error('Cannot divide by zero.');
      }
      result = left / right;
      break;
    case '%':
      result = modulo(left, right);
      break;
    case '^':
      result = power(left, right);
      break;
    default:
      throw new Error(`Invalid operation: ${operator}.\n${usage}`);
  }

  return finiteResult(result);
}

function main(args) {
  try {
    if (args.length === 2 && args[0] === 'sqrt') {
      if (!numberPattern.test(args[1])) {
        throw new Error(`Invalid input: operands must be finite numbers.\n${usage}`);
      }
      console.log(squareRoot(Number(args[1])));
      return;
    }

    if (args.length !== 3) {
      throw new Error(usage);
    }

    const [left, operator, right] = args;
    if (!numberPattern.test(left) || !numberPattern.test(right)) {
      throw new Error(`Invalid input: operands must be finite numbers.\n${usage}`);
    }

    console.log(calculate(Number(left), operator, Number(right)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = { calculate, modulo, power, squareRoot };
