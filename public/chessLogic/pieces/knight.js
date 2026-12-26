import { Piece } from "./pieces.js";

export class Knight extends Piece {
    constructor(color) {
        super(color);
        this.Type = "Knight";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/knight.png`;
    }
    Move() {
        
    }
    CapturePiece() {

    }
};