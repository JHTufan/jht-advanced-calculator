/* UI wiring, keyboard support, theme and angle mode */
const $ = (id) => document.getElementById(id);

function renderHistory() {
  const list = $("history-list");
  list.innerHTML = "";
  if (!HistoryManager.items.length) {
    list.innerHTML = '<p class="empty-history">No calculations yet.</p>';
    return;
  }
  HistoryManager.items.forEach((item) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "history-item";
    const expression = document.createElement("div");
    expression.className = "history-expression";
    expression.textContent = item.expression;
    const result = document.createElement("div");
    result.className = "history-result";
    result.textContent = "= " + item.result;
    card.append(expression, result);
    card.addEventListener("click", () => Calculator.setExpression(item.expression));
    list.appendChild(card);
  });
}

document.querySelectorAll("[data-value]").forEach((button) => {
  button.addEventListener("click", () => Calculator.append(button.dataset.value));
});

document.querySelectorAll("[data-function]").forEach((button) => {
  button.addEventListener("click", () => Calculator.insertFunction(button.dataset.function));
});

document.querySelectorAll("[data-constant]").forEach((button) => {
  button.addEventListener("click", () => Calculator.append(button.dataset.constant === "pi" ? "π" : "e"));
});

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;
    if (["clear", "delete", "equals", "sign", "factorial", "reciprocal", "square", "power"].includes(action)) {
      try {
        if (action === "clear") Calculator.clear();
        if (action === "delete") Calculator.delete();
        if (action === "equals") Calculator.calculate();
        if (action === "sign") Calculator.toggleSign();
        if (["factorial", "reciprocal", "square", "power"].includes(action)) Calculator.applyUnary(action);
      } catch (error) {
        $("result-preview").textContent = error.message;
      }
    } else if (action.startsWith("memory-")) {
      Calculator.memoryAction(action);
    }
  });
});

$("angle-toggle").addEventListener("click", () => {
  Scientific.angleMode = Scientific.angleMode === "DEG" ? "RAD" : "DEG";
  StorageManager.set("ac-angle-mode", Scientific.angleMode);
  $("angle-toggle").textContent = Scientific.angleMode;
  Calculator.render();
});
$("angle-toggle").textContent = Scientific.angleMode;

$("theme-toggle").addEventListener("click", () => {
  document.body.classList.toggle("light");
  StorageManager.set("ac-light-theme", document.body.classList.contains("light"));
});
if (StorageManager.get("ac-light-theme", false)) document.body.classList.add("light");

function toggleHistory(show) {
  $("history-panel").hidden = !show;
  renderHistory();
}
$("history-toggle").addEventListener("click", () => toggleHistory($("history-panel").hidden));
$("history-close").addEventListener("click", () => toggleHistory(false));
$("clear-history").addEventListener("click", () => {
  HistoryManager.clear();
  renderHistory();
});

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key;
  if (/^[0-9.]$/.test(key)) Calculator.append(key);
  else if (["+", "-", "*", "/", "^", "(", ")"].includes(key)) Calculator.append(key);
  else if (key === "Enter" || key === "=") { event.preventDefault(); try { Calculator.calculate(); } catch (error) { $("result-preview").textContent = error.message; } }
  else if (key === "Backspace") Calculator.delete();
  else if (key === "Escape") Calculator.clear();
  else if (key === "%") Calculator.append("%");
});

Calculator.render();
renderHistory();
