import { bishops, knights, pawns, queens, rooks } from "../board.js";
import { global_board } from "../main.js";
import { Piece } from "./pieces.js";

export class Bishop extends Piece {
    constructor(color, id) {
        super(color, id);
        this.Type = "Bishop";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/bishop.png`;
        this.value = 3;
        this.isHighlighted = false;
        this.AttackedElements = [];
    }
    UpdateAttackArray(array, position) {
        const row = 8 - Number(position[1]);
        const col = position[0].charCodeAt(0) - 97;
        // right diagonal upward
        for (let i = 1; i < 9; i++) {
            if (global_board.BoardInfo[row - i]) {
                if (global_board.BoardInfo[row - i][col + i]) {
                    const parentElement = global_board.DomElement.querySelector(`#${this.ConvertRowColIntoId(row - i, col + i)}`);
                    if (parentElement.querySelector("img")) {
                        const samePlayerPiece = parentElement.querySelector("img").src.includes(this.Color.toLowerCase());
                        if (!samePlayerPiece) {
                            array.push(parentElement);
                        }
                        break;
                    }
                    else {
                        array.push(parentElement);
                    }
                }
            }
        }
        // left diagonal upward
        for (let i = 1; i < 9; i++) {
            if (global_board.BoardInfo[row - i]) {
                if (global_board.BoardInfo[row - i][col - i]) {
                    const parentElement = global_board.DomElement.querySelector(`#${this.ConvertRowColIntoId(row - i, col - i)}`);
                    if (parentElement.querySelector("img")) {
                        const samePlayerPiece = parentElement.querySelector("img").src.includes(this.Color.toLowerCase());
                        if (!samePlayerPiece) {
                            array.push(parentElement);
                        }
                        break;
                    }
                    else {
                        array.push(parentElement);
                    }
                }
            }
        }
        // right diagonal downward
        for (let i = 1; i < 9; i++) {
           if (global_board.BoardInfo[row + i]) {
                if (global_board.BoardInfo[row + i][col - i]) {
                    const parentElement = global_board.DomElement.querySelector(`#${this.ConvertRowColIntoId(row + i, col - i)}`);
                    if (parentElement.querySelector("img")) {
                        const samePlayerPiece = parentElement.querySelector("img").src.includes(this.Color.toLowerCase());
                        if (!samePlayerPiece) {
                            array.push(parentElement);
                        }
                        break;
                    }
                    else {
                        array.push(parentElement);
                    }
                }
            } 
        }
        // left diagonal downward
        for (let i = 1; i < 9; i++) {
            if (global_board.BoardInfo[row + i]) {
                if (global_board.BoardInfo[row + i][col + i]) {
                    const parentElement = global_board.DomElement.querySelector(`#${this.ConvertRowColIntoId(row + i, col + i)}`);
                    if (parentElement.querySelector("img")) {
                        const samePlayerPiece = parentElement.querySelector("img").src.includes(this.Color.toLowerCase());
                        if (!samePlayerPiece) {
                            array.push(parentElement);
                        }
                        break;
                    }
                    else {
                        array.push(parentElement);
                    }
                }
            }
        }
    }
    ShowHighlight() {
        if (this.isHighlighted) return;

        this.AttackedElements = [];
        // changing the parentElements to diagonal Elements
        this.UpdateAttackArray(this.AttackedElements, this.position);
        this.AttackedElements.forEach(el => {
                if (el.querySelector("img")) {
                    const samePlayerPiece = el.querySelector("img").src.includes(this.Color.toLowerCase());
                    if (!samePlayerPiece) {
                            this.checkIfPieceExistAndHighlight(el);
                    }
                }
                else {
                    const highlightSpan = document.createElement("span");
                    highlightSpan.classList.add("highlight");
                    el.appendChild(highlightSpan);
                }
        });

        this.HighlightSquareElement();
        this.isHighlighted = true;
    }
    clearHighlights(square) {
        document.querySelectorAll(".highlight").forEach(el => {
            el.classList.remove("highlight");
        });
        square.firstChild.style.backgroundColor = "transparent";
    }
    checkIfPieceExistAndHighlight(el) {
        const highlightSpan = document.createElement("span");
        highlightSpan.classList.add("highlight-capture");
        document.getElementById(`${el.id}`).appendChild(highlightSpan);
    }
    Move(from, to, board) {
        this.clearHighlights(from);
        to.innerHTML = from.innerHTML;
        from.innerHTML = "";
    
        this.clearPreviousAttacks(global_board.BoardInfo, this.previousPosition);

        this.AttackedElements = [];
        this.UpdateAttackArray(this.AttackedElements, to.id);

        const FromRow = Number(8 - from.id[1]);
        const FromCol = from.id[0].charCodeAt(0) - 97;
        const ToRow = Number(8 - to.id[1]);
        const ToCol = to.id[0].charCodeAt(0) - 97;

        if (to.querySelector("img")) {
            // changing data in the board object
            board.DOMInfo[FromRow][FromCol] = to;
            const pieceAt = square =>   pawns.find(p => p.position === square.id) || 
                                        knights.find(kn => kn.position === square.id) ||
                                        bishops.find(b => b.position === square.id) || 
                                        rooks.find(r => r.position === square.id) || 
                                        queens.find(q => q.position === square.id);
            if (board.BoardInfo[ToRow][ToCol].Piece) {
                const piece = pieceAt(to);
                if (this.Color !== piece.Color) {
                    piece.isCaptured = true;
                    piece.position = null;
                    piece.isHighlighted = null;
                    
                    this.ChangePoints(this.Color.toLowerCase(), piece.value);
                }
            }
        }
        board.BoardInfo[FromRow][FromCol].Piece.position = to.id;
        if (this.Color === "White") {
            this.AttackedElements.forEach(el => {
                if (el) {
                    if (el.querySelector("img")) {
                        const samePlayerPiece = el.querySelector("img").src.includes(this.Color.toLowerCase());
                        if (!samePlayerPiece) {
                            const row = Number(8 - el.id[1]);
                            const col = el.id[0].charCodeAt(0) - 97;
                            board.BoardInfo[row][col].isAttackedByWhite = true;
                        }
                    }
                    else {
                        const row = Number(8 - el.id[1]);
                        const col = el.id[0].charCodeAt(0) - 97;
                        board.BoardInfo[row][col].isAttackedByWhite = true;
                    }
                }
            });
        }
        else {
            this.AttackedElements.forEach(el => {
                if (el) {
                    if (el.querySelector("img")) {
                        const samePlayerPiece = el.querySelector("img").src.includes(this.Color.toLowerCase());
                        if (!samePlayerPiece) {
                            const row = Number(8 - el.id[1]);
                            const col = el.id[0].charCodeAt(0) - 97;
                            board.BoardInfo[row][col].isAttackedByBlack = true;
                        }
                    }
                    else {
                        const row = Number(8 - el.id[1]);
                        const col = el.id[0].charCodeAt(0) - 97;
                        board.BoardInfo[row][col].isAttackedByBlack = true;
                    }
                }
            });
        }
        board.BoardInfo[ToRow][ToCol].Piece = board.BoardInfo[FromRow][FromCol].Piece;
        board.BoardInfo[FromRow][FromCol].Piece = null;
        
        board.DOMInfo[FromRow][FromCol] = to;
    }
    clearPreviousAttacks(boardArray, previous_pos) {
        this.AttackedElements.forEach(el => {
            if (el) {
                const r = Number(8 - el.id[1]);
                const c = el.id[0].charCodeAt(0) - 97;
                if (this.Color === "White") {
                    boardArray[r][c].isAttackedByWhite = false;
                }
                else {
                    boardArray[r][c].isAttackedByBlack = false;
                }
            }
        });
    }
};