import { Piece } from "./pieces.js";
import { global_board } from "../main.js";
import { bishops, knights, pawns, queens, rooks } from "../board.js";

export class Pawn extends Piece {
    constructor(color, id) {
        super(color, id);
        this.Type = "Pawn";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/pawn.png`;
        this.value = 1;
        this.isHighlighted = false;
    }
    ShowHighlight() {
        if (this.isHighlighted) return;
        
        if (this.Color === "White") {
            if (Number(this.position[1]) === 7) this.HasMoved = true;

            // giving the pawn capturing logic
            global_board.BoardInfo.forEach((row, rowIdx) => {
                row.forEach((square, squareIdx) => {
                    if (square.Id === this.position) {
                        if (rowIdx < 8 && squareIdx < 8) {
                            const captureIds = [];
                            if (global_board.BoardInfo[rowIdx - 1][squareIdx - 1]) {
                                captureIds.push({
                                    Id: global_board.BoardInfo[rowIdx - 1][squareIdx - 1].Id,
                                    Row: rowIdx - 1,
                                    Col: squareIdx - 1
                                });
                            }
                            if (global_board.BoardInfo[rowIdx - 1][squareIdx + 1]) {
                                captureIds.push({
                                    Id: global_board.BoardInfo[rowIdx - 1][squareIdx + 1].Id,
                                    Row: rowIdx - 1,
                                    Col: squareIdx + 1
                                });
                            }
                            captureIds.forEach(element => {
                                this.checkIfPieceExistAndHighlight(element);
                            });
                        }
                    }
                });
            });

            function enableSingleMovement(pos) {
                const parentElement = document.getElementById(`${pos[0]}${Number(pos[1]) + 1}`);
                const highlightSpan = document.createElement("span");
                highlightSpan.classList.add("highlight");
                parentElement.appendChild(highlightSpan);
            }

            // if forward square contains another element, disable the pawn forward movement
            for (let rowIdx = 0; rowIdx < global_board.BoardInfo.length; rowIdx++) {
                const row = global_board.BoardInfo[rowIdx];

                for (let squareIdx = 0; squareIdx < row.length; squareIdx++) {
                    const square = row[squareIdx];
                
                    if (square.Id === this.position) {
                        if (rowIdx === 0) return;
                        const targetSquareOne = global_board.BoardInfo[rowIdx - 1][squareIdx];
                        const targetSquareTwo = global_board.BoardInfo[rowIdx - 2][squareIdx];
                        if (targetSquareTwo.Piece) {
                            enableSingleMovement(this.position);
                            this.HighlightSquareElement();
                            return;
                        }
                        if (targetSquareOne.Piece) {
                            this.HighlightSquareElement();
                            return; 
                        }
                    }
                }
            }

            if (this.HasMoved) {
                enableSingleMovement(this.position);
            }
            else if (!this.HasMoved) {
                const parentElements = [
                    document.getElementById(`${this.position[0]}${Number(this.position[1]) + 1}`),
                    document.getElementById(`${this.position[0]}${Number(this.position[1]) + 2}`)
                ];
                parentElements.forEach(el => {
                    const highlightSpan = document.createElement("span");
                    highlightSpan.classList.add("highlight");
                    el.appendChild(highlightSpan);
                });
            }
        }
        else {
            if (Number(this.position[1]) === 2) this.HasMoved = true;

            // giving the pawn capturing logic
            global_board.BoardInfo.forEach((row, rowIdx) => {
                row.forEach((square, squareIdx) => {
                    if (square.Id === this.position) {
                        if (rowIdx < 8 && squareIdx < 8) {
                            const captureIds = [];
                            if (global_board.BoardInfo[rowIdx + 1][squareIdx - 1]) {
                                captureIds.push({
                                    Id: global_board.BoardInfo[rowIdx + 1][squareIdx - 1].Id,
                                    Row: rowIdx + 1,
                                    Col: squareIdx - 1
                                });
                            }
                            if (global_board.BoardInfo[rowIdx + 1][squareIdx + 1]) {
                                captureIds.push({
                                    Id: global_board.BoardInfo[rowIdx + 1][squareIdx + 1].Id,
                                    Row: rowIdx + 1,
                                    Col: squareIdx + 1
                                });
                            }
                            captureIds.forEach(element => {
                                this.checkIfPieceExistAndHighlight(element);
                            });
                        }
                    }
                });
            });

            function enableSingleMovement(pos) {
                const parentElement = document.getElementById(`${pos[0]}${Number(pos[1]) - 1}`);
                const highlightSpan = document.createElement("span");
                highlightSpan.classList.add("highlight");
                parentElement.appendChild(highlightSpan);
            }

            // if forward square contains another element, disabling the pawn forward movement
            for (let rowIdx = 0; rowIdx < global_board.BoardInfo.length; rowIdx++) {
                const row = global_board.BoardInfo[rowIdx];

                for (let squareIdx = 0; squareIdx < row.length; squareIdx++) {
                    const square = row[squareIdx];
                
                    if (square.Id === this.position) {
                        if (rowIdx === 0) return;
                        const targetSquareOne = global_board.BoardInfo[rowIdx + 1][squareIdx];
                        const taregetSquareTwo = global_board.BoardInfo[rowIdx + 2][squareIdx];
                        if (taregetSquareTwo.Piece) {
                            enableSingleMovement(this.position);
                            this.HighlightSquareElement();
                            return; 
                        }
                        if (targetSquareOne.Piece) {
                            this.HighlightSquareElement();
                            return; 
                        }
                    }
                }
            }

            if (this.HasMoved) {
                enableSingleMovement(this.position);
            }
            else if (!this.HasMoved) {
                const parentElements = [
                    document.getElementById(`${this.position[0]}${Number(this.position[1]) - 1}`),
                    document.getElementById(`${this.position[0]}${Number(this.position[1]) - 2}`)
                ];
                parentElements.forEach(el => {
                    const highlightSpan = document.createElement("span");
                    highlightSpan.classList.add("highlight");
                    el.appendChild(highlightSpan);
                });

            }
        }
        this.HighlightSquareElement();
        this.isHighlighted = true;
    }
    clearHighlights(square) {
        document.querySelectorAll(".highlight").forEach(el => {
            el.classList.remove("highlight");
        });
        square.firstChild.style.backgroundColor = "transparent";
    }
    PromotePawn(toEl, board) {
        // writing the pawn promotion logic here
        console.log("Promoting pawn into...");
    }
    Move(from , to, board) {
        if (Number(from.id[1]) === 7 && this.Color === "White") {
            this.PromotePawn(to, board);
            return;
        }
        else if (Number(from.id[1]) === 2 && this.Color === "Black") {
            this.PromotePawn(to, board);
            return;
        }
        // reflecting changes in the browser / rendering the piece
        this.clearHighlights(from);
        to.innerHTML = from.innerHTML;
        from.innerHTML = "";
        this.clearPreviousAttacks(global_board.BoardInfo, this.previousPosition);

        const FromRow = Number(8 - from.id[1]);
        const FromCol = from.id[0].charCodeAt(0) - 97;
        const ToRow = Number(8 - to.id[1]);
        const ToCol = to.id[0].charCodeAt(0) - 97;

        if (to.querySelector("img")) {
            // changing data in the board object
            board.DOMInfo[FromRow][FromCol] = to;
            const pieceAt = id =>   pawns.find(p => p.position === id) || 
                                        knights.find(kn => kn.position === id) ||
                                        bishops.find(b => b.position === id) || 
                                        rooks.find(r => r.position === id) || 
                                        queens.find(q => q.position === id);
            if (board.BoardInfo[ToRow][ToCol].Piece) {
                const piece = board.BoardInfo[ToRow][ToCol].Piece;
                const pieceInArray = pieceAt(piece.position);
                console.log(piece, pieceInArray);
                if (this.Color !== piece.Color) {
                    piece.isCaptured = true;
                    piece.position = null;
                    piece.isHighlighted = null;
                    this.ChangePoints(this.Color.toLowerCase(), piece.value);
                }
            }
        }
        // changing data in the board object
        board.BoardInfo[FromRow][FromCol].Piece.position = to.id;
        if (this.Color === "White") {
            if (board.BoardInfo[ToRow-1][ToCol-1]) {
                board.BoardInfo[ToRow-1][ToCol-1].isAttackedByWhite = true;
            }
            if (board.BoardInfo[ToRow-1][ToCol+1]) {
                board.BoardInfo[ToRow-1][ToCol+1].isAttackedByWhite = true;
            }
        }
        else {
            if (board.BoardInfo[ToRow+1][ToCol-1]) {
                board.BoardInfo[ToRow+1][ToCol-1].isAttackedByBlack = true;
            }
            if (board.BoardInfo[ToRow+1][ToCol+1]) {
                board.BoardInfo[ToRow+1][ToCol+1].isAttackedByBlack = true;
            }
        }
        board.BoardInfo[ToRow][ToCol].Piece = board.BoardInfo[FromRow][FromCol].Piece;
        board.BoardInfo[FromRow][FromCol].Piece = null;
        
        board.DOMInfo[FromRow][FromCol] = to;
    }
    checkIfPieceExistAndHighlight(el) {
        let pieceHighlighted = false;
        global_board.DOMInfo.forEach(row => {
            row.forEach(square => {
                if (square.id === el.Id) {
                    const piece = square.querySelector("img");
                    if (piece && !pieceHighlighted) {
                        if (!piece.src.includes(this.Color.toLowerCase())) {
                            const highlightSpan = document.createElement("span");
                            highlightSpan.classList.add("highlight-capture");
                            document.getElementById(`${square.id}`).appendChild(highlightSpan);
                            pieceHighlighted = true;
                        }
                    }
                }
            });
        });
    }
    clearPreviousAttacks(boardArray, previous_pos) {
        const r = Number(8 - previous_pos[1]);
        const c = previous_pos[0].charCodeAt(0) - 97;
        if (boardArray[r - 1][c + 1]) {
            if (this.Color === "Black") {
                boardArray[r - 1][c + 1].isAttackedByBlack = false;
            }
            else {
                boardArray[r - 1][c + 1].isAttackedByWhite = false;
            }
        }
        if (boardArray[r - 1][c - 1]) {
            if (this.Color === "Black") {
                boardArray[r - 1][c - 1].isAttackedByBlack = false;
            }
            else {
                boardArray[r - 1][c - 1].isAttackedByWhite = false;
            }
        }
    }
};