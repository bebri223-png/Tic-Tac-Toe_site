const KEY='xo-site-state-v1';
const defaults={stats:{wins:0,losses:0,draws:0},history:[],settings:{mode:'cpu',difficulty:'medium',starter:'X',sound:true}};
export function loadState(){try{const saved=JSON.parse(localStorage.getItem(KEY));return {...defaults,...saved,stats:{...defaults.stats,...saved?.stats},settings:{...defaults.settings,...saved?.settings},history:Array.isArray(saved?.history)?saved.history:[]};}catch{return structuredClone(defaults);}}
export function saveState(state){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{/* Storage may be disabled. */}}
export function addResult(state,result,mode){state.stats[result]++;state.history.unshift({result,mode,date:Date.now()});state.history=state.history.slice(0,8);saveState(state);}
export function resetState(){localStorage.removeItem(KEY);return structuredClone(defaults);}