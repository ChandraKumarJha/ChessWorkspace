import { createBoard, applyMove, toCoords } from './state.js';
import { getLegalMoves, isInCheck, findKing } from './moves.js';
import { createSquares, render, flipBoard } from './render.js';
import { toNotation } from './notation.js';
import { choosePromotion } from './picker.js';
import { parseFEN, parseGame } from './load.js';
import { loadGame } from './save.js';
import { evaluate, positionsOf, line, winChance } from './analysis.js';
import { OPENINGS } from './openings.js';

const BADGES = {
    Brilliant: ['!!', '#1baca6'], Book: ['📖', '#a88865'], Best: ['★', '#81b64c'],
    Excellent: ['👍', '#81b64c'], Good: ['✓', '#95af8a'], Inaccuracy: ['?!', '#f0c15c'],
    Mistake: ['?', '#e6912c'], Blunder: ['??', '#ca3431'],
};
const VALUE = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 0 };

const $ = id => document.getElementById(id);
const boardElement = $('board');
createSquares(boardElement);

let start, moves, positions, sans, ratings;
let ply = 0;
let selected = null;
let version = 0;
const cache = new Map();

const analyse = position => {
    const key = JSON.stringify(position);
    if (!cache.has(key)) cache.set(key, evaluate(position).catch(e => { cache.delete(key); throw e; }));
    return cache.get(key);
};
const pieceOn = id => {
    const [r, c] = toCoords(id);
    return positions[ply].board[r][c];
};
const isBook = i => start.standard
    && OPENINGS.some(([, text]) => `${text} `.startsWith(`${sans.slice(0, i + 1).join(' ')} `));

function rebuild() {
    positions = positionsOf({ start, moves });
    sans = moves.map(([from, to, promo], i) => toNotation(positions[i].board, from, to, promo ?? undefined));
}

function setGame(game) {
    const fen = game?.fen ? parseFEN(game.fen) : null;
    start = fen ?? { board: createBoard(), turn: 'white', quietMoves: 0, fullmove: 1, standard: true };
    moves = [...(game?.moves ?? [])];
    ratings = [];
    ply = 0;
    $('summary').textContent = '';
    rebuild();
    show();
}

// a sound move that offers at least two points of material
function isSacrifice(i) {
    const [from, to] = moves[i];
    const [fr, fc] = toCoords(from);
    const [tr, tc] = toCoords(to);
    const piece = positions[i].board[fr][fc];
    if (piece.type === 'pawn' || piece.type === 'king') return false;
    const gained = VALUE[positions[i].board[tr][tc]?.type] ?? 0;
    const { board, turn } = positions[i + 1];
    const canBeTaken = board.some((row, r) => row.some((p, c) =>
        p?.color === turn && getLegalMoves(board, `${'abcdefgh'[c]}${8 - r}`).includes(to)));
    return canBeTaken && VALUE[piece.type] - gained >= 2;
}

async function rate(i) {
    const [before, after] = await Promise.all([analyse(positions[i]), analyse(positions[i + 1])]);
    const sign = positions[i].turn === 'white' ? 1 : -1;
    const own = result => sign > 0 ? winChance(result.score) : 100 - winChance(result.score);
    const drop = Math.max(0, own(before) - own(after));
    const [from, to, promo] = moves[i];
    const best = before.pv[0]?.startsWith(from + to) && (!promo || before.pv[0][4] === (promo === 'knight' ? 'n' : promo[0]));

    let name = drop >= 20 ? 'Blunder' : drop >= 10 ? 'Mistake' : drop >= 5 ? 'Inaccuracy' : drop >= 2 ? 'Good' : 'Excellent';
    if (best) name = 'Best';
    if (isBook(i)) name = 'Book';
    else if (drop < 2 && own(after) >= 50 && own(before) <= 97 && isSacrifice(i)) name = 'Brilliant';

    const accuracy = best || name === 'Book' ? 100
        : Math.max(0, Math.min(100, 103.17 * Math.exp(-0.04354 * drop) - 3.17));
    return { name, accuracy };
}

function draw() {
    const { board, turn } = positions[ply];
    render(boardElement, board, selected, selected ? getLegalMoves(board, selected) : [],
        isInCheck(board, turn) ? findKing(board, turn) : null, ply ? moves[ply - 1].slice(0, 2) : []);
    const rating = ratings[ply - 1];
    if (!rating) return;
    const [symbol, color] = BADGES[rating.name];
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = symbol;
    badge.title = rating.name;
    badge.style.background = color;
    $(moves[ply - 1][1]).append(badge);
}

async function show() {
    const mine = ++version;
    selected = null;
    draw();
    renderMoves();
    const played = sans.slice(0, ply).join(' ');
    const opening = start.standard && OPENINGS.filter(([, text]) => `${played} `.startsWith(`${text} `))
        .sort((a, b) => b[1].length - a[1].length)[0];
    $('opening').textContent = opening ? opening[0] : '';
    $('comment').textContent = 'Thinking…';
    try {
        const result = await analyse(positions[ply]);
        const rating = ply ? await rate(ply - 1) : null;
        if (mine !== version) return;
        if (rating) ratings[ply - 1] = rating;
        draw();
        $('bar').style.width = `${winChance(result.score)}%`;
        const move = rating ? `${sans[ply - 1]}: ${rating.name}\n` : '';
        const best = line(positions[ply].board, result.pv, 5);
        $('comment').textContent = `${move}Evaluation: ${result.label}${best ? `\nBest line: ${best}` : ''}`;
    } catch (e) {
        if (mine === version) $('comment').textContent = e.message;
    }
}

function play(from, to) {
    const add = promo => {
        const same = moves[ply]?.[0] === from && moves[ply][1] === to && (moves[ply][2] ?? null) === promo;
        if (!same) { // a new line replaces the moves after this point
            moves.splice(ply, moves.length, [from, to, promo]);
            ratings.length = ply;
            $('summary').textContent = '';
            rebuild();
        }
        ply++;
        show();
    };
    const piece = pieceOn(from);
    if (piece.type === 'pawn' && /[18]$/.test(to)) choosePromotion(piece.color, add);
    else add(null);
}

function choose(id) {
    if (selected && getLegalMoves(positions[ply].board, selected).includes(id)) return play(selected, id);
    selected = pieceOn(id)?.color === positions[ply].turn ? id : null;
    draw();
}

// click two squares, or drag a piece to where it should go
let drag = null;

boardElement.addEventListener('pointerdown', e => {
    const square = e.target.closest('.square');
    if (!square || drag || e.button !== 0) return;
    e.preventDefault();
    choose(square.id);
    if (selected !== square.id) return;

    const piece = square.querySelector('.piece');
    const { width, height } = piece.getBoundingClientRect();
    piece.setPointerCapture(e.pointerId);
    drag = { piece, from: square.id, id: e.pointerId, x: e.clientX, y: e.clientY, width, height, moved: false };
});

boardElement.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
        drag.moved = true;
        drag.piece.style.width = `${drag.width}px`;
        drag.piece.style.height = `${drag.height}px`;
        drag.piece.classList.add('dragging');
    }
    drag.piece.style.left = `${e.clientX}px`;
    drag.piece.style.top = `${e.clientY}px`;
});

function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { from, moved } = drag;
    drag = null;
    if (!moved) return;

    const to = document.elementFromPoint(e.clientX, e.clientY)?.closest('.square')?.id;
    if (e.type === 'pointerup' && to && getLegalMoves(positions[ply].board, from).includes(to)) {
        draw(); // puts the piece back while a promotion is chosen
        play(from, to);
    } else {
        draw();
    }
}
boardElement.addEventListener('pointerup', endDrag);
boardElement.addEventListener('pointercancel', endDrag);

// click a move in the list to jump to it
function renderMoves() {
    const items = [];
    const first = start.turn === 'black' ? 1 : 0;
    sans.forEach((san, i) => {
        const slot = i + first;
        if (i === 0 || slot % 2 === 0) {
            const item = document.createElement('li');
            const number = document.createElement('span');
            number.textContent = `${start.fullmove + Math.floor(slot / 2)}.`;
            item.append(number);
            if (i === 0 && first) item.append(document.createElement('span'));
            items.push(item);
        }
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = san;
        button.classList.toggle('current', i === ply - 1);
        button.addEventListener('click', () => step(i + 1 - ply));
        items.at(-1).append(button);
    });
    $('moves').replaceChildren(...items);
    $('moves').querySelector('.current')?.scrollIntoView({ block: 'nearest' });
}

document.addEventListener('keydown', e => {
    if (e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
});

const step = n => {
    ply = Math.max(0, Math.min(ply + n, moves.length));
    show();
};
$('back').addEventListener('click', () => step(-1));
$('next').addEventListener('click', () => step(1));
$('flip').addEventListener('click', () => flipBoard(boardElement));
$('load').addEventListener('click', () => {
    try {
        setGame(parseGame($('input').value));
    } catch (e) {
        $('comment').textContent = e.message;
    }
});

$('report').addEventListener('click', async () => {
    const reviewed = positions;
    const results = [];
    $('report').disabled = true;
    try {
        for (let i = 0; i < moves.length; i++) {
            $('summary').textContent = `Reviewing ${i + 1} of ${moves.length}…`;
            results.push(await rate(i));
            if (reviewed !== positions) return; // the game changed
        }
        ratings = results;
        $('summary').textContent = ['white', 'black'].map(side => {
            const own = results.filter((_, i) => positions[i].turn === side);
            if (!own.length) return '';
            const accuracy = own.reduce((sum, r) => sum + r.accuracy, 0) / own.length;
            const counts = Object.keys(BADGES)
                .map(name => [name, own.filter(r => r.name === name).length])
                .filter(([, n]) => n).map(([name, n]) => `${name} ${n}`).join(', ');
            // rough guess from accuracy alone, shown only for longer games
            const guess = Math.max(100, Math.round((accuracy - 45) * 0.9) * 50);
            const rating = own.length >= 10 ? `, game rating about ${guess}` : '';
            return `${side === 'white' ? 'White' : 'Black'}: ${accuracy.toFixed(1)}%${rating}\n${counts}`;
        }).join('\n');
        draw();
    } finally {
        $('report').disabled = false;
    }
});

setGame(loadGame()); // start with the game from the play page, if there is one