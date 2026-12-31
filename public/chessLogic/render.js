import { toCoords } from './state.js';

export function createSquares(boardElement) {
    for (let r = 0; r < 8; r ++) {
        for (let c = 0; c < 8; c++) {
            const square = document.createElement('div');
            square.id = `${'abcdefgh'[c]}${8 - r}`;
            square.className = `square ${(r + c) % 2 ? 'dark' : 'light'}`;
            boardElement.append(square);
        }
    }
}

export function render(boardElement, board, selected, moves, checked, lastMove) {
    for (const square of boardElement.children) {
        const [r, c] = toCoords(square.id);
        const piece = board[r][c];
        square.replaceChildren();
        square.classList.toggle('selected', square.id === selected);
        square.classList.toggle('in-check', square.id === checked);
        square.classList.toggle('last-move', lastMove.includes(square.id));
        if (moves.includes(square.id)) {
            const dot = document.createElement('span');
            dot.className = piece ? 'highlight-capture' : 'highlight';
            square.append(dot);
        }
        if (!piece) continue;

        const img = document.createElement('img');
        img.src = `/assets/pieces/${piece.color}/${piece.type}.png`;
        img.alt = `${piece.color} ${piece.type}`;
        img.className = 'piece';
        img.draggable = false;
        square.append(img);
    }
}

export function flipBoard(boardElement) {
    boardElement.append(...[...boardElement.children].reverse());
}