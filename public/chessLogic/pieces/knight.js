import { Piece } from "./pieces.js";

export class Knight extends Piece {
    constructor(color, id) {
        super(color, id);
        this.Type = "Knight";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/knight.png`;
        this.value = 3;
    }
    Move() {
        
    }
    CapturePiece() {

    }
};