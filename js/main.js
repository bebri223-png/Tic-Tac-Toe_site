import {loadState,resetState,saveState} from './stats.js';
import {TicTacToe} from './game.js';
const state=loadState();
const game=new TicTacToe(state);
const pages={game:document.getElementById('game-page'),contacts:document.getElementById('contacts-page')};
document.querySelectorAll('[data-page]').forEach(button=>button.addEventListener('click',()=>{
 const target=button.dataset.page;
 document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b===button));
 Object.entries(pages).forEach(([key,page])=>page.classList.toggle('active',key===target));
 window.scrollTo({top:0,behavior:'smooth'});
}));
document.getElementById('clear-history').addEventListener('click',()=>{
 const fresh=resetState();Object.assign(state,fresh);game.renderStats();
 const toast=document.getElementById('toast');toast.textContent='Статистика сброшена';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1800);
});
window.addEventListener('beforeunload',()=>saveState(state));