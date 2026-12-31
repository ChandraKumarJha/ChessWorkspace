import { createBoard, applyMove, toCoords } from './state.js';
import { getLegalMoves, getStatus, isInCheck, findKing } from './moves.js';
import { showResult } from './result.js';
import { createSquares, render, flipBoard } from './render.js';
import { createDrawTracker } from './draws.js';
import { toNotation } from './notation.js';
import { choosePromotion } from './picker.js';
import { sounds } from '../sound.js';
import { addCapture, resetCaptured } from './captured.js';

const VALUES = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 0 };

export function startGame(root) {
    let board = createBoard();
    let selected = null;
    let lastMove = [];
    let drag = null;
    let turn = 'white';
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

    const recordPosition = createDrawTracker(board, turn);

    const moveList = document.createElement('ol');
    moveList.className = 'move-list';

    function addToMoveList(text) {
        if (turn === 'white') moveList.append(document.createElement('li'));
        const span = document.createElement('span');
        span.textContent = text;
        moveList.lastElementChild.append(span);
        moveList.scrollTop = moveList.scrollHeight;
    }

    const history = [];

    function undo() {
        const previous = history.pop();
        if (!previous) return;
        ({ board, turn, lastMove, drawReason, gameOver } = previous);
        Object.assign(score, previous.score);
        previous.restoreDraws();

        moveList.lastElementChild.lastElementChild.remove();
        if (!moveList.lastElementChild.children.length) moveList.lastElementChild.remove();

        selected = null;
        updateStatus();
        draw();
        if (autoFlip) faceCurrentPlayer();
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

    function finishMove(from, to, promoteTo) {
        history.push({
            board, turn, lastMove, drawReason, gameOver,
            score: { ...score },
            restoreDraws: recordPosition.save(),
        });
        addToMoveList(toNotation(board, from, to, promoteTo));
        const movedType = pieceOn(from).type;
        const result = applyMove(board, from, to, promoteTo);
        board = result.board;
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
        // after a successful move
        if (status === 'checkmate') sounds.gameEnd();
        else if (status === 'check') sounds.check();
        else if (result.captured) sounds.capture();
        else sounds.move();

        updateStatus();
        draw();
        if (autoFlip) faceCurrentPlayer();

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
    updateStatus();
    draw();
}