const WIN_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const restartBtn = document.getElementById('restart');
const modeBtn = document.getElementById('mode');
const paletteBtn = document.getElementById('palette');

let cells = [];
let board = Array(9).fill(null); // 'X'|'O'|null
let current = 'X';
let running = true;

// modes: 0 = vs CPU, 1 = 2 Player (local), 2 = Multiplayer (placeholder/no network)
let modeIndex = 0;
const MODES = ['Play vs CPU','2 Player','Multiplayer'];
let vsCpu = true;

function createBoard(){
  boardEl.innerHTML = '';
  cells = [];
  for(let i=0;i<9;i++){
    const cell = document.createElement('button');
    cell.className = 'cell';
    cell.type = 'button';
    cell.dataset.index = i;
    // remove any player tag
    cell.dataset.player = '';
    cell.setAttribute('aria-label', `Cell ${i+1}`);
    cell.addEventListener('click', onCellClick, {passive:true});
    boardEl.appendChild(cell);
    cells.push(cell);
  }
}

function setStatus(){
  if(!running) return;
  statusEl.textContent = `${current}'s turn`;
}

function onCellClick(e){
  const idx = Number(e.currentTarget.dataset.index);
  if(!running || board[idx]) return;
  playMove(idx, current);
  if(vsCpu && running && current === 'O'){
    // CPU turn - simple unbeatable minimax for small board
    const cpuIdx = bestMove(board, 'O');
    setTimeout(()=>{ if(running) playMove(cpuIdx,'O') }, 220);
  }
}

function playMove(idx, player){
  board[idx] = player;
  const el = cells[idx];
  el.textContent = player;
  // tag for CSS coloring
  el.dataset.player = player;
  el.classList.add('disabled');
  const result = checkWin(board);
  if(result.win){
    running = false;
    statusEl.textContent = `${player} wins!`;
    highlightWin(result.line);
    return;
  }
  if(board.every(Boolean)){
    running = false;
    statusEl.textContent = `It's a tie`;
    return;
  }
  current = player === 'X' ? 'O' : 'X';
  setStatus();
  // If playing human vs human and next is human, nothing else.
}

function highlightWin(line){
  line.forEach(i=>cells[i].classList.add('win'));
}

function checkWin(b){
  for(const combo of WIN_COMBOS){
    const [a,b1,c] = combo;
    if(b[a] && b[a] === b[b1] && b[a] === b[c]){
      return {win:true, line:combo, player:b[a]};
    }
  }
  return {win:false};
}

function restart(){
  board = Array(9).fill(null);
  current = 'X';
  running = true;
  createBoard();
  setStatus();
}

// Minimax implementation (small board; fine for UI)
function bestMove(boardState, player){
  const opponent = player === 'X' ? 'O' : 'X';
  const empty = boardState.map((v,i)=>v?null:i).filter(v=>v!==null);

  function score(state){
    const res = checkWin(state);
    if(res.win){
      return res.player === player ? 10 : -10;
    }
    if(state.every(Boolean)) return 0;
    return null;
  }

  function minimax(state, turn){
    const s = score(state);
    if(s !== null) return {score:s};
    const moves = [];
    for(let i=0;i<9;i++){
      if(state[i]) continue;
      const copy = state.slice();
      copy[i] = turn;
      const next = minimax(copy, turn === player ? opponent : player);
      moves.push({idx:i,score:next.score});
    }
    if(turn === player){
      // maximize
      let best = moves[0];
      for(const m of moves) if(m.score > best.score) best = m;
      return best;
    } else {
      // minimize
      let best = moves[0];
      for(const m of moves) if(m.score < best.score) best = m;
      return best;
    }
  }

  // If first move, pick center or corner for speed
  if(boardState.every(v=>v===null)){
    return 4;
  }
  const move = minimax(boardState.slice(), player);
  return move.idx;
}

function applyMode(){
  const label = MODES[modeIndex];
  modeBtn.textContent = label;
  if(modeIndex === 0){
    vsCpu = true;
  } else {
    vsCpu = false;
  }
  // For Multiplayer mode (index 2) we just show label; no network implemented.
  restart();
}

const PALETTES = [
  {accent:'#1f7a5f','--bg':'#fff9f2','--card':'#ffffff'},
  {accent:'#8b5cf6','--bg':'#f8f2ff','--card':'#ffffff'},
  {accent:'#f59e0b','--bg':'#fff7ed','--card':'#ffffff'},
  {accent:'#ef4444','--bg':'#fff7f7','--card':'#ffffff'}
];
let paletteIndex = 0;
function applyPalette(i){
  const p = PALETTES[i % PALETTES.length];
  const root = document.documentElement.style;
  root.setProperty('--accent', p.accent);
  root.setProperty('--bg', p['--bg']);
  root.setProperty('--card', p['--card']);
  paletteBtn.style.background = p.accent;
  paletteBtn.style.color = '#fff';
}

restartBtn.addEventListener('click', ()=>{ restart(); });
modeBtn.addEventListener('click', ()=>{
  modeIndex = (modeIndex + 1) % MODES.length;
  applyMode();
});
paletteBtn.addEventListener('click', ()=>{
  paletteIndex = (paletteIndex + 1) % PALETTES.length;
  applyPalette(paletteIndex);
});

// initialize
applyPalette(paletteIndex);
applyMode();
createBoard();
setStatus();