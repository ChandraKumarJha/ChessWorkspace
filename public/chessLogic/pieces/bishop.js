import { Piece } from "./pieces.js";

export class Bishop extends Piece {
    constructor(color, id) {
        super(color, id);
        this.Type = "Bishop";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/bishop.png`;
        this.value = 3;
    }
    Move() {
        
    }
    CapturePiece() {

    }
};