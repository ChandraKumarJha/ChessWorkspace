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
        el.remove();
    });
    document.querySelectorAll(".highlight-background-b").forEach(el => {
        el.style.setProperty('background-color', '#B58863', 'important');
        el.classList.remove("highlight-background-b");
    });
    document.querySelectorAll(".highlight-background-w").forEach(el => {
        el.style.setProperty('background-color', '#F0D9B5', 'important');
        el.classList.remove("highlight-background-w");
    });
    document.querySelectorAll('.square.drag-over').forEach((sq) => {
        sq.classList.remove('drag-over');
    });
    if (square) {
        pawns.forEach(pawn => {
            if (pawn.position === square.id) {
                pawn.isHighlighted = false;
            }
        });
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

export function HandleEvents(root) {
    let dragState = null;
    // setting up the main events in the board
    const board = document.getElementsByClassName("board")[0];
    board.addEventListener("click", HandleClick);
    console.log(global_board);
    // board.addEventListener('dragstart', (event) => {
    //     const square = event.target.closest('.square');
    //     global_piece_selected = square;
        // pawns.forEach(pawn => {
        //     if (pawn.position === square.id) {
        //         pawn.ShowHighlight();
        //     }
        // });
    //     event.dataTransfer.setData("text/plain", square.id);
    // });
    // board.addEventListener("dragover", (event) => {
    //     const targetSquare = event.target.closest(".square");
    //     if (targetSquare) {
    //         event.preventDefault();
    //     }
    // });
    // board.addEventListener("drop", (event) => {
    //     event.preventDefault();

    //     const targetSquare = event.target.closest(".square");
    //     if (!targetSquare) return;
    //     // Fetch the ID using the exact same format string
    //     const draggedId = event.dataTransfer.getData("text/plain");
    //     const draggedElement = document.getElementById(draggedId);

    //     targetSquare.classList.remove("highlight-drag");
    //     if (targetSquare === draggedElement) {
    //         global_piece_selected = null;
    //         global_piece_selected_object = null;
    //         return;
    //     }
    //     console.log(targetSquare, draggedElement);

        // pawns.forEach(pawn => {
        //     if (pawn.position === global_piece_selected.id) {
        //         if (
        //             [1, 2].includes(Number(targetSquare.id[1]) - Number(draggedElement.id[1])) && 
        //             targetSquare.id[0] === draggedElement.id[0]
        //         ) {
        //             pawn.Move(draggedElement, targetSquare, global_board);
        //             pawn.HasMoved = true;
        //             pawn.position = targetSquare.id;
        //         }
        //     }
        // });
    //     global_piece_selected = null;
    //     global_piece_selected_object = null;
    // });
    // board.addEventListener("dragenter", (event) => {
    //     event.preventDefault();
    //     const targetSquare = event.target.closest(".square");
    //     targetSquare.classList.add("highlight-drag");
    //     // targetSquare.style.backgroundColor = "rgba(255, 255, 75, 0.45)";
    // });
    // board.addEventListener("dragleave", (event) => {
    //     // Only remove highlight if leaving the square itself, not moving over a child piece
    //     const targetSquare = event.target.closest(".square");
    //     console.log(event.relatedTarget);
        
    //     if (!targetSquare.contains(event.relatedTarget)) {
    //         targetSquare.classList.remove("highlight-drag");
    //     }
    // });
    board.addEventListener("pointerdown", (e) => {
        const piece = e.target.closest('.piece');
        const originSquare = piece?.closest('.square');

        if (!piece || !originSquare) return;

        e.preventDefault();
        piece.setPointerCapture(e.pointerId);

        const rect = piece.getBoundingClientRect();
        dragState = {
            piece,
            originSquare,
            pointerId: e.pointerId,
            size: rect.width,
            hoverSquare: null,
        };
        global_piece_selected = originSquare;
        pawns.forEach(pawn => {
            if (pawn.position === originSquare.id) {
                pawn.ShowHighlight();
            }
        });

        piece.classList.add('dragging');
        piece.style.width = `${rect.width}px`;
        piece.style.height = `${rect.height}px`;
        piece.style.left = `${e.clientX}px`;
        piece.style.top = `${e.clientY}px`;
    });
    board.addEventListener("pointermove", (e) => {
        if (!dragState || e.pointerId !== dragState.pointerId) return;

        dragState.piece.style.left = `${e.clientX}px`;
        dragState.piece.style.top = `${e.clientY}px`;
        const targetSquare = getSquareUnderPointer(e.clientX, e.clientY);
        if (targetSquare !== dragState.hoverSquare) {
            clearHighlights(global_piece_selected);
            dragState.hoverSquare = targetSquare;
            if (targetSquare) targetSquare.classList.add('drag-over');
        }
        pawns.forEach(pawn => {
            if (pawn.position === dragState.originSquare.id) {
                pawn.ShowHighlight();
            }
        });
    });
    let hasClickedAgain = false;
    function finishDrag(e) {
        if (!dragState || e.pointerId !== dragState.pointerId) return;
        let isPieceMoved = false;
        const { piece, originSquare, hoverSquare } = dragState;
        hasClickedAgain = e.target.closest('.square') === global_piece_selected;
        clearHighlights(global_piece_selected);

        piece.classList.remove('dragging');
        piece.style.width = '';
        piece.style.height = '';
        piece.style.left = '';
        piece.style.top = '';
        if (hoverSquare) {
            pawns.forEach(pawn => {
                if (pawn.position === global_piece_selected.id) {
                    if (
                        [1, 2].includes(Number(hoverSquare.id[1]) - Number(originSquare.id[1])) && 
                        hoverSquare.id[0] === originSquare.id[0]
                    ) {
                        pawn.Move(originSquare, hoverSquare, global_board);
                        pawn.HasMoved = true;
                        pawn.position = hoverSquare.id;
                        isPieceMoved = true;
                    }
                }
            });
            hasClickedAgain = false;
        }
        if (!isPieceMoved && hasClickedAgain) {
            pawns.forEach(pawn => {
                if (pawn.position === dragState.originSquare.id) {
                    pawn.ShowHighlight();
                }
            });
        }
        
        dragState = null;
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