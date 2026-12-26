import { Piece } from "./pieces.js";

export class Queen extends Piece {
    constructor(color) {
        super(color);
        this.Type = "Queen";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/queen.png`;
    }
    Move() {
        
    }
    CapturePiece() {

    }
};