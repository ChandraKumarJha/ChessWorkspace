import { global_board } from "../main.js";
import { Piece } from "./pieces.js";

export class Bishop extends Piece {
    constructor(color, id) {
        super(color, id);
        this.Type = "Bishop";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/bishop.png`;
        this.value = 3;
        this.isHighlighted = false;
    }
    ShowHighlight() {
        if (this.isHighlighted) return;

        // changing the parentElements to diagonal Elements
        // right diagonal upward
        const row = 8 - Number(this.position[1]);
        const col = this.position[0].charCodeAt(0) - 97;
        // right diagonal upward
        for (let i = 1; i < 8; i++) {
            if (global_board.BoardInfo[row - i]) {
                if (global_board.BoardInfo[row - i][col + i]) {
                    const parentElement = global_board.DomElement.querySelector(`#${this.ConvertRowColIntoId(row - i, col + i)}`);
                    if (parentElement.querySelector("img")) {
                        const samePlayerPiece = parentElement.querySelector("img").src.includes(this.Color.toLowerCase());
                        if (!samePlayerPiece) {
                            this.checkIfPieceExistAndHighlight(parentElement);
                        }
                        break;
                    }
                    else {
                        const highlightSpan = document.createElement("span");
                        highlightSpan.classList.add("highlight");
                        parentElement.appendChild(highlightSpan);
                        
                    }
                }
            }
        }
        // left diagonal upward
        for (let i = 1; i < 8; i++) {
            if (global_board.BoardInfo[row - i]) {
                if (global_board.BoardInfo[row - i][col - i]) {
                    const parentElement = global_board.DomElement.querySelector(`#${this.ConvertRowColIntoId(row - i, col - i)}`);
                    if (parentElement.querySelector("img")) {
                        const samePlayerPiece = parentElement.querySelector("img").src.includes(this.Color.toLowerCase());
                        if (!samePlayerPiece) {
                            this.checkIfPieceExistAndHighlight(parentElement);
                        }
                        break;
                    }
                    else {
                        const highlightSpan = document.createElement("span");
                        highlightSpan.classList.add("highlight");
                        parentElement.appendChild(highlightSpan);
                        
                    }
                }
            }
        }
        // right diagonal downward
        for (let i = 1; i < 8; i++) {
           if (global_board.BoardInfo[row + i]) {
                if (global_board.BoardInfo[row + i][col - i]) {
                    const parentElement = global_board.DomElement.querySelector(`#${this.ConvertRowColIntoId(row + i, col - i)}`);
                    if (parentElement.querySelector("img")) {
                        const samePlayerPiece = parentElement.querySelector("img").src.includes(this.Color.toLowerCase());
                        if (!samePlayerPiece) {
                            this.checkIfPieceExistAndHighlight(parentElement);
                        }
                        break;
                    }
                    else {
                        const highlightSpan = document.createElement("span");
                        highlightSpan.classList.add("highlight");
                        parentElement.appendChild(highlightSpan);
                        
                    }
                }
            } 
        }
        // left diagonal downward
        for (let i = 1; i < 8; i++) {
            if (global_board.BoardInfo[row + i]) {
                if (global_board.BoardInfo[row + i][col + i]) {
                    const parentElement = global_board.DomElement.querySelector(`#${this.ConvertRowColIntoId(row + i, col + i)}`);
                    if (parentElement.querySelector("img")) {
                        const samePlayerPiece = parentElement.querySelector("img").src.includes(this.Color.toLowerCase());
                        if (!samePlayerPiece) {
                            this.checkIfPieceExistAndHighlight(parentElement);
                        }
                        break;
                    }
                    else {
                        const highlightSpan = document.createElement("span");
                        highlightSpan.classList.add("highlight");
                        parentElement.appendChild(highlightSpan);
                        
                    }
                }
            }
        }

        this.HighlightSquareElement();
        this.isHighlighted = true;
    }
    checkIfPieceExistAndHighlight(el) {
        const highlightSpan = document.createElement("span");
        highlightSpan.classList.add("highlight-capture");
        document.getElementById(`${el.id}`).appendChild(highlightSpan);
    }
    Move(from, to, board) {
        console.log("moved bishop from ", from, " to ", to);
    }
    clearPreviousAttacks() {

    }
};