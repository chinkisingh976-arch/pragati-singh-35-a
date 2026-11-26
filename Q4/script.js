// ---------- Page styling (through JavaScript) ----------
document.body.style.margin = '0';
document.body.style.minHeight = '100vh';
document.body.style.display = 'flex';
document.body.style.flexDirection = 'column';
document.body.style.justifyContent = 'center';
document.body.style.alignItems = 'center';
document.body.style.background = '#2c3e50';
document.body.style.fontFamily = 'Arial, sans-serif';
 
// ---------- Heading ----------
const heading = document.createElement('h1');
heading.textContent = 'Chessboard';
heading.style.color = '#ffffff';
document.body.appendChild(heading);
 
// ---------- Board container ----------
const SQUARE = 70;
const board = document.createElement('div');
board.style.display = 'grid';
board.style.gridTemplateColumns = 'repeat(8, ' + SQUARE + 'px)';
board.style.gridTemplateRows = 'repeat(8, ' + SQUARE + 'px)';
board.style.border = '8px solid #5d4037';
board.style.boxShadow = '0 0 20px rgba(0,0,0,0.6)';
document.body.appendChild(board);
 
// ---------- Pieces (solid symbols for both sides, colour is applied by JS) ----------
const backRank = ['♜', '♞', '♝', '♛', '♚', '♝', '♞', '♜'];
const pawn = '♟\uFE0E';
 
function getPiece(row, col) {
  if (row === 0) return { symbol: backRank[col], color: 'black' };
  if (row === 1) return { symbol: pawn, color: 'black' };
  if (row === 6) return { symbol: pawn, color: 'white' };
  if (row === 7) return { symbol: backRank[col], color: 'white' };
  return null;
}
 
// ---------- Create 64 squares ----------
for (let row = 0; row < 8; row++) {
  for (let col = 0; col < 8; col++) {
    const square = document.createElement('div');
    square.style.width = SQUARE + 'px';
    square.style.height = SQUARE + 'px';
    square.style.display = 'flex';
    square.style.justifyContent = 'center';
    square.style.alignItems = 'center';
    square.style.fontSize = '48px';
    square.style.userSelect = 'none';
    square.style.background = ((row + col) % 2 === 0) ? '#f0d9b5' : '#b58863';
 
    const piece = getPiece(row, col);
    if (piece) {
      square.textContent = piece.symbol;
      if (piece.color === 'white') {
        square.style.color = '#ffffff';
        square.style.textShadow = '0 0 2px #000, 0 0 2px #000, 0 0 3px #000';
      } else {
        square.style.color = '#000000';
      }
    }
    board.appendChild(square);
  }
}
