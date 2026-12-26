import { Piece } from "./pieces.js";

export class King extends Piece {
    constructor(color) {
        super(color);
        this.Type = "King";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/king.png`;
    }
    Move() {
        
    }
    CapturePiece() {

    }
};