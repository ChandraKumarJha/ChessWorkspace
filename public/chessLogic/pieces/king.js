import { Piece } from "./pieces.js";

export class King extends Piece {
    constructor(color, id) {
        super(color, id);
        this.Type = "King";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/king.png`;
    }
    Move() {
        
    }
    CapturePiece() {

    }
};