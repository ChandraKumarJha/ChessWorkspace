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

function clearHighlights() {
    document.querySelectorAll(".highlight").forEach(el => el.remove());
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

function HandleClick(event, board) {
    let selected = false;
    if (event.target.classList.contains("highlight")) {
        const FromMove = global_piece_selected;
        const ToMove = event.target.parentElement;
        pawns.forEach(pawn => {
            if (pawn.position === global_piece_selected.id) {
                pawn.Move(FromMove, ToMove, global_board);
                pawn.HasMoved = true;
                pawn.position = ToMove.id;
            }
        });
        global_piece_selected = null;
        global_piece_selected_object = null;
        clearHighlights(global_piece_selected);
    }
    return;
    global_board.BoardInfo.forEach(el => {
        el.forEach(square => {
            if (event.target.parentElement.id === square.Id){
                if (global_piece_selected) {
                    clearHighlights(global_piece_selected);
                }
                selected = true;
                // handling events for white pieces
                if (square.Piece.Color === "White") {
                    // handling event for white pawn
                    if (square.Piece.Name === "Pawn") {
                        if (global_piece_selected === event.target.parentElement) {
                            clearHighlights(global_piece_selected);
                            global_piece_selected = null;
                            global_piece_selected_object = null;
                            return;
                        }
                        if (global_piece_selected !== null) {
                            clearHighlights(global_piece_selected);
                        }
                        global_piece_selected = event.target.parentElement;
                        global_piece_selected_object = square;
                        pawns.forEach(pawn => {
                            if (square.Id === pawn.position) {
                                pawn.ShowHighlight();
                            }
                        });
                        console.log("selected", selected);
                        
                    }
                    if (global_piece_selected !== null) {
                        if (global_piece_selected.firstChild.src.includes("black")) {
                            clearHighlights(global_piece_selected);
                            global_piece_selected = null;
                            global_piece_selected_object = null;
                        }
                    }
                }
                // handling events for black pieces
                if (square.Piece.Color === "Black") {
                    
                    if (global_piece_selected !== null) {
                        if (global_piece_selected.firstChild.src.includes("white")) {
                            clearHighlights(global_piece_selected);
                            global_piece_selected = null;
                            global_piece_selected_object = null;
                        }
                    }
                }
            }
            else {
                
            }
        });
    });
    
    if (!selected) {
        console.log("Clearing selection");
        
        clearHighlights(global_piece_selected);
    }
}

function getSquareUnderPointer(clientX, clientY) {
    const el = document.elementFromPoint(clientX, clientY);
    return el ? el.closest('.square') : null;
}

const pawnAt = square => pawns.find(p => p.position === square.id);
const isTarget = square => !!square?.querySelector('.highlight');

function select(square) {
    clearHighlights();
    global_piece_selected = square;
    pawnAt(square)?.ShowHighlight();
}

function deselect() {
    clearHighlights();
    global_piece_selected = null;
    global_piece_selected_object = null;
}

function movePiece(from, to) {
    const pawn = pawnAt(from);
    deselect();
    if (!pawn) return;
    pawn.HasMoved = true;
    pawn.position = to.id;
    pawn.Move(from, to, global_board);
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