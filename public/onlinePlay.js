import { createBoard, applyMove, toCoords } from './chessLogic/state.js';
import { getLegalMoves, getStatus, isInCheck, findKing } from './chessLogic/moves.js';
import { createSquares, render, flipBoard } from './chessLogic/render.js';
import { toNotation } from './chessLogic/notation.js';
import { choosePromotion } from './chessLogic/picker.js';
import { addCapture, removeCapture } from './chessLogic/captured.js';
import { createAnalysis } from './chessLogic/analysis.js';
import { sounds } from './sound.js';

const VALUES = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9 };
const $ = id => document.getElementById(id);
const socket = io();
const boardElement = $('board');
createSquares(boardElement);

let board, turn, lastMove, moves, captures;
let color = null;      // my color
let playing = false;
let selected = null;
let drag = null;
let times = { white: 600000, black: 600000 };
let received = 0;      // when the server last sent the times
let analysisBox = null;

function reset() {
    // empty the captured pieces from the last game
    [...(captures ?? [])].reverse().forEach(removeCapture);
    board = createBoard();
    turn = 'white';
    lastMove = [];
    moves = [];
    captures = [];
    selected = drag = null;
    $('moves').replaceChildren();
    analysisBox?.remove();
    analysisBox = null;
    showPoints();
}

const pieceOn = id => {
    const [r, c] = toCoords(id);
    return board[r][c];
};
const promotes = (from, to) => pieceOn(from).type === 'pawn' && /[18]$/.test(to);

function draw() {
    render(boardElement, board, selected,
        selected ? getLegalMoves(board, selected) : [],
        isInCheck(board, turn) ? findKing(board, turn) : null,
        lastMove);
}

function showPoints() {
    for (const side of ['white', 'black']) {
        // a side's points are the pieces of the other color it took
        $(`${side}Points`).textContent = captures
            .filter(p => p.color !== side)
            .reduce((sum, p) => sum + VALUES[p.type], 0);
    }
}

// for display only: the server decides when time is up
function showClocks() {
    for (const side of ['white', 'black']) {
        const running = playing && side === turn;
        const passed = running ? performance.now() - received : 0;
        const total = Math.ceil(Math.max(0, times[side] - passed) / 1000);
        const element = $(`${side}-clock`);
        element.textContent = `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
        element.parentElement.classList.toggle('active', running);
    }
}

function addToMoveList(text) {
    const list = $('moves');
    if (turn === 'white' || !list.lastElementChild) list.append(document.createElement('li'));
    const span = document.createElement('span');
    span.textContent = text;
    list.lastElementChild.append(span);
    list.scrollTop = list.scrollHeight;
}

function showTurn() {
    const check = isInCheck(board, turn) ? ' (check!)' : '';
    $('turn').textContent = `${turn}${check}`;
    $('status').textContent = turn === color ? `Your move (${color})` : "Opponent's move";
}

function setBusy(busy) {
    $('seek').disabled = busy;
    $('time-limit').disabled = busy;
}

function idle(message) {
    playing = false;
    selected = drag = null;
    setBusy(false);
    $('resign').disabled = true;
    document.querySelector('.promotion-overlay')?.remove();
    $('status').textContent = message;
    showClocks();
    draw();
}

function showResult(title, message) {
    const overlay = document.createElement('div');
    overlay.className = 'promotion-overlay';
    const box = document.createElement('div');
    box.className = 'result-box';
    const heading = document.createElement('h2');
    heading.textContent = title;
    const text = document.createElement('p');
    text.textContent = message;
    box.append(heading, text);
    for (const [label, action] of [['New game', seek], ['View board', () => {}]]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', () => { overlay.remove(); action(); });
        box.append(button);
    }
    overlay.append(box);
    document.body.append(overlay);
}

// ---- send to the server ----
function seek() {
    if (!socket.connected || playing) return;
    setBusy(true);
    $('status').textContent = 'Waiting for an opponent...';
    socket.emit('seek', Number($('time-limit').value));
}

function tryMove(from, to) {
    if (!getLegalMoves(board, from).includes(to)) return false;
    const send = promotion => socket.emit('move', { from, to, promotion });
    const promotion = promotes(from, to);
    selected = null;
    draw();
    if (promotion) choosePromotion(color, send);
    else send();
    return true;
}

$('seek').addEventListener('click', seek);
$('resign').addEventListener('click', () => socket.emit('resign'));
$('flip').addEventListener('click', () => flipBoard(boardElement));

// ---- click and drag ----
boardElement.addEventListener('pointerdown', e => {
    if (drag || !playing || turn !== color || e.button !== 0) return;
    const square = e.target.closest('.square');
    if (!square) return;
    e.preventDefault();

    if (selected && tryMove(selected, square.id)) return;
    if (pieceOn(square.id)?.color !== color) {
        selected = null;
        return draw();
    }

    const wasSelected = selected === square.id;
    selected = square.id;
    draw();
    const piece = square.querySelector('.piece');
    piece.setPointerCapture(e.pointerId);
    drag = { piece, from: square.id, wasSelected, moved: false,
             pointerId: e.pointerId, x: e.clientX, y: e.clientY };
});

boardElement.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const { piece } = drag;
    if (!drag.moved) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
        drag.moved = true;
        const { width, height } = piece.getBoundingClientRect();
        piece.style.width = `${width}px`;
        piece.style.height = `${height}px`;
        piece.classList.add('dragging');
    }
    piece.style.left = `${e.clientX}px`;
    piece.style.top = `${e.clientY}px`;
});

function finishDrag(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const { from, wasSelected, moved } = drag;
    drag = null;
    if (e.type === 'pointerup') {
        if (moved) {
            const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('.square');
            if (target && tryMove(from, target.id)) return;
        } else if (wasSelected) {
            selected = null;
        }
    }
    draw();
}
boardElement.addEventListener('pointerup', finishDrag);
boardElement.addEventListener('pointercancel', finishDrag);

// ---- receive from the server ----
socket.on('start', game => {
    document.querySelector('.promotion-overlay')?.remove();
    reset();
    ({ board, turn, times, color } = game);
    received = performance.now();
    playing = true;
    const blackAtBottom = boardElement.firstElementChild.id === 'h1';
    if (blackAtBottom !== (color === 'black')) flipBoard(boardElement);
    setBusy(true);
    $('resign').disabled = false;
    showTurn();
    showClocks();
    draw();
});

socket.on('update', game => {
    const { from, to } = game;
    const promotion = promotes(from, to) ? game.promotion : undefined;
    addToMoveList(toNotation(board, from, to, promotion));
    const { captured } = applyMove(board, from, to, promotion);
    moves.push([from, to, promotion]);
    if (captured) {
        captures.push(captured);
        addCapture(captured);
        showPoints();
    }

    ({ board, turn, times } = game);
    received = performance.now();
    lastMove = [from, to];
    selected = drag = null;

    const status = getStatus(board, turn);
    if (status === 'check') sounds.check();
    else if (status !== 'checkmate') (captured ? sounds.capture : sounds.move)();
    showTurn();
    showClocks();
    draw();
});

socket.on('gameOver', ({ whiteScore, reason }) => {
    const winner = whiteScore === 0.5 ? 'Draw' : `${whiteScore === 1 ? 'White' : 'Black'} wins`;
    if (reason === 'Time out') times[turn] = 0;
    else if (playing) times[turn] = Math.max(0, times[turn] - (performance.now() - received));
    idle(`${reason}: ${winner}`);
    sounds.gameEnd();
    showResult(reason, winner);

    // analysis appears only after the game, so nobody gets engine help while playing
    analysisBox = document.createElement('div');
    $('root').append(analysisBox);
    const start = { board: createBoard(), turn: 'white', quietMoves: 0, fullmove: 1 };
    const game = { start, moves: [...moves] };
    createAnalysis(analysisBox, () => game).update();
});

socket.on('disconnect', () => idle('Connection lost. Refresh the page.'));
socket.on('connect_error', err => {
    if (err.message === 'Log in first') location.href = '/login.html';
    else idle(err.message);
});

reset();
draw();
showClocks();
setInterval(() => playing && showClocks(), 200);