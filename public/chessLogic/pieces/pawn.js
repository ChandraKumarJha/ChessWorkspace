import { Piece } from "./pieces.js";

export class Pawn extends Piece {
    constructor(color, id) {
        super(color, id);
        this.Type = "Pawn";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/pawn.png`;
        this.value = 1;
    }
    ShowHighlight(board) {
        console.log(
            `${this.position[0]}${Number(this.position[1]) + 1}`, 
            `${this.position[0]}${Number(this.position[1]) + 2}`
        );
        const parentElements = [
            document.getElementById(`${this.position[0]}${Number(this.position[1]) + 1}`),
            document.getElementById(`${this.position[0]}${Number(this.position[1]) + 2}`)
        ];
        parentElements.forEach(el => {
            const highlightSpan = document.createElement("span");
            highlightSpan.classList.add("highlight");
            el.appendChild(highlightSpan);
        });
        document.getElementById(`${this.position}`).firstChild.style.backgroundColor = "rgba(255, 204, 50, 0.55)";
    }
    MoveTwo() {

    }
    MoveOne() {

    }
    CapturePiece() {

    }
};