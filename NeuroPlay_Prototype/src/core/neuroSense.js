const NeuroSense = (() => {
  let intervals = []; let lastKeyTime = 0;
  const NEGATORS = new Set(['not','no','never','hardly','barely','scarcely',"isn't","can't","won't","don't"]);
  let lex = {};
  async function loadLexicon(){
    try {
      const res = await fetch('src/data/lexicon.json');
      lex = await res.json();
    } catch { lex = {}; }
  }
  function tokenize(text){
    return text.toLowerCase().replace(/[^\p{L}\p{N}\s!?.:()@#]/gu,'').split(/\s+/).filter(Boolean);
  }
  function analyze(text){
    let sentiment = 0, arousal = 0;
    const tokens = tokenize(text);
    let negateNext = false;
    for (const t of tokens){
      if (NEGATORS.has(t)){ negateNext = true; continue; }
      const s = (lex[t]?.s ?? 0);
      const a = (lex[t]?.a ?? 0);
      let sc = s; if (negateNext) sc = -sc, negateNext = false;
      sentiment += sc; arousal += a;
    }
    const excl = (text.match(/!/g)||[]).length;
    const caps = /[A-Z]{3,}/.test(text);
    const emojisPos = (text.match(/[\u263A\u{1F60A}-\u{1F64F}\u{1F389}\u{1F44D}]/gu)||[]).length;
    const emojisNeg = (text.match(/[\u2639\u{1F62D}\u{1F620}\u{1F494}\u{1F615}]/gu)||[]).length;
    arousal += Math.min(5, excl) * 0.3 + (caps ? 0.8 : 0) + (emojisPos+emojisNeg)*0.2;
    sentiment += (emojisPos - emojisNeg) * 0.6;
    const avg = avgInterval();
    if (avg){ if (avg < 90) arousal += 0.8; else if (avg > 240) arousal -= 0.4; }
    const sNorm = Math.max(-3, Math.min(3, sentiment));
    const aNorm = Math.max(0, Math.min(5, 2.5 + arousal/2));
    return { score: sNorm, arousal: aNorm, tokens };
  }
  function cadenceHint(){
    if (intervals.length < 3) return { hint: 'neutral' };
    const avg = avgInterval();
    if (avg < 80) return { hint: 'fast' };
    if (avg > 250) return { hint: 'slow' };
    return { hint: 'neutral' };
  }
  function avgInterval(){ return intervals.length ? intervals.reduce((a,b)=>a+b,0)/intervals.length : null; }
  function resolveTheme(sense, cadence, intensity=1){
    if (sense.score > 0.6*intensity) return { theme:'positive', reason:'positive sentiment' };
    if (sense.score < -0.6*intensity) return { theme:'negative', reason:'negative sentiment' };
    if (cadence.hint === 'fast' || sense.arousal > 3.5*intensity) return { theme:'negative', reason:'high arousal' };
    return { theme:'neutral', reason:'balanced state' };
  }
  document.addEventListener('keydown', () => {
    const now = Date.now();
    if (lastKeyTime) intervals.push(now - lastKeyTime), intervals = intervals.slice(-60);
    lastKeyTime = now;
  });
  loadLexicon();
  return { analyze, cadenceHint, avgInterval, resolveTheme, bootstrapTheme: ()=>'neutral' };
})();