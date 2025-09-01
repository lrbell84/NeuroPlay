const NeuroWidgets = (() => {
  const bubbles = document.getElementById('reactionStream');
  function bubble(text){
    const el = document.createElement('span');
    el.className = 'bubble';
    el.textContent = text;
    bubbles.prepend(el);
    setTimeout(()=>el.remove(), 2500);
  }
  function meters({sent=0, aros=0, eng=0}){
    const s = Math.max(0, Math.min(100, (sent+3)/6*100));
    const a = Math.max(0, Math.min(100, aros/5*100));
    const e = Math.max(0, Math.min(100, eng));
    const set = (id, v) => document.getElementById(id).style.width = v + '%';
    set('gSent', s); set('gAros', a); set('gEng', e);
  }
  return { bubble, meters };
})();