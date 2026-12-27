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

function clearHighlights(square) {
    document.querySelectorAll(".highlight").forEach(el => {
        el.classList.remove("highlight");
    });
    if (square.firstChild) {
        square.firstChild.style.backgroundColor = "transparent";
    }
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
        if (!global_piece_selected_object || !global_piece_selected) {
            return;
        }
        const FromMove = global_piece_selected;
        const ToMove = event.target.parentElement;
        pawns.forEach(pawn => {
            if (pawn.position === global_piece_selected_object.Id) {
                pawn.Move(FromMove, ToMove, global_board);
                pawn.HasMoved = true;
                pawn.position = ToMove.id;
            }
        });
        return;
    }
    global_board.BoardInfo.forEach(el => {
        el.forEach(square => {
            if (event.target.parentElement.id === square.Id){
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
                                pawn.ShowHighlight(board);
                            }
                        });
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
        clearHighlights(global_piece_selected);
    }
}

export function HandleEvents(root) {
    // setting up the main events in the board
    const board = document.getElementsByClassName("board")[0];
    board.addEventListener('click', HandleClick);
    board.addEventListener('dragstart', (event) => {
        const square = event.target.closest('.square');
        event.dataTransfer.setData("text/plain", square.id);
    });
    board.addEventListener("dragover", (event) => {
        const targetSquare = event.target.closest(".square");
        if (targetSquare) {
            event.preventDefault();
        }
    });
    board.addEventListener("drop", (event) => {
        event.preventDefault();

        const targetSquare = event.target.closest(".square");
        if (!targetSquare) return;
        // Fetch the ID using the exact same format string
        const draggedId = event.dataTransfer.getData("text/plain");
        const draggedElement = document.getElementById(draggedId);

        const existingPiece = targetSquare.querySelector("img");
        if (existingPiece && existingPiece !== draggedElement) {
            existingPiece.remove(); 
        }

        targetSquare.appendChild(draggedElement);
    });
}

const PieceArray = [pawns, knights, bishops, rooks, queens, kings];
export { PieceArray };