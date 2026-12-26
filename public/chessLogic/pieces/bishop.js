import { Piece } from "./pieces.js";

export class Bishop extends Piece {
    constructor(color) {
        super(color);
        this.Type = "Bishop";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/bishop.png`;
    }
    Move() {
        
    }
    CapturePiece() {

    }
};