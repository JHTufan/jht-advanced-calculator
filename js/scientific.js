/* Scientific operations. Trigonometry uses the selected angle mode. */
const Scientific = {
  angleMode: StorageManager.get("ac-angle-mode", "DEG"),

  calculate(name, value) {
    const x = Number(value);
    let result;
    const radians = this.angleMode === "DEG" ? x * Math.PI / 180 : x;

    switch (name.toLowerCase()) {
      case "sin": result = Math.sin(radians); break;
      case "cos": result = Math.cos(radians); break;
      case "tan":
        if (Math.abs(Math.cos(radians)) < 1e-12) throw new Error("Undefined tangent");
        result = Math.tan(radians);
        break;
      case "log": result = x > 0 ? Math.log10(x) : NaN; break;
      case "ln": result = x > 0 ? Math.log(x) : NaN; break;
      case "sqrt": result = x >= 0 ? Math.sqrt(x) : NaN; break;
      default: throw new Error("Unknown function: " + name);
    }

    if (!Number.isFinite(result)) throw new Error("Invalid scientific operation");
    return result;
  }
};
