import { toCoords, applyMove } from './state.js';

const STRAIGHT = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAGONAL = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const KNIGHT = [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];

const RULES = {
    rook:   { dirs: STRAIGHT, slides: true },
    bishop: { dirs: DIAGONAL, slides: true },
    queen:  { dirs: [...STRAIGHT, ...DIAGONAL], slides: true },
    knight: { dirs: KNIGHT, slides: false },
    king:   { dirs: [...STRAIGHT, ...DIAGONAL], slides: false },
};

const onBoard = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const toId = (r, c) => `${'abcdefgh'[c]}${8 - r}`;

function pawnMoves(board, r, c, color) {
    const moves = [];
    const step = color === 'white' ? -1 : 1;
    const startRow = color === 'white' ? 6 : 1;
    const next = r + step;
    if (!onBoard(next, c)) return moves;

    // forward, only onto empty squares
    if (!board[next][c]) {
        moves.push(toId(next, c));
        if (r === startRow && !board[next + step][c]) moves.push(toId(next + step, c));
    }
    // diagonal, only to capture
    for (const x of [c - 1, c + 1]) {
        const target = onBoard(next, x) && board[next][x];
        if (target && target.color !== color) moves.push(toId(next, x));
        // en passant
        const beside = onBoard(r, x) && board[r][x];
        if (beside && beside.color !== color && beside.justDoubled) moves.push(toId(next, x));
    }
    return moves;
}

export function getMoves(board, from) {
    const [r, c] = toCoords(from);
    const piece = board[r][c];
    if (!piece) return;
    if (piece.type === 'pawn') return pawnMoves(board, r, c , piece.color);

    const { dirs, slides } = RULES[piece.type];
    const moves = [];
    for (const [dr, dc] of dirs) {
        let y = r + dr, x = c + dc;
        while(onBoard(y, x)) {
            const target = board[y][x];
            if (!target || target.color !== piece.color) moves.push(toId(y, x));
            if (target || !slides) break;
            y += dr;
            x += dc;
        }
    }
    return moves;
}

const opponent = color => color === 'white' ? 'black' : 'white';

function piecesOf(board, color) {
    const squares = [];
    board.forEach((row, r) => row.forEach((piece, c) => {
        if (piece?.color === color) squares.push(toId(r, c));
    }));
    return squares;
}

export function findKing(board, color) {
    return piecesOf(board, color).find(id => {
        const [r, c] = toCoords(id);
        return board[r][c].type === 'king';
    });
}

export function isInCheck(board, color) {
    const king = findKing(board, color);
    return piecesOf(board, opponent(color))
        .some(from => getMoves(board, from).includes(king));
}

function castlingMoves(board, r, c) {
    const king = board[r][c];
    if (king.type !== 'king' || king.hasMoved || isInCheck(board, king.color)) return [];

    const safe = to => !isInCheck(applyMove(board, toId(r, c), to).board, king.color);
    const moves = [];

    for (const [rookCol, dir] of [[7, 1], [0, -1]]) {
        const rook = board[r][rookCol];
        if (rook?.type !== 'rook' || rook.color !== king.color || rook.hasMoved) continue;

        let x = c + dir;
        while (x !== rookCol && !board[r][x]) x += dir;
        if (x !== rookCol) continue; // something is in the way

        // the King can't pass through or land on an attacked square
        const to = toId(r, c + 2 * dir);
        if (safe(toId(r, c + dir)) && safe(to)) moves.push(to);
    }
    return moves;
}

// Moves that don't leave your own King in check
export function getLegalMoves(board, from) {
    const [r, c] = toCoords(from);
    const color = board[r][c]?.color;
    if (!color) return [];
    const moves = getMoves(board, from)
        .filter(to => !isInCheck(applyMove(board, from, to).board, color));

    return [...moves, ...castlingMoves(board, r, c)];
}

// 'playing', 'check', 'checkmate' or 'stalemate' for the side about to move
export function getStatus(board, color) {
    const canMove = piecesOf(board, color)
        .some(from => getLegalMoves(board, from).length > 0);
    const check = isInCheck(board, color);
    if (canMove) return check ? 'check' : 'playing';
    return check ? 'checkmate' : 'stalemate';
}