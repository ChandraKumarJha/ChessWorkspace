const body = document.querySelector('body');

function createBoard() {
    const container = document.querySelector('#container');
    for (let i = 1; i <= 8; ++i) {
        for (let j = 1; j <= 8; j++) {
            const tile = document.createElement('div');
            if (i % 2 === 0 && j % 2 === 1) {
                tile.style.backgroundColor = 'black';
            }
            if (i % 2 === 1 && j % 2 === 0) {
                tile.style.backgroundColor = 'black';
            }
            tile.style.height = '85px';
            tile.style.width = '85px';
            tile.style.gridRowStart = `${i}`;
            tile.style.gridColumnStart = `${j}`;
            container.appendChild(tile);
        }
    }
    body.appendChild(container);
}

window.addEventListener('DOMContentLoaded', createBoard);