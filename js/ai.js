const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const available = board => board.map((v,i)=>v===null?i:-1).filter(i=>i!==-1);
function winningMove(board, mark){for(const line of LINES){const vals=line.map(i=>board[i]);if(vals.filter(v=>v===mark).length===2&&vals.includes(null))return line[vals.indexOf(null)];}return null;}
function minimax(board, maximizing, ai, human, depth=0){
 const winner=LINES.find(line=>line.every(i=>board[i]===ai))?ai:LINES.find(line=>line.every(i=>board[i]===human))?human:null;
 if(winner===ai)return 10-depth;if(winner===human)return depth-10;if(!board.includes(null))return 0;
 let best=maximizing?-Infinity:Infinity;
 for(const i of available(board)){board[i]=maximizing?ai:human;const score=minimax(board,!maximizing,ai,human,depth+1);board[i]=null;best=maximizing?Math.max(best,score):Math.min(best,score);}
 return best;
}
export function chooseComputerMove(board, difficulty, ai='O', human='X'){
 const moves=available(board);if(!moves.length)return null;
 if(difficulty==='easy')return moves[Math.floor(Math.random()*moves.length)];
 if(difficulty==='medium'){
  const win=winningMove(board,ai);if(win!==null)return win;
  const block=winningMove(board,human);if(block!==null)return block;
  if(board[4]===null)return 4;
  const corners=[0,2,6,8].filter(i=>board[i]===null);if(corners.length)return corners[Math.floor(Math.random()*corners.length)];
  return moves[Math.floor(Math.random()*moves.length)];
 }
 let best=-Infinity,choice=moves[0];
 for(const i of moves){board[i]=ai;const score=minimax(board,false,ai,human);board[i]=null;if(score>best){best=score;choice=i;}}
 return choice;
}
export { LINES };