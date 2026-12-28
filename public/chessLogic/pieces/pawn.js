import { Piece } from "./pieces.js";

export class Pawn extends Piece {
    constructor(color, id) {
        super(color, id);
        this.Type = "Pawn";
        this.ImageURL = `/assets/pieces/${this.Color.toLowerCase()}/pawn.png`;
        this.value = 1;
        this.isHighlighted = false;
    }
    ShowHighlight() {
        if (this.isHighlighted) return;

        if (Number(this.position[1]) === 7) this.HasMoved = true;

        if (this.HasMoved) {
            const parentElement = document.getElementById(`${this.position[0]}${Number(this.position[1]) + 1}`);
            const highlightSpan = document.createElement("span");
            highlightSpan.classList.add("highlight");
            parentElement.appendChild(highlightSpan);
        }
        else if (!this.HasMoved) {
            console.log(this, " has not moved yet.");
            const parentElements = [
                document.getElementById(`${this.position[0]}${Number(this.position[1]) + 1}`),
                document.getElementById(`${this.position[0]}${Number(this.position[1]) + 2}`)
            ];
            parentElements.forEach(el => {
                const highlightSpan = document.createElement("span");
                highlightSpan.classList.add("highlight");
                el.appendChild(highlightSpan);
            });
            
        }
        const SquareToHighlight = document.getElementById(`${this.position}`);

        const text = SquareToHighlight.id;
        const keywords = ["a", "c", "e", "g"];
        const hasMatch = keywords.some(item => text.includes(item));
        if (hasMatch) {
            if (Number(document.getElementById(`${this.position}`).id[1]) % 2 === 0) {
                SquareToHighlight.classList.add("highlight-background-w");
                SquareToHighlight.style.setProperty('background-color', '#F6EA71', 'important');
            }
            else {
                SquareToHighlight.classList.add("highlight-background-b");
                SquareToHighlight.style.setProperty('background-color', '#DCC34A', 'important');
            }
        }
        else {
            if (Number(document.getElementById(`${this.position}`).id[1]) % 2 !== 0) {
                SquareToHighlight.classList.add("highlight-background-w");
                SquareToHighlight.style.setProperty('background-color', '#F6EA71', 'important');
            }
            else {
                SquareToHighlight.classList.add("highlight-background-b");
                SquareToHighlight.style.setProperty('background-color', '#DCC34A', 'important');
            }
        }
        this.isHighlighted = true;
    }
    clearHighlights(square) {
        document.querySelectorAll(".highlight").forEach(el => {
            el.classList.remove("highlight");
        });
        square.firstChild.style.backgroundColor = "transparent";
    }
    PromotePawn(toEl, board) {
        // writing the pawn promotion logic here
        console.log("Promoting pawn into...");
    }
    Move(from , to, board) {
        if (Number(from.id[1]) === 7) {
            this.PromotePawn(to, board);
            return;
        }
        // changing data in the board object
        const FromRow = Number(8 - from.id[1]);
        const FromCol = from.id[0].charCodeAt(0) - 97;
        const ToRow = Number(8 - to.id[1]);
        const ToCol = to.id[0].charCodeAt(0) - 97;

        board.BoardInfo[FromRow][FromCol].Piece.position = to.id;
        if (board.BoardInfo[ToRow-1][ToCol-1]) {
            board.BoardInfo[ToRow-1][ToCol-1].isAttacked = true;
        }
        if (board.BoardInfo[ToRow-1][ToCol+1]) {
            board.BoardInfo[ToRow-1][ToCol+1].isAttacked = true;
        }
        board.BoardInfo[ToRow][ToCol].Piece = board.BoardInfo[FromRow][FromCol].Piece;
        board.BoardInfo[FromRow][FromCol].Piece = null;
        
        board.DOMInfo[FromRow][FromCol] = to;

        // reflecting changes in the frontend / rendering the piece
        this.clearHighlights(from);
        to.innerHTML = from.innerHTML;
        from.innerHTML = "";
    }
    CapturePiece() {

    }
    
};