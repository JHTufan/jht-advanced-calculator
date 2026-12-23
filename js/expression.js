/* Safe expression tokenizer + recursive-descent parser. No eval(). */
function tokenize(expression) {
  const tokens = [];
  let i = 0;
  const source = expression.replace(/[−]/g, "-").replace(/[×]/g, "*").replace(/[÷]/g, "/");

  while (i < source.length) {
    const ch = source[i];
    if (/\s/.test(ch)) { i++; continue; }

    if (/[0-9.]/.test(ch)) {
      let raw = "";
      let dots = 0;
      while (i < source.length && /[0-9.]/.test(source[i])) {
        if (source[i] === ".") dots++;
        raw += source[i++];
      }
      if (dots > 1 || raw === ".") throw new Error("Invalid number");
      tokens.push({ type: "number", value: Number(raw) });
      continue;
    }

    if (ch === "π") { tokens.push({ type: "constant", value: "pi" }); i++; continue; }
    if (ch === "√") { tokens.push({ type: "function", value: "sqrt" }); i++; continue; }

    if ("+-*/^%!".includes(ch)) {
      tokens.push({ type: ch === "%" || ch === "!" ? "postfix" : "operator", value: ch });
      i++; continue;
    }

    if (ch === "(" || ch === ")") {
      tokens.push({ type: "parenthesis", value: ch }); i++; continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      let name = "";
      while (i < source.length && /[a-zA-Z]/.test(source[i])) name += source[i++];
      name = name.toLowerCase();
      if (name === "pi" || name === "e") tokens.push({ type: "constant", value: name });
      else tokens.push({ type: "function", value: name });
      continue;
    }

    throw new Error("Invalid character: " + ch);
  }
  return tokens;
}

function addImplicitMultiplication(tokens) {
  const out = [];
  for (const token of tokens) {
    const prev = out[out.length - 1];
    const prevEndsValue = prev && (
      prev.type === "number" || prev.type === "constant" ||
      prev.value === ")" || prev.type === "postfix"
    );
    const currentStartsValue = token && (
      token.type === "number" || token.type === "constant" ||
      token.type === "function" || token.value === "("
    );
    if (prevEndsValue && currentStartsValue) out.push({ type: "operator", value: "*" });
    out.push(token);
  }
  return out;
}

function evaluateExpression(expression) {
  const tokens = addImplicitMultiplication(tokenize(expression));
  let pos = 0;
  const peek = () => tokens[pos];
  const match = (value) => peek()?.value === value;
  const expect = (value) => {
    if (!match(value)) throw new Error("Expected " + value);
    return tokens[pos++];
  };

  function parseExpression() {
    let value = parseTerm();
    while (match("+") || match("-")) {
      const op = tokens[pos++].value;
      const right = parseTerm();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }

  function parseTerm() {
    let value = parseUnary();
    while (match("*") || match("/")) {
      const op = tokens[pos++].value;
      const right = parseUnary();
      if (op === "/" && right === 0) throw new Error("Division by zero");
      value = op === "*" ? value * right : value / right;
    }
    return value;
  }

  function parseUnary() {
    if (match("+")) { pos++; return parseUnary(); }
    if (match("-")) { pos++; return -parseUnary(); }
    return parsePower();
  }

  function parsePower() {
    const left = parsePostfix();
    if (match("^")) {
      pos++;
      return Math.pow(left, parseUnary());
    }
    return left;
  }

  function parsePostfix() {
    let value = parsePrimary();
    while (peek()?.type === "postfix") {
      const op = tokens[pos++].value;
      if (op === "%") value /= 100;
      if (op === "!") {
        if (!Number.isInteger(value) || value < 0 || value > 170) throw new Error("Factorial requires an integer from 0 to 170");
        let result = 1;
        for (let n = 2; n <= value; n++) result *= n;
        value = result;
      }
    }
    return value;
  }

  function parsePrimary() {
    const token = peek();
    if (!token) throw new Error("Incomplete expression");

    if (token.type === "number") { pos++; return token.value; }
    if (token.type === "constant") {
      pos++;
      return token.value === "pi" ? Math.PI : Math.E;
    }
    if (token.value === "(") {
      pos++;
      const value = parseExpression();
      expect(")");
      return value;
    }
    if (token.type === "function") {
      pos++;
      const name = token.value;
      expect("(");
      const argument = parseExpression();
      expect(")");
      return Scientific.calculate(name, argument);
    }
    throw new Error("Unexpected token: " + token.value);
  }

  if (tokens.length === 0) throw new Error("Enter an expression");
  const result = parseExpression();
  if (pos !== tokens.length) throw new Error("Unexpected token: " + tokens[pos].value);
  if (!Number.isFinite(result)) throw new Error("Result is not finite");
  return Number(result.toPrecision(12));
}
