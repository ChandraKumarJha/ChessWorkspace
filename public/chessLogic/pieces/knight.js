import { bishops, knights, pawns, queens, rooks } from "../board.js";
import { global_board } from "../main.js";
import { Piece } from "./pieces.js";

export class Knight extends Piece {
    constructor(color, id) {
        super(color, id);
        this.Type = "Knight";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/knight.png`;
        this.value = 3;
        this.isHighlighted = false;
        this.AttackedElements = [
            // forward knight movement
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) + 1)}${Number(this.position[1]) + 2}`),
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) - 1)}${Number(this.position[1]) + 2}`),
            // backward knight movement
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) + 1)}${Number(this.position[1]) - 2}`),
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) - 1)}${Number(this.position[1]) - 2}`),
            // left knight movement
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) - 2)}${Number(this.position[1]) + 1}`),
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) - 2)}${Number(this.position[1]) - 1}`),
            // right knight movement
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) + 2)}${Number(this.position[1]) + 1}`),
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) + 2)}${Number(this.position[1]) - 1}`)
        ];
    }
    ShowHighlight() {
        if (this.isHighlighted) return;

        this.AttackedElements.forEach(el => {
            if (el) {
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
            }
        });
        this.HighlightSquareElement();
        this.isHighlighted = true;
    }
    checkIfPieceExistAndHighlight(el) {
        const highlightSpan = document.createElement("span");
        highlightSpan.classList.add("highlight-capture");
        document.getElementById(`${el.id}`).appendChild(highlightSpan);
    }
    clearHighlights(square) {
        document.querySelectorAll(".highlight").forEach(el => {
            el.classList.remove("highlight");
        });
        square.firstChild.style.backgroundColor = "transparent";
    }
    Move(from, to, board) {
        this.clearHighlights(from);
        to.innerHTML = from.innerHTML;
        from.innerHTML = "";
        this.clearPreviousAttacks(global_board.BoardInfo, this.previousPosition);
        this.ChangeAttackElements();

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
    ChangeAttackElements() {
        this.AttackedElements = [
            // forward knight movement
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) + 1)}${Number(this.position[1]) + 2}`),
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) - 1)}${Number(this.position[1]) + 2}`),
            // backward knight movement
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) + 1)}${Number(this.position[1]) - 2}`),
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) - 1)}${Number(this.position[1]) - 2}`),
            // left knight movement
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) - 2)}${Number(this.position[1]) + 1}`),
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) - 2)}${Number(this.position[1]) - 1}`),
            // right knight movement
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) + 2)}${Number(this.position[1]) + 1}`),
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) + 2)}${Number(this.position[1]) - 1}`)
        ];
    }
};