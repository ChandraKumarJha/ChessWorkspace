import { Piece } from "./pieces.js";

export class Queen extends Piece {
    constructor(color, id) {
        super(color, id);
        this.Type = "Queen";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/queen.png`;
        this.value = 9;
    }
    Move() {
        
    }
    CapturePiece() {

    }
};