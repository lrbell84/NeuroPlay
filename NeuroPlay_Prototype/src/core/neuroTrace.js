const NeuroTrace = {
  getJSON(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  setJSON(key, val) { localStorage.setItem(key, JSON.stringify(val)); },
  clear() { localStorage.clear(); },
  pushHistory(entry) {
    const hist = this.getJSON('history', []);
    hist.push({ ...entry, t: Date.now() });
    this.setJSON('history', hist.slice(-200));
  }
};