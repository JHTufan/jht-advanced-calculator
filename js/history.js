const HistoryManager = {
  items: StorageManager.get("ac-history", []),
  add(expression, result) {
    this.items.unshift({ expression, result: String(result), time: Date.now() });
    this.items = this.items.slice(0, 50);
    StorageManager.set("ac-history", this.items);
  },
  clear() {
    this.items = [];
    StorageManager.set("ac-history", this.items);
  }
};
