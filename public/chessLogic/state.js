const BACK_RANK = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

export function createBoard() {
    const board = Array.from({length: 8}, () => Array(8).fill(null));
    for (let c = 0; c < 8; c++) {
        board[0][c] = { type: BACK_RANK[c], color: 'black', hasMoved: false };
        board[1][c] = { type: 'pawn', color: 'black', hasMoved: false };
        board[6][c] = { type:'pawn', color: 'white', hasMoved: false };
        board[7][c] = { type: BACK_RANK[c], color: 'white', hasMoved: false };
    }
    return board;
}

export function toCoords(id) {
    return [8 - Number(id[1]), id.charCodeAt(0) - 97];
}

// Returns a new board and leaves the old one unchanged
export function applyMove(board, from, to, promoteTo = 'queen') {
    const [fr, fc] = toCoords(from);
    const [tr, tc] = toCoords(to);
    // justDoubled only lasts for one move (needed for en passant)
    const next = board.map(row => row.map(p => p && { ...p, justDoubled: false }));
    const piece = { ...next[fr][fc], hasMoved: true };
    let captured = next[tr][tc];

    if (piece.type === 'pawn') {
        // en passant: a diagonal move onto an empty square
        if (fc !== tc && !captured) {
            captured = next[fr][tc];
            next[fr][tc] = null;
        }
        if (Math.abs(tr - fr) === 2) piece.justDoubled = true;
        if (tr === 0 || tr === 7) piece.type = promoteTo; // promotion
    }

    // castling: the King moves two squares and the Rook jumps over it
    if (piece.type === 'king' && Math.abs(tc - fc) === 2) {
        const rookFrom = tc > fc ? 7 : 0;
        const rookTo = (fc + tc) / 2;
        next[fr][rookTo] = { ...next[fr][rookFrom], hasMoved: true };
        next[fr][rookFrom] = null;
    }

    next[tr][tc] = piece;
    next[fr][fc] = null;
    return { board: next, captured };
}