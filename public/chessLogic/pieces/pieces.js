export class Piece{
    constructor(color, id) {
        this.Color = color;
        this.HasMoved = false;
        this.isCaptured = false;
        this.position = id;
    }
    AddImageToSquare(square) {
        const image = document.createElement('img');
        image.src = this.ImageURL;
        image.style.height = '100%';
        image.style.width = '100%';
        image.classList.add("piece");
        square.appendChild(image);
    }
};