import { Piece } from "./pieces.js";

export class Rook extends Piece {
    constructor(color, id) {
        super(color, id);
        this.Type = "Rook";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/rook.png`;
        this.value = 5;
    }
    Move() {

    }
    CapturePiece() {

    }
};