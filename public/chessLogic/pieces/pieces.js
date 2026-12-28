import { White } from "../main.js";
import { Black } from "../main.js";
import { whitePointsEl, blackPointsEl } from "../../index.js";

export class Piece{
    constructor(color, id) {
        this.Color = color;
        this.HasMoved = false;
        this.isCaptured = false;
        this.position = id;
        this.previousPosition = id;
    }
    AddImageToSquare(square) {
        const image = document.createElement('img');
        image.src = this.ImageURL;
        image.style.height = '100%';
        image.style.width = '100%';
        image.classList.add("piece");
        square.appendChild(image);
    }
    ChangePoints(color) {
        if (color === "white") {
            White.points += this.value;
        }
        else {
            Black.points += this.value;
        }
        whitePointsEl.innerText = White.points;
        blackPointsEl.innerText = Black.points;
    }
    HighlightSquareElement() {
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
    }
    ConvertRowColIntoId(row, col) {
        return `${String.fromCharCode(col + 97)}${8 - row}`;
    }
};