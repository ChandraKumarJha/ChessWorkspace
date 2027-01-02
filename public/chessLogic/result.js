import { newGame } from './save.js';

export function showResult(title, message) {
    const overlay = document.createElement('div');
    overlay.className = 'promotion-overlay';
    const box = document.createElement('div');
    box.className = 'result-box';

    const heading = document.createElement('h2');
    heading.textContent = title;
    const text = document.createElement('p');
    text.textContent = message;

    const again = document.createElement('button');
    again.type = 'button';
    again.textContent = 'New game';
    again.addEventListener('click', newGame);

    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'View board';
    close.addEventListener('click', () => overlay.remove());

    box.append(heading, text, again, close);
    overlay.append(box);
    document.body.append(overlay);
}