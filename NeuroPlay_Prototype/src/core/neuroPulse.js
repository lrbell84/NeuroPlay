const NeuroPulse = (() => {
  let score = 0; let lastMove = Date.now(); let listeners = new Set();
  function notify(){ listeners.forEach(fn => fn(score)); }
  function clamp(v, lo=0, hi=100){ return Math.max(lo, Math.min(hi, v)); }
  function init(){
    const onMove = () => { lastMove = Date.now(); bump(2); };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('keydown', onMove);
    document.addEventListener('visibilitychange', () => bump(document.hidden ? -15 : 10));
    window.addEventListener('focus', () => bump(5));
    window.addEventListener('blur', () => bump(-10));
    setInterval(() => { const idle = Date.now() - lastMove; if (idle > 3000) bump(-1); if (idle < 500) bump(1); }, 800);
    setInterval(() => bump(-1), 1000);
  }
  function bump(delta){ score = clamp(score + delta); notify(); }
  function onChange(fn){ listeners.add(fn); }
  function off(fn){ listeners.delete(fn); }
  return { init, onChange, off, get value(){ return score; } };
})();