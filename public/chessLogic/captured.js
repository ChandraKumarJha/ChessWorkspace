const SYMBOLS = {
  white: { pawn: '♙', knight: '♘', bishop: '♗', rook: '♖', queen: '♕' },
  black: { pawn: '♟', knight: '♞', bishop: '♝', rook: '♜', queen: '♛' },
};
const ORDER = ['pawn', 'knight', 'bishop', 'rook', 'queen'];

const captured = { white: [], black: [] }; // keyed by who did the capturing

export function addCapture(piece) {
  // piece = the piece that was taken, e.g. { type: 'knight', color: 'black' }
  const by = piece.color === 'white' ? 'black' : 'white';
  captured[by].push(piece);
  render(by, piece.type);
}

export function resetCaptured() {
  for (const side of ['white', 'black']) {
    captured[side] = [];
    render(side);
  }
}

function render(side, type) {
  const sorted = [...captured[side]].sort(
    (a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type)
  );
  const img = document.createElement('img');
  img.src = `/assets/pieces/${side}/${type}.png`;
  img.alt = type;
  img.className = 'captured-image';
  document.getElementById(`${side}-captured`).append(img);
}