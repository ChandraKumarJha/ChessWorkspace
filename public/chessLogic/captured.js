const ORDER = ['pawn', 'knight', 'bishop', 'rook', 'queen'];

const captured = { white: [], black: [] }; // keyed by who did the capturing
const capturer = piece => piece.color === 'white' ? 'black' : 'white';

export function addCapture(piece) {
    captured[capturer(piece)].push(piece);
    render(capturer(piece));
}

// Undo reverses the latest move, so drop that side's last capture
export function removeCapture(piece) {
    captured[capturer(piece)].pop();
    render(capturer(piece));
}

function render(side) {
    const images = [...captured[side]]
        .sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type))
        .map(piece => {
            const img = document.createElement('img');
            img.src = `/assets/pieces/${piece.color}/${piece.type}.png`;
            img.alt = `${piece.color} ${piece.type}`;
            img.className = 'captured-image';
            return img;
        });
    document.getElementById(`${side}-captured`).replaceChildren(...images);
}