const snakes  = { 16: 6, 47: 26, 49: 11, 56: 53, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78 };
const ladders = { 1: 38, 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100 };
 
const names = ['Player 1 (Red)', 'Player 2 (Blue)'];
let positions = [0, 0];   // 0 = not yet on the board
let turn = 0;
let gameOver = false;
 
const boardEl = document.getElementById('board');
const diceEl = document.getElementById('dice');
const messageEl = document.getElementById('message');
const turnText = document.getElementById('turnText');
const rollBtn = document.getElementById('rollBtn');
const resetBtn = document.getElementById('resetBtn');
 
// ----- build the 10 x 10 board (100 at top-left row, zig-zag numbering) -----
function createBoard() {
  boardEl.innerHTML = '';
  for (let r = 0; r < 10; r++) {
    const rowFromBottom = 9 - r;
    for (let c = 0; c < 10; c++) {
      let num;
      if (rowFromBottom % 2 === 0) {
        num = rowFromBottom * 10 + c + 1;        // left to right
      } else {
        num = rowFromBottom * 10 + (10 - c);     // right to left
      }
 
      const cell = document.createElement('div');
      cell.className = 'cell ' + (((r + c) % 2 === 0) ? 'light' : 'dark');
      cell.id = 'cell' + num;
 
      const numSpan = document.createElement('span');
      numSpan.className = 'num';
      numSpan.textContent = num;
      cell.appendChild(numSpan);
 
      if (snakes[num]) {
        cell.classList.add('snake');
        const n = document.createElement('span');
        n.className = 'note';
        n.textContent = '🐍→' + snakes[num];
        cell.appendChild(n);
      } else if (ladders[num]) {
        cell.classList.add('ladder');
        const n = document.createElement('span');
        n.className = 'note';
        n.textContent = '🪜→' + ladders[num];
        cell.appendChild(n);
      }
      boardEl.appendChild(cell);
    }
  }
}
 
// ----- draw the tokens on the board -----
function drawTokens() {
  document.querySelectorAll('#board .token').forEach(function (t) { t.remove(); });
  positions.forEach(function (pos, i) {
    if (pos > 0) {
      const token = document.createElement('div');
      token.className = 'token p' + i;
      document.getElementById('cell' + pos).appendChild(token);
    }
  });
}
 
function updateTurnText() {
  turnText.textContent = gameOver ? 'Game Over' : names[turn] + "'s turn";
}
 
// ----- one dice roll -----
function rollDice() {
  if (gameOver) return;
 
  const roll = Math.floor(Math.random() * 6) + 1;
  diceEl.textContent = String.fromCharCode(9855 + roll);   // ⚀ to ⚅
 
  const player = names[turn];
  let pos = positions[turn];
  let msg = player + ' rolled ' + roll + '. ';
 
  if (pos + roll > 100) {
    msg += 'Exact number needed to reach 100, so no move.';
  } else {
    pos += roll;
    msg += 'Moved to ' + pos + '. ';
 
    if (snakes[pos]) {
      msg += 'Oh no! Snake bite 🐍 — down to ' + snakes[pos] + '.';
      pos = snakes[pos];
    } else if (ladders[pos]) {
      msg += 'Great! Ladder 🪜 — up to ' + ladders[pos] + '.';
      pos = ladders[pos];
    }
    positions[turn] = pos;
 
    if (pos === 100) {
      gameOver = true;
      msg = '🎉 ' + player + ' reached 100 and WINS the game!';
      rollBtn.disabled = true;
    }
  }
 
  messageEl.textContent = msg;
  drawTokens();
 
  if (!gameOver) {
    turn = (turn + 1) % 2;
  }
  updateTurnText();
}
 
function resetGame() {
  positions = [0, 0];
  turn = 0;
  gameOver = false;
  rollBtn.disabled = false;
  diceEl.textContent = '🎲';
  messageEl.textContent = 'Player 1 starts the game.';
  drawTokens();
  updateTurnText();
}
 
rollBtn.addEventListener('click', rollDice);
resetBtn.addEventListener('click', resetGame);
 
createBoard();
drawTokens();
updateTurnText();
