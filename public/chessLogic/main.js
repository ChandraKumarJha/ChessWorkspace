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
let global_piece_highlighted = null;
let global_turn = Player.White;

function clearHighlights(square) {
    document.querySelectorAll(".highlight").forEach(el => {
        el.classList.remove("highlight");
    });
    square.firstChild.style.backgroundColor = "transparent";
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

export function HandleEvents(root) {
    // setting up the main events in the board
    const board = document.getElementsByClassName("board")[0];
    board.addEventListener('click', (event) => {
        let selected = false;
        global_board.BoardInfo.forEach(el => {
            el.forEach(square => {
                if (event.target.parentElement.id === square.Id){
                    selected = true;
                    // handling events for white pieces
                    if (square.Piece.Color === "White") {
                        // handling event for white pawn
                        if (square.Piece.Name === "Pawn") {
                            if (global_piece_highlighted === event.target.parentElement) {
                                clearHighlights(global_piece_highlighted);
                                global_piece_highlighted = null;
                                return;
                            }
                            if (global_piece_highlighted !== null) {
                                clearHighlights(global_piece_highlighted);
                            }
                            global_piece_highlighted = event.target.parentElement;
                            pawns.forEach(pawn => {
                                if (square.Id === pawn.position) {
                                    pawn.ShowHighlight(board);
                                }
                            });
                        }
                    }
                    // handling events for black pieces
                    if (square.Piece.Color === "Black") {
                        
                        if (global_piece_highlighted !== null) {
                            if (global_piece_highlighted.firstChild.src.includes("white")) {
                                clearHighlights(global_piece_highlighted);
                                global_piece_highlighted = null;
                            }
                        }
                    }
                }
                else {
                    
                }
            });
        });
        if (!selected) {
            clearHighlights(global_piece_highlighted);
        }
    });
    
}