import { createBoard, applyMove, toCoords } from './state.js';
import { getLegalMoves, getStatus } from './moves.js';
import { createSquares, render } from './render.js';
import { choosePromotion } from './picker.js';

const VALUES = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 0 };

export function startGame(root) {
    let board = createBoard();
    let selected = null;
    let drag = null;
    let turn = 'white';
    const score = { white: 0, black: 0 };

    const boardElement = document.createElement('div');
    boardElement.className = 'board';
    root.append(boardElement);
    createSquares(boardElement);

    const draw = () => render(boardElement, board, selected, 
                            selected ? getLegalMoves(board, selected) : []);
    const pieceOn = id => {
        const [r, c] = toCoords(id);
        return board[r][c];
    };

    function updateStatus() {
        const status = getStatus(board, turn);
        const winner = turn === 'white' ? 'black' : 'white';
        const messages = {
            playing: turn,
            check: `${turn} (check!)`,
            checkmate: `checkmate, ${winner} wins`,
            stalemate: 'stalemate, draw',
        };
        document.getElementById('turn').textContent = messages[status];
        document.getElementById('whitePoints').textContent = score.white;
        document.getElementById('blackPoints').textContent = score.black;
    }

    function finishMove(from, to, promoteTo) {
        const result = applyMove(board, from, to, promoteTo);
        board = result.board;
        if (result.captured) score[turn] += VALUES[result.captured.type];
        turn = turn === 'white' ? 'black' : 'white';
        selected = null;
        updateStatus();
        draw();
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
        if (drag || e.button !== 0) return;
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

    updateStatus();
    draw();
}