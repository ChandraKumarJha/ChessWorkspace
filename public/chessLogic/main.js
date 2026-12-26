import { Board } from "./board.js";

let global_board;

// this function adds 64 squares to element and gives it appropriate color
function AddSquares(element) {
    global_board.CreateSquares(element);
}

function DrawPieces() {
    global_board.DrawPieces();
}

export function CreateBoard(root) {
    // setting up the main board
    global_board = new Board(root);
    console.log(global_board);

    const boardElement = document.createElement('div');
    boardElement.classList.add("board");
    root.appendChild(boardElement);
    AddSquares(boardElement);
    DrawPieces();

    // call UpdateBoardInfo() at last
    global_board.UpdateBoardInfo();
}