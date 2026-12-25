// Supports addition (+), subtraction (-), multiplication (*), and division (/).
const usage = 'Usage: node src/calculator.js <number> <+|-|*|/> <number>';
const numberPattern = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;

function calculate(left, operator, right) {
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    throw new Error('Invalid input: operands must be finite numbers.');
  }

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
    default:
      throw new Error(`Invalid operation: ${operator}.\n${usage}`);
  }

  if (!Number.isFinite(result)) {
    throw new Error('Result is not a finite number.');
  }
  return result;
}

function main(args) {
  try {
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

module.exports = { calculate };
