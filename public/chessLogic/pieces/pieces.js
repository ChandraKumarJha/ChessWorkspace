export class Piece{
    constructor(color) {
        this.Color = color;
        this.HasMoved = false;
        this.isCaptured = false;
    }
    AddImageToSquare(square) {
        const image = document.createElement('img');
        image.src = this.ImageURL;
        image.style.height = '100%';
        image.style.width = '100%';
        square.appendChild(image);
    }
};