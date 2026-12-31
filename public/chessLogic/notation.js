import { toCoords, applyMove } from './state.js';
import { getLegalMoves, getStatus } from './moves.js';

const LETTERS = { knight: 'N', bishop: 'B', rook: 'R', queen: 'Q', king: 'K' };

// Call with the board as it was BEFORE the move
export function toNotation(board, from, to, promoteTo = 'queen') {
    const [fr, fc] = toCoords(from);
    const [tr, tc] = toCoords(to);
    const piece = board[fr][fc];
    const next = applyMove(board, from, to, promoteTo).board;
    let text;

    if (piece.type === 'king' && Math.abs(tc - fc) === 2) {
        text = tc > fc ? 'O-O' : 'O-O-O';
    } else if (piece.type === 'pawn') {
        text = fc === tc ? to : `${from[0]}x${to}`; // includes en passant
        if (tr === 0 || tr === 7) text += `=${LETTERS[promoteTo]}`;
    } else {
        text = LETTERS[piece.type] + disambiguate(board, from, to)
             + (board[tr][tc] ? 'x' : '') + to;
    }

    const status = getStatus(next, piece.color === 'white' ? 'black' : 'white');
    if (status === 'checkmate') return `${text}#`;
    return status === 'check' ? `${text}+` : text;
}

// Needed when two identical pieces can reach the same square, e.g. Nbd2
function disambiguate(board, from, to) {
    const [fr, fc] = toCoords(from);
    const { type, color } = board[fr][fc];
    const rivals = [];

    board.forEach((row, r) => row.forEach((p, c) => {
        const id = `${'abcdefgh'[c]}${8 - r}`;
        if (id !== from && p?.type === type && p.color === color
            && getLegalMoves(board, id).includes(to)) rivals.push(id);
    }));

    if (rivals.length === 0) return '';
    if (rivals.every(id => id[0] !== from[0])) return from[0];
    if (rivals.every(id => id[1] !== from[1])) return from[1];
    return from;
}