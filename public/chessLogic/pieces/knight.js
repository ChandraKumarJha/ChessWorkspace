import { global_board } from "../main.js";
import { Piece } from "./pieces.js";

export class Knight extends Piece {
    constructor(color, id) {
        super(color, id);
        this.Type = "Knight";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/knight.png`;
        this.value = 3;
        this.isHighlighted = false;
    }
    ShowHighlight() {
        if (this.isHighlighted) return;

        const parentElements = [
            // forward knight movement
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) + 1)}${Number(this.position[1]) + 2}`),
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) - 1)}${Number(this.position[1]) + 2}`),
            // backward knight movement
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) - 1)}${Number(this.position[1]) - 2}`),
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) - 1)}${Number(this.position[1]) - 2}`),
            // left knight movement
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) - 2)}${Number(this.position[1]) + 1}`),
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) - 2)}${Number(this.position[1]) - 1}`),
            // right knight movement
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) + 2)}${Number(this.position[1]) + 1}`),
            document.getElementById(`${String.fromCharCode(this.position[0].charCodeAt(0) + 2)}${Number(this.position[1]) - 1}`)
        ];
        parentElements.forEach(el => {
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
        console.log("moved knight from ", from, " to ", to);
    }
    clearPreviousAttacks() {

    }
};