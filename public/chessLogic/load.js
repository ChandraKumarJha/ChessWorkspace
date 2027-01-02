import { createBoard, applyMove, toCoords } from './state.js';
import { getLegalMoves, isInCheck } from './moves.js';
import { replaceGame } from './save.js';

const TYPES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const other = color => color === 'white' ? 'black' : 'white';

export function parseFEN(text) {
    const [placement, side, castling = '-', ep = '-', half = '0', full = '1'] = text.trim().split(/\s+/);
    const rows = placement.split('/');
    if (rows.length !== 8 || !['w', 'b'].includes(side)) throw new Error('Invalid FEN.');

    const kings = { white: 0, black: 0 };
    const board = rows.map((row, r) => {
        const squares = [];
        for (const ch of row) {
            if (/[1-8]/.test(ch)) {
                squares.push(...Array(Number(ch)).fill(null));
                continue;
            }
            const type = TYPES[ch.toLowerCase()];
            const color = ch === ch.toUpperCase() ? 'white' : 'black';
            if (!type || (type === 'pawn' && (r === 0 || r === 7))) throw new Error('Invalid piece in FEN.');
            if (type === 'king') kings[color]++;
            squares.push({ type, color, hasMoved: true });
        }
        if (squares.length !== 8) throw new Error(`Rank ${8 - r} does not have 8 squares.`);
        return squares;
    });
    if (kings.white !== 1 || kings.black !== 1) throw new Error('Each side needs exactly one king.');

    // castling rights: mark the matching king and rook as unmoved
    for (const [flag, row, rookCol] of [['K', 7, 7], ['Q', 7, 0], ['k', 0, 7], ['q', 0, 0]]) {
        const color = row === 7 ? 'white' : 'black';
        const king = board[row][4];
        const rook = board[row][rookCol];
        if (castling.includes(flag) && king?.type === 'king' && king.color === color
            && rook?.type === 'rook' && rook.color === color) {
            king.hasMoved = rook.hasMoved = false;
        }
    }

    const turn = side === 'w' ? 'white' : 'black';

    // en passant: mark the pawn that has just moved two squares
    if (/^[a-h][36]$/.test(ep)) {
        const [r, c] = toCoords(ep);
        const pawn = board[r + (turn === 'white' ? 1 : -1)][c];
        if (pawn?.type === 'pawn' && pawn.color !== turn) pawn.justDoubled = true;
    }

    if (isInCheck(board, other(turn))) throw new Error('The side that just moved is in check.');
    return { board, turn, quietMoves: Number(half) || 0, fullmove: Number(full) || 1 };
}

// Find the one legal move that matches a PGN move such as Nbd2, exd5 or e8=Q
function findMove(board, turn, san) {
    const clean = san.replace(/[+#!?]/g, '').replace(/0/g, 'O');
    const castle = { 'O-O': 'g', 'O-O-O': 'c' }[clean];
    const m = clean.match(/^([NBRQK])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([NBRQ]))?$/);
    if (!castle && !m) return null;

    const rank = turn === 'white' ? '1' : '8';
    const [, letter, file, row, to, promo] = castle
        ? [null, 'K', 'e', rank, castle + rank]
        : m;
    const type = TYPES[(letter || 'p').toLowerCase()];
    const found = [];

    board.forEach((cells, r) => cells.forEach((piece, c) => {
        const from = `${'abcdefgh'[c]}${8 - r}`;
        if (piece?.color !== turn || piece.type !== type) return;
        if (file && from[0] !== file) return;
        if (row && from[1] !== row) return;
        if (type === 'pawn' && !file && from[0] !== to[0]) return;
        if (getLegalMoves(board, from).includes(to)) found.push(from);
    }));

    if (found.length !== 1) return null;
    const lastRank = type === 'pawn' && /[18]$/.test(to);
    if (lastRank !== Boolean(promo)) return null;
    return [found[0], to, promo ? TYPES[promo.toLowerCase()] : null];
}

export function parsePGN(text) {
    const game = text.trim().split(/\n\s*(?=\[Event )/)[0]; // first game only
    const fen = game.match(/\[FEN\s+"([^"]+)"\]/)?.[1];

    let body = game
        .replace(/^\s*\[.*\]\s*$/gm, ' ')        // tags
        .replace(/\{[^}]*\}|;.*$/gm, ' ');       // comments
    while (/\([^()]*\)/.test(body)) body = body.replace(/\([^()]*\)/g, ' '); // side lines
    const tokens = body
        .replace(/\$\d+|1-0|0-1|1\/2-1\/2|\*|e\.p\./g, ' ')
        .replace(/\d+\.+/g, ' ')
        .split(/\s+/)
        .filter(t => t && !/^[!?]+$/.test(t));

    const start = fen ? parseFEN(fen) : { board: createBoard(), turn: 'white' };
    let { board, turn } = start;
    const moves = tokens.map(san => {
        const move = findMove(board, turn, san);
        if (!move) throw new Error(`Cannot play the move "${san}".`);
        board = applyMove(board, move[0], move[1], move[2] ?? undefined).board;
        turn = other(turn);
        return move;
    });
    if (!fen && !moves.length) throw new Error('No moves found.');
    return { fen, moves };
}

export function parseGame(text) {
    const isFEN = /^([1-8pnbrqk]+\/){7}[1-8pnbrqk]+\s+[wb]\b/i.test(text.trim());
    if (!isFEN) return parsePGN(text);
    parseFEN(text); // throws if it is invalid
    return { fen: text.trim(), moves: [] };
}

export function createLoadButton(getMinutes) {
    const dialog = document.createElement('dialog');
    dialog.className = 'load-dialog';
    dialog.innerHTML = `
        <p>Paste a FEN or PGN. This replaces the current game.</p>
        <textarea rows="8" aria-label="FEN or PGN"></textarea>
        <p class="load-error" role="alert"></p>
        <div><button type="button">Load</button> <button type="button">Cancel</button></div>`;
    const [load, cancel] = dialog.querySelectorAll('button');
    const input = dialog.querySelector('textarea');
    const error = dialog.querySelector('.load-error');

    load.addEventListener('click', () => {
        try {
            const ms = getMinutes() * 60000;
            replaceGame({ ...parseGame(input.value), times: { white: ms, black: ms }, paused: true });
        } catch (e) {
            error.textContent = e.message;
        }
    });
    cancel.addEventListener('click', () => dialog.close());

    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'undo-button';
    open.textContent = 'Load game';
    open.addEventListener('click', () => {
        error.textContent = '';
        dialog.showModal();
    });
    document.body.append(dialog);
    return open;
}