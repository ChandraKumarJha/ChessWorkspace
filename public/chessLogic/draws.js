import { toCoords } from './state.js';
import { getLegalMoves } from './moves.js';

const squareId = (r, c) => `${'abcdefgh'[c]}${8 - r}`;

// Two positions match only if pieces, turn, castling and en passant rights all match
export function positionKey(board, turn) {
    let key = turn;
    board.forEach((row, r) => row.forEach((piece, c) => {
        if (!piece) return;
        const id = squareId(r, c);
        key += `|${id}${piece.color}${piece.type}`;

        // an unmoved King or Rook still counts for castling
        if ((piece.type === 'king' || piece.type === 'rook') && !piece.hasMoved) key += '*';

        // en passant only counts if the capture is actually legal
        if (piece.type === 'pawn' && piece.color === turn) {
            for (const to of getLegalMoves(board, id)) {
                const [tr, tc] = toCoords(to);
                if (tc !== c && !board[tr][tc]) key += `ep${to}`;
            }
        }
    }));
    return key;
}

export function insufficientMaterial(board) {
    const others = [];
    board.forEach((row, r) => row.forEach((piece, c) => {
        if (piece && piece.type !== 'king') {
            others.push({ type: piece.type, shade: (r + c) % 2 });
        }
    }));

    // King vs King, or a single Bishop or Knight
    if (others.length === 0) return true;
    if (others.length === 1) return ['bishop', 'knight'].includes(others[0].type);
    // only Bishops, all on the same square colour
    return others.every(p => p.type === 'bishop' && p.shade === others[0].shade);
}

export function createDrawTracker(board, turn, quiet = 0) {
    const seen = new Map([[positionKey(board, turn), 1]]);
    let quietMoves = quiet; // half-moves without a capture or pawn move

        // Call after every move. Returns the draw reason, or null
    function record(board, turn, movedType, captured) {
        quietMoves = movedType === 'pawn' || captured ? 0 : quietMoves + 1;
        const key = positionKey(board, turn);
        seen.set(key, (seen.get(key) || 0) + 1);

        if (insufficientMaterial(board)) return 'Insufficient material';
        if (seen.get(key) >= 3) return 'Threefold repetition';
        if (quietMoves >= 100) return 'Fifty-move rule';
        return null;
    }

    // Returns a function that puts the counters back as they are now
    record.save = () => {
        const savedSeen = [...seen];
        const savedQuiet = quietMoves;
        return () => {
            seen.clear();
            savedSeen.forEach(([key, count]) => seen.set(key, count));
            quietMoves = savedQuiet;
        };
    };

    return record;
}