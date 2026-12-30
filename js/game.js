import {chooseComputerMove,LINES} from './ai.js';
import {addResult,saveState} from './stats.js';
const $=id=>document.getElementById(id);
export class TicTacToe{
 constructor(state){this.state=state;this.board=Array(9).fill(null);this.turn='X';this.finished=false;this.moves=[];this.sound=state.settings.sound;this.audio=null;this.bind();this.applySettings();this.renderStats();this.start();}
 bind(){
  $('board').addEventListener('click',e=>{const cell=e.target.closest('[data-cell]');if(cell)this.play(Number(cell.dataset.cell));});
  $('new-game').addEventListener('click',()=>this.start());
  $('undo').addEventListener('click',()=>this.undo());
  document.querySelectorAll('[data-mode]').forEach(btn=>btn.addEventListener('click',()=>{this.state.settings.mode=btn.dataset.mode;this.applySettings();this.start();saveState(this.state);}));
  $('difficulty').addEventListener('change',e=>{this.state.settings.difficulty=e.target.value;saveState(this.state);this.updateDifficulty();if(this.state.settings.mode==='cpu')this.start();});
  document.querySelectorAll('input[name="starter"]').forEach(input=>input.addEventListener('change',e=>{this.state.settings.starter=e.target.value;saveState(this.state);this.start();}));
  $('sound-toggle').addEventListener('change',e=>{this.state.settings.sound=e.target.checked;this.sound=e.target.checked;saveState(this.state);});
  $('clear-history').addEventListener('click',()=>{this.state.stats={wins:0,losses:0,draws:0};this.state.history=[];saveState(this.state);this.renderStats();});
 }
 applySettings(){
  const cpu=this.state.settings.mode==='cpu';
  document.querySelectorAll('[data-mode]').forEach(b=>{const active=b.dataset.mode===this.state.settings.mode;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active));});
  $('difficulty').disabled=!cpu;$('difficulty').closest('.setting-block').style.opacity=cpu?'1':'.45';
  $('starter-options').innerHTML=cpu?'<label class="choice"><input type="radio" name="starter" value="X"><span class="fake-radio"></span><span>Я начинаю</span></label><label class="choice"><input type="radio" name="starter" value="O"><span class="fake-radio"></span><span>ИИ начинает</span></label>':'<label class="choice"><input type="radio" name="starter" value="X"><span class="fake-radio"></span><span>Игрок X начинает</span></label><label class="choice"><input type="radio" name="starter" value="O"><span class="fake-radio"></span><span>Игрок O начинает</span></label>';
  document.querySelectorAll('input[name="starter"]').forEach(input=>{input.checked=input.value===this.state.settings.starter;input.addEventListener('change',e=>{this.state.settings.starter=e.target.value;saveState(this.state);this.start();});});
  $('x-name').textContent=cpu?'ТЫ':'ИГРОК 1';$('o-name').textContent=cpu?'ИИ':'ИГРОК 2';
  $('sound-toggle').checked=this.state.settings.sound;this.sound=this.state.settings.sound;this.updateDifficulty();
 }
 updateDifficulty(){const copy={easy:'Случайные ходы. Хороший вариант для разминки.',medium:'ИИ ищет выигрышный ход и старается блокировать тебя.',hard:'Minimax просчитывает варианты и не уступает.'};$('difficulty-help').textContent=copy[this.state.settings.difficulty];}
 start(){
  this.board=Array(9).fill(null);this.moves=[];this.finished=false;this.turn=this.state.settings.starter;this.draw();$('game-message').className='game-message';$('game-message').textContent='Партия началась. Удачи!';$('win-line').style.display='none';$('undo').disabled=true;this.updateTurn();
  if(this.isComputerTurn())setTimeout(()=>this.computerMove(),380);
 }
 isComputerTurn(){return this.state.settings.mode==='cpu'&&this.turn==='O'&&!this.finished;}
 play(index){
  if(this.finished||this.board[index]!==null||this.isComputerTurn())return;
  this.place(index,this.turn);
  if(!this.finished){this.turn=this.turn==='X'?'O':'X';this.updateTurn();if(this.isComputerTurn())setTimeout(()=>this.computerMove(),360);}
 }
 place(index,mark){
  this.moves.push({index,mark});this.board[index]=mark;this.beep(mark==='X'?420:520);
  const line=LINES.find(l=>l.every(i=>this.board[i]===mark));
  if(line){this.finished=true;line.forEach(i=>$('board').querySelector(`[data-cell="${i}"]`).classList.add('winner'));this.end(mark,line); }
  else if(this.board.every(Boolean)){this.finished=true;this.end(null);}
  this.draw();$('undo').disabled=this.moves.length===0||this.finished;
 }
 computerMove(){if(!this.isComputerTurn())return;const i=chooseComputerMove([...this.board],this.state.settings.difficulty,'O','X');if(i!==null)this.place(i,'O');if(!this.finished){this.turn='X';this.updateTurn();}}
 end(winner,line){
  const result=winner===null?'draw':(this.state.settings.mode==='pvp'?(winner==='X'?'wins':'losses'):(winner==='X'?'wins':'losses'));
  addResult(this.state,result,this.state.settings.mode);this.renderStats();
  const message=winner===null?'Ничья. Хорошая партия!':this.state.settings.mode==='pvp'?`Игрок ${winner} победил!`:(winner==='X'?'Ты победил! Отличная игра.':'Компьютер победил. Попробуешь ещё?');
  $('game-message').textContent=message;$('game-message').classList.toggle('celebrate',winner==='X');$('turn-label').textContent=winner===null?'НИЧЬЯ':`ПОБЕДА ${winner}`;this.beep(winner?'720':'300');
 }
 undo(){
  if(this.finished||!this.moves.length)return;
  const count=this.state.settings.mode==='cpu'&&this.moves.length>=2?2:1;
  for(let n=0;n<count;n++){const move=this.moves.pop();if(move)this.board[move.index]=null;}
  this.turn=this.moves.length? (this.moves[this.moves.length-1].mark==='X'?'O':'X'):this.state.settings.starter;
  this.draw();$('game-message').textContent='Ход отменён.';$('undo').disabled=!this.moves.length;this.updateTurn();
 }
 draw(){
  document.querySelectorAll('.cell').forEach((cell,i)=>{const mark=this.board[i];cell.textContent=mark==='X'?'×':mark==='O'?'○':'';cell.className='cell'+(mark?' '+mark.toLowerCase():'');cell.disabled=this.finished||Boolean(mark)||this.isComputerTurn();cell.setAttribute('aria-label',`Клетка ${i+1}${mark?', '+mark:''}`);});
 }
 updateTurn(){
  $('turn-label').textContent=`ХОД ${this.turn}`;$('player-x').classList.toggle('active-player',this.turn==='X');$('player-o').classList.toggle('active-player',this.turn==='O');
  $('undo').disabled=!this.moves.length||this.finished;
  document.querySelectorAll('.cell').forEach((cell,i)=>{cell.disabled=this.finished||Boolean(this.board[i])||this.isComputerTurn();});
 }
 renderStats(){
  $('wins').textContent=this.state.stats.wins;$('losses').textContent=this.state.stats.losses;$('draws').textContent=this.state.stats.draws;
  const list=$('recent-list');list.innerHTML='';
  if(!this.state.history.length){list.innerHTML='<div class="empty-history">Здесь появятся<br>твои последние игры.</div>';return;}
  this.state.history.slice(0,5).forEach(item=>{const label=item.result==='wins'?'Победа':item.result==='losses'?'Поражение':'Ничья';const time=new Date(item.date).toLocaleDateString('ru-RU',{day:'2-digit',month:'short'});const row=document.createElement('div');row.className='recent-item';row.innerHTML=`<span class="recent-result"><i class="result-dot ${item.result==='losses'?'loss':item.result==='draws'?'draw':''}"></i>${label}</span><span class="recent-time">${time} · ${item.mode==='cpu'?'ИИ':'PvP'}</span>`;list.append(row);});
 }
 beep(freq){if(!this.sound)return;try{this.audio??=new(window.AudioContext||window.webkitAudioContext)();const osc=this.audio.createOscillator(),gain=this.audio.createGain();osc.frequency.value=Number(freq)||400;gain.gain.setValueAtTime(.045,this.audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,this.audio.currentTime+.09);osc.connect(gain);gain.connect(this.audio.destination);osc.start();osc.stop(this.audio.currentTime+.1);}catch{/* Audio is optional. */}}
}