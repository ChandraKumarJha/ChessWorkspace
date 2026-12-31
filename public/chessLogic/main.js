import { Board } from "./board.js";
import {
    pawns,
    rooks,
    knights,
    queens,
    kings,
    bishops
} from "./board.js";
import { Player } from "./player.js";

let global_board;
let global_piece_selected = null;
let global_piece_selected_object = null;
let global_turn = Player.White;
export const White = {
    points: 0
};
export const Black = {
    points: 0
};

function clearHighlights() {
    document.querySelectorAll(".highlight").forEach(el => el.remove());
    document.querySelectorAll(".highlight-capture").forEach(el => el.remove());
    document.querySelectorAll(".highlight-background-b").forEach(el => {
        el.style.setProperty('background-color', '#B58863', 'important');
        el.classList.remove("highlight-background-b");
    });
    document.querySelectorAll(".highlight-background-w").forEach(el => {
        el.style.setProperty('background-color', '#F0D9B5', 'important');
        el.classList.remove("highlight-background-w");
    });
    clearDragOver();
    pawns.forEach(pawn => pawn.isHighlighted = false);
    knights.forEach(knight => knight.isHighlighted = false);
    bishops.forEach(bishop => bishop.isHighlighted = false);
    rooks.forEach(rook => rook.isHighlighted = false);
    queens.forEach(queen => queen.isHighlighted = false);
}

function clearDragOver() {
    document.querySelectorAll('.drag-over').forEach(sq => sq.classList.remove('drag-over'));
}

export function CreateBoard(root) {
    // setting up the main board
    global_board = new Board(root);

    const boardElement = document.createElement('div');
    boardElement.classList.add("board");
    root.appendChild(boardElement);
    // this function adds 64 squares to element and gives it appropriate color
    global_board.CreateSquares(boardElement);
    global_board.DrawPieces();
}

function getSquareUnderPointer(clientX, clientY) {
    const el = document.elementFromPoint(clientX, clientY);
    return el ? el.closest('.square') : null;
}

const pieceAt = square =>   pawns.find(p => p.position === square.id) || 
                            knights.find(kn => kn.position === square.id) ||
                            bishops.find(b => b.position === square.id) || 
                            rooks.find(r => r.position === square.id) || 
                            queens.find(q => q.position === square.id);
const isTarget = square => !!square?.querySelector('.highlight') || !!square?.querySelector('.highlight-capture');

function select(square) {
    clearHighlights();
    global_piece_selected = square;
    pieceAt(square)?.ShowHighlight();
}

function deselect() {
    clearHighlights();
    global_piece_selected = null;
    global_piece_selected_object = null;
}

function movePiece(from, to) {
    const piece = pieceAt(from);
    deselect();
    if (!piece) return;
    piece.HasMoved = true;
    piece.position = to.id;
    piece.previousPosition = from.id;
    piece.Move(from, to, global_board);
}

export function HandleEvents() {
    console.log(global_board);
    const board = document.querySelector('.board');
    let drag = null;

    board.addEventListener("pointerdown", (e) => {
        if (drag || e.button !== 0) return;
        const square = e.target.closest('.square');
        if (!square) return;

        if (global_piece_selected && isTarget(square)) {
            movePiece(global_piece_selected, square);
            return;
        }

        const piece = square.querySelector('.piece');
        if (!piece) return deselect();

        e.preventDefault();
        
        const wasSelected = global_piece_selected === square;
        select(square);
        piece.setPointerCapture(e.pointerId);

        drag = {
            piece, origin: square, wasSelected, moved: false,
            pointerId: e.pointerId, x: e.clientX, y: e.clientY
        };
    });
    board.addEventListener("pointermove", (e) => {
        if (!drag || e.pointerId !== drag.pointerId) return;

        if (!drag.moved) {
            if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
            drag.moved = true;
            const { width, height } = drag.piece.getBoundingClientRect();
            drag.piece.style.width = `${width}px`;
            drag.piece.style.height = `${height}px`;
            drag.piece.classList.add('dragging');
        }

        drag.piece.style.left = `${e.clientX}px`;
        drag.piece.style.top = `${e.clientY}px`;
        clearDragOver();
        getSquareUnderPointer(e.clientX, e.clientY)?.classList.add('drag-over');
    });
    function finishDrag(e) {
        if (!drag || e.pointerId !== drag.pointerId) return;
        const { piece, origin, wasSelected, moved } = drag;
        drag = null;

        piece.classList.remove('dragging');
        piece.style.width = piece.style.height = piece.style.left = piece.style.top = '';
        clearDragOver();

        if (e.type === 'pointercancel') return;
        if (!moved) {
            if (wasSelected) deselect(); // second tap unselects
            return;
        }
        const target = getSquareUnderPointer(e.clientX, e.clientY);
        if (isTarget(target)) movePiece(origin, target);
    }
    board.addEventListener('pointerup', finishDrag);
    board.addEventListener('pointercancel', finishDrag);
}

const PieceArray = [pawns, knights, bishops, rooks, queens, kings];
export { 
    PieceArray,
    global_board,
    global_piece_selected,
    global_piece_selected_object
};