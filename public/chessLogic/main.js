import { createBoard, applyMove, toCoords } from './state.js';
import { getLegalMoves, getStatus, isInCheck, findKing } from './moves.js';
import { showResult } from './result.js';
import { createSquares, render, flipBoard } from './render.js';
import { createDrawTracker } from './draws.js';
import { toNotation } from './notation.js';
import { choosePromotion } from './picker.js';
import { sounds } from '../sound.js';
import { addCapture, removeCapture } from './captured.js';

import { createClock } from './clock.js';

import { saveGame, loadGame, newGame } from './save.js';

import { parseFEN, createLoadButton } from './load.js';

import { createAnalysis } from './analysis.js';

const VALUES = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 0 };

export function startGame(root) {
    const saved = loadGame();
    const start = saved?.fen ? parseFEN(saved.fen) : null;
    let board = start?.board ?? createBoard();
    const initial = { board, turn: start?.turn ?? 'white', quietMoves: start?.quietMoves ?? 0, fullmove: start?.fullmove ?? 1 };
    let analysis;
    let selected = null;
    let lastMove = [];
    let drag = null;
    let turn = start?.turn ?? 'white';
    let drawReason = null;
    let gameOver = false;
    let autoFlip = false;
    const score = { white: 0, black: 0 };

    const boardElement = document.createElement('div');
    boardElement.className = 'board';
    root.append(boardElement);
    createSquares(boardElement);

    const flipLayout = document.createElement('div');
    flipLayout.className = 'flipLayout';

    const flipButton = document.createElement('button');
    flipButton.type = 'button';
    flipButton.className = 'flip-btn';
    flipButton.textContent = 'Flip board';
    flipButton.addEventListener('click', () => flipBoard(boardElement));

    const autoFlipButton = document.createElement('button');
    autoFlipButton.type = 'button';
    autoFlipButton.className = 'flip-btn';
    autoFlipButton.textContent = 'Auto Flip: Off';
    autoFlipButton.setAttribute('aria-pressed', 'false');
    autoFlipButton.addEventListener('click', () => {
        autoFlip = !autoFlip;
        autoFlipButton.textContent = `Auto flip: ${autoFlip ? 'On' : 'Off'}`;
        autoFlipButton.setAttribute('aria-pressed', String(autoFlip));
        if (autoFlip) faceCurrentPlayer();
    });

    flipLayout.append(flipButton, autoFlipButton)
    root.append(flipLayout);

    const recordPosition = createDrawTracker(board, turn, start?.quietMoves);

    const moveList = document.createElement('ol');
    moveList.className = 'move-list';
    moveList.start = start?.fullmove ?? 1;

    function addToMoveList(text) {
        if (turn === 'white' || !moveList.lastElementChild) moveList.append(document.createElement('li'));
        const span = document.createElement('span');
        span.textContent = text;
        moveList.lastElementChild.append(span);
        moveList.scrollTop = moveList.scrollHeight;
    }

    const history = [];
    const moves = [];
    let replaying = false;
    const saveCurrent = () => saveGame({ fen: saved?.fen, moves, times: clock.getTimes() });

    function undo() {
        const previous = history.pop();
        if (!previous) return;
        ({ board, turn, lastMove, drawReason, gameOver } = previous);
        Object.assign(score, previous.score);
        previous.restoreDraws();
        moves.pop();
        if (previous.captured) removeCapture(previous.captured);

        moveList.lastElementChild.lastElementChild.remove();
        if (!moveList.lastElementChild.children.length) moveList.lastElementChild.remove();

        selected = null;
        if (history.length) clock.start(turn);
        else clock.stop();
        updateStatus();
        draw();
        if (autoFlip) faceCurrentPlayer();
        saveCurrent();
    }

    const undoButton = document.createElement('button');
    undoButton.type = 'button';
    undoButton.className = 'undo-button';
    undoButton.textContent = '↶ Undo';
    undoButton.addEventListener('click', undo);
    root.append(undoButton);

    const draw = () => render(boardElement, board, selected,
    selected ? getLegalMoves(board, selected) : [],
    isInCheck(board, turn) ? findKing(board, turn) : null,
    lastMove);

    const pieceOn = id => {
        const [r, c] = toCoords(id);
        return board[r][c];
    };

    function faceCurrentPlayer() {
        const blackAtBottom = boardElement.firstElementChild.id === 'h1';
        if (blackAtBottom !== (turn === 'black')) flipBoard(boardElement);
    }

    function updateStatus() {
        analysis?.update();
        timeSelect.disabled = history.length > 0 || gameOver;
        undoButton.disabled = history.length === 0;
        const status = getStatus(board, turn);
        const winner = turn === 'white' ? 'black' : 'white';
        const messages = {
            playing: turn,
            check: `${turn} (check!)`,
            checkmate: `checkmate, ${winner} wins`,
            stalemate: 'stalemate, draw',
        };
        document.getElementById('whitePoints').textContent = score.white;
        document.getElementById('blackPoints').textContent = score.black;
        document.getElementById('turn').textContent = drawReason ? `draw: ${drawReason}` : messages[status];
    }

    const timeSelect = document.getElementById('time-limit');
    timeSelect.value = localStorage.getItem('timeLimit') || '10';
    const clock = createClock(Number(timeSelect.value), endOnTime);
    timeSelect.addEventListener('change', () => {
        localStorage.setItem('timeLimit', timeSelect.value);
        clock.setTime(Number(timeSelect.value));
    });

    function endOnTime(loser) {
        const winner = loser === 'white' ? 'Black' : 'White';
        gameOver = true;
        selected = null;
        drag = null;
        history.length = 0;
        undoButton.disabled = true;
        document.getElementById('turn').textContent = `time out, ${winner} wins`;
        draw();
        sounds.gameEnd();
        showResult('Time out', `${winner} wins`);
        saveCurrent();
    }

    function finishMove(from, to, promoteTo) {
        if (gameOver) return; // time may run out while choosing a promotion
        moves.push([from, to, promoteTo]);
        history.push({
            board, turn, lastMove, drawReason, gameOver,
            score: { ...score },
            restoreDraws: recordPosition.save(),
        });
        addToMoveList(toNotation(board, from, to, promoteTo));
        const movedType = pieceOn(from).type;
        const result = applyMove(board, from, to, promoteTo);
        board = result.board;
        history.at(-1).captured = result.captured;
        if (result.captured) score[turn] += VALUES[result.captured.type];
        if (result.captured) addCapture(result.captured);
        turn = turn === 'white' ? 'black' : 'white';
        selected = null;
        lastMove = [from, to];

        const status = getStatus(board, turn);
        const drawResult = recordPosition(board, turn, movedType, result.captured);
        // checkmate takes priority over a draw
        if (status === 'stalemate') drawReason = 'Stalemate';
        else if (status !== 'checkmate') drawReason = drawResult;
        gameOver = status === 'checkmate' || drawReason !== null;
        if (gameOver) clock.stop();
        else if (!replaying) clock.start(turn);
        // after a successful move
        if (replaying) { /* no sound */ }
        else if (status === 'checkmate') sounds.gameEnd();
        else if (status === 'check') sounds.check();
        else if (result.captured) sounds.capture();
        else sounds.move();

        updateStatus();
        draw();
        if (autoFlip) faceCurrentPlayer();

        if (replaying) return;
        saveCurrent();

        if (status === 'checkmate') {
            const winner = turn === 'white' ? 'Black' : 'White';
            showResult('Checkmate', `${winner} wins`);
        } else if (drawReason) {
            showResult('Draw', drawReason);
        }
    }
    
    function tryMove(from, to) {
        if (!getLegalMoves(board, from).includes(to)) return false;
        const piece = pieceOn(from);
    
        if (piece.type === 'pawn' && (to.endsWith('8') || to.endsWith('1'))) {
            selected = null;
            draw(); // puts a dragged pawn back while the player chooses
            choosePromotion(piece.color, type => finishMove(from, to, type));
        } else {
            finishMove(from, to);
        }
        return true;
    }

    boardElement.addEventListener('pointerdown', e => {
        if (drag || gameOver || e.button !== 0) return;
        const square = e.target.closest('.square');
        if (!square) return;
        e.preventDefault();

        if (selected && tryMove(selected, square.id)) return;

        if (pieceOn(square.id)?.color !== turn) {
            selected = null;
            draw();
            return;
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
            }
            else if (wasSelected) {
                selected = null;
            }
        }
        draw(); // for putting a dragged piece back
    }
    boardElement.addEventListener('pointerup', finishDrag);
    boardElement.addEventListener('pointercancel', finishDrag);

    root.append(moveList);
    analysis = createAnalysis(root, () => ({ start: initial, moves }));
    updateStatus();
    draw();

    const newButton = document.createElement('button');
    newButton.type = 'button';
    newButton.className = 'undo-button';
    newButton.textContent = 'New game';
    newButton.addEventListener('click', () => {
        if (confirm('Discard this game and start a new one?')) newGame();
    });
    root.append(newButton);

    // restore the saved game by replaying its moves
    root.append(createLoadButton(() => Number(timeSelect.value)));

    if (saved) {
        replaying = true;
        for (const move of saved.moves) finishMove(...move);
        replaying = false;
        clock.setTimes(saved.times);
        if (saved.times.white === 0) endOnTime('white');
        else if (saved.times.black === 0) endOnTime('black');
        else if (!saved.paused && !gameOver && moves.length) clock.start(turn);
    }
    window.addEventListener('pagehide', saveCurrent);
}