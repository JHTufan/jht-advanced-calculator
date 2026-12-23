const Calculator = {
  expression: "0",
  lastResult: null,
  memory: StorageManager.get("ac-memory", null),
  justEvaluated: false,

  setExpression(value) {
    this.expression = value || "0";
    this.justEvaluated = false;
    this.render();
  },

  append(value) {
    if (this.justEvaluated && /[0-9.(πe]/.test(value)) this.expression = "0";

    // Replace the initial zero when starting a new group or constant.
    if (this.expression === "0" && /^[0-9.]$/.test(value)) {
      this.expression = value;
    } else if (this.expression === "0" && ["(", "π", "e"].includes(value)) {
      this.expression = value;
    } else {
      this.expression += value;
    }
    this.justEvaluated = false;
    this.render();
  },

  insertFunction(name) {
    const fn = name === "sqrt" ? "sqrt(" : name + "(";
    if (this.justEvaluated) this.expression = "0";
    const match = this.expression.match(/(\d+(?:\.\d+)?)$/);
    if (match && this.expression !== "0") {
      const start = this.expression.length - match[0].length;
      this.expression = this.expression.slice(0, start) + name + "(" + match[0] + ")";
    } else {
      if (this.expression === "0") this.expression = "";
      this.expression += fn;
    }
    this.justEvaluated = false;
    this.render();
  },

  applyUnary(operator) {
    if (this.justEvaluated) this.expression = String(this.lastResult);
    if (operator === "square") this.expression += "^2";
    if (operator === "power") this.expression += "^";
    if (operator === "factorial") this.expression += "!";
    if (operator === "reciprocal") this.expression = "1/(" + this.expression + ")";
    this.justEvaluated = false;
    this.render();
  },

  toggleSign() {
    if (this.expression === "0") this.expression = "-";
    else if (/^-?\d+(?:\.\d+)?$/.test(this.expression)) {
      this.expression = this.expression.startsWith("-") ? this.expression.slice(1) : "-" + this.expression;
    } else {
      this.expression = "-(" + this.expression + ")";
    }
    this.render();
  },

  clear() {
    this.expression = "0";
    this.lastResult = null;
    this.justEvaluated = false;
    this.render();
    document.getElementById("previous-operand").textContent = "";
    document.getElementById("result-preview").textContent = "Ready";
  },

  delete() {
    if (this.justEvaluated) return this.clear();
    this.expression = this.expression.length > 1 ? this.expression.slice(0, -1) : "0";
    this.render();
  },

  completeParentheses(text) {
    let depth = 0;
    for (const ch of text) {
      if (ch === "(") depth++;
      if (ch === ")") depth--;
      if (depth < 0) throw new Error("Closing parenthesis without opening parenthesis");
    }
    if (depth > 0) text += ")".repeat(depth);
    return text;
  },

  calculate() {
    const source = this.completeParentheses(this.expression);
    const result = evaluateExpression(source);
    this.lastResult = result;
    HistoryManager.add(source, result);
    document.getElementById("previous-operand").textContent = source + " =";
    this.expression = String(result);
    this.justEvaluated = true;
    this.render();
    renderHistory();
  },

  memoryAction(action) {
    let current;
    try { current = evaluateExpression(this.completeParentheses(this.expression)); }
    catch { current = this.lastResult; }
    if (action === "memory-clear") this.memory = null;
    if (action === "memory-store") this.memory = current;
    if (action === "memory-add") this.memory = (this.memory ?? 0) + (current ?? 0);
    if (action === "memory-subtract") this.memory = (this.memory ?? 0) - (current ?? 0);
    if (action === "memory-recall" && this.memory !== null) {
      this.expression = String(this.memory);
      this.justEvaluated = false;
    }
    StorageManager.set("ac-memory", this.memory);
    this.render();
  },

  render() {
    document.getElementById("expression").textContent = this.expression;
    document.getElementById("memory-indicator").textContent =
      this.memory === null ? "Memory empty" : "Memory: " + this.memory;
    const preview = document.getElementById("result-preview");
    try {
      const completed = this.completeParentheses(this.expression);
      const result = evaluateExpression(completed);
      preview.textContent = Number.isFinite(result) ? "≈ " + result : "";
    } catch {
      preview.textContent = this.expression === "0" ? "Ready" : "";
    }
  }
};
