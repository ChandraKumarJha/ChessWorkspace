import { Piece } from "./pieces.js";

export class Pawn extends Piece {
    constructor(color) {
        super(color);
        this.Type = "Pawn";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/pawn.png`;
    }
    MoveTwo() {

    }
    MoveOne() {

    }
    CapturePiece() {

    }
};