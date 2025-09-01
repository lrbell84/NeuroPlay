const NeuroTheme = (() => {
  function apply(theme, options={}){
    const { intensity=1, hiContrast=false, reduceMotion=false } = options;
    document.body.setAttribute('data-theme', theme);
    document.documentElement.style.setProperty('--accent', theme==='negative' ? '#ef4444' : theme==='positive' ? '#10b981' : '#6366f1');
    document.documentElement.style.setProperty('--accent-weak', theme==='negative' ? '#fee2e2' : theme==='positive' ? '#d1fae5' : '#eef2ff');
    if(hiContrast){
      document.documentElement.style.setProperty('--border', '#111');
      document.documentElement.style.setProperty('--surface-2', '#ffffff');
    } else {
      document.documentElement.style.setProperty('--border', '#d1d5db');
      document.documentElement.style.setProperty('--surface-2', '#f8fafc');
    }
    if(reduceMotion){ document.documentElement.style.setProperty('--shadow','none'); }
  }
  return { apply };
})();