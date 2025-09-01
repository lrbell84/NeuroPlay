const NeuroPlay = (() => {
  let version = 'free';
  const el = (id)=>document.getElementById(id);

  function setVersion(v){
    version = v;
    el('versionDisplay').textContent = 'Current Version: ' + (v==='free'?'Free Trial':v==='pro'?'Pro':'Full');
    for (const b of [el('verFree'), el('verPro'), el('verFull')]) b.setAttribute('aria-pressed','false');
    ({free:el('verFree'), pro:el('verPro'), full:el('verFull')})[v].setAttribute('aria-pressed','true');
    if(v==='free'){ el('history').innerHTML = '<em>History disabled in Free Trial</em>'; }
    else renderHistory();
  }

  function setTheme(theme, reason){
    const prefs = NeuroTrace.getJSON('prefs', { intensity:1, hiContrast:false, reduceMotion:false });
    NeuroTheme.apply(theme, prefs);
    el('themeName').textContent = theme;
    el('themeDot').style.background = getComputedStyle(document.documentElement).getPropertyValue('--dot');

    if(version!=='free'){
      NeuroTrace.pushHistory({ theme, reason });
      if(version==='full') renderHistory();
    }
  }

  function renderHistory(){
    const logs = NeuroTrace.getJSON('history', []).slice(-30).reverse();
    el('history').innerHTML = logs.map(x => `<div>🡆 <strong>${x.theme}</strong> — ${x.reason} <span style="opacity:.7">(${new Date(x.t).toLocaleTimeString()})</span></div>`).join('') || '<em>No mutations yet.</em>';
  }

  function analyzeText(){
    const text = el('input').value.trim();
    const sense = NeuroSense.analyze(text);
    const cadence = NeuroSense.cadenceHint();
    const prefs = NeuroTrace.getJSON('prefs', { intensity:1 });
    el('kpiPace').textContent = Math.round(NeuroSense.avgInterval() || 0) || '–';
    el('kpiCadence').textContent = cadence.hint;
    el('kpiMood').textContent = sense.score.toFixed(2);
    const resolve = NeuroSense.resolveTheme(sense, cadence, prefs.intensity);
    setTheme(resolve.theme, resolve.reason);

    NeuroWidgets.meters({ sent: sense.score, aros: sense.arousal, eng: NeuroPulse.value });
    if (sense.score > 1) NeuroWidgets.bubble('😊 Uplift');
    if (sense.score < -1) NeuroWidgets.bubble('⚠️ Calm assist');
    if (/thank|love|great/i.test(text)) NeuroWidgets.bubble('✨ Glad to help');
    if (/confus|stuck|help/i.test(text)) NeuroWidgets.bubble('🧭 Guidance ready');

    if (version !== 'free'){ el('suggest').disabled = false; } else { el('suggest').disabled = true; }
  }

  function suggestPrompt(){
    const tips = [
      'Try describing how the UI could reassure you right now.',
      'What would reduce friction in this flow? Type it out.',
      'Add 3 words that match your mood (e.g., calm, hopeful, curious).',
      'What color would feel better? (blue/green/warm)'
    ];
    el('input').value = tips[Math.floor(Math.random()*tips.length)];
    analyzeText();
  }

  function exportSession(){
    const data = {
      history: NeuroTrace.getJSON('history', []),
      prefs: NeuroTrace.getJSON('prefs', {})
    };
    const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'neuroplay-session.json';
    a.click();
  }

  function importSession(file){
    const reader = new FileReader();
    reader.onload = () => {
      try{
        const data = JSON.parse(reader.result);
        if (data.history) NeuroTrace.setJSON('history', data.history);
        if (data.prefs) NeuroTrace.setJSON('prefs', data.prefs);
        renderHistory();
      } catch(e){ alert('Invalid session file'); }
    };
    reader.readAsText(file);
  }

  function bindEvents(){
    el('analyze').addEventListener('click', analyzeText);
    el('suggest').addEventListener('click', suggestPrompt);
    el('randomize').addEventListener('click', () => {
      const moods = ['I LOVE this!','I am frustrated with the flow','This seems fine. Not sure yet','THANK YOU','Help, I\'m confused!!!'];
      el('input').value = moods[Math.floor(Math.random()*moods.length)];
      analyzeText();
    });
    el('reset').addEventListener('click', () => { NeuroTrace.clear(); setTheme('neutral','memory cleared'); });
    el('export').addEventListener('click', exportSession);
    el('import').addEventListener('change', (e)=> importSession(e.target.files[0]));
    el('demoPos').addEventListener('click', ()=>{ el('input').value = "I'm excited and curious — this looks great!"; analyzeText(); });
    el('demoNeg').addEventListener('click', ()=>{ el('input').value = "I'm frustrated and tired. This feels confusing."; analyzeText(); });
    el('demoNeu').addEventListener('click', ()=>{ el('input').value = "This seems okay, just exploring."; analyzeText(); });
    el('verFree').addEventListener('click', ()=>setVersion('free'));
    el('verPro').addEventListener('click', ()=>setVersion('pro'));
    el('verFull').addEventListener('click', ()=>setVersion('full'));
    el('privacy').addEventListener('change', (e)=>{
      const on = e.target.checked;
      if (on) { NeuroTrace.setJSON('history', []); el('history').innerHTML = '<em>Privacy mode: history disabled</em>'; }
      NeuroTrace.setJSON('privacy', on);
    });
    el('intensity').addEventListener('input', (e)=>{
      const prefs = NeuroTrace.getJSON('prefs', {});
      prefs.intensity = parseFloat(e.target.value); NeuroTrace.setJSON('prefs', prefs);
    });
    el('hiContrast').addEventListener('change', (e)=>{
      const prefs = NeuroTrace.getJSON('prefs', {});
      prefs.hiContrast = e.target.checked; NeuroTrace.setJSON('prefs', prefs);
      analyzeText();
    });
    el('reduceMotion').addEventListener('change', (e)=>{
      const prefs = NeuroTrace.getJSON('prefs', {});
      prefs.reduceMotion = e.target.checked; NeuroTrace.setJSON('prefs', prefs);
      analyzeText();
    });
    NeuroPulse.onChange((score)=>{
      el('kpiEngage').textContent = String(score);
      NeuroWidgets.meters({ eng: score, sent: parseFloat(el('kpiMood').textContent)||0, aros: 3 });
    });
  }

  function boot(){
    const savedPrefs = NeuroTrace.getJSON('prefs', { intensity:1, hiContrast:false, reduceMotion:false });
    el('intensity').value = savedPrefs.intensity ?? 1;
    el('hiContrast').checked = !!savedPrefs.hiContrast;
    el('reduceMotion').checked = !!savedPrefs.reduceMotion;
    setVersion('free');
    setTheme(NeuroSense.bootstrapTheme(), 'bootstrap state');
    NeuroPulse.init();
    bindEvents();
  }

  return { boot, setVersion };
})();

document.addEventListener('DOMContentLoaded', NeuroPlay.boot);