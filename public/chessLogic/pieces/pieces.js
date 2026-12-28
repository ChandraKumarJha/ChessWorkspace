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
};