import { Piece } from "./pieces.js";

export class Rook extends Piece {
    constructor(color) {
        super(color);
        this.Type = "Rook";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/rook.png`;
    }
    Move() {

    }
    CapturePiece() {

    }
};