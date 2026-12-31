export function choosePromotion(color, onChoose) {
    const overlay = document.createElement('div');
    overlay.className = 'promotion-overlay';
    const box = document.createElement('div');
    box.className = 'promotion-box';

    for (const type of ['queen', 'rook', 'bishop', 'knight']) {
        const button = document.createElement('button');
        button.type = 'button';
        const img = document.createElement('img');
        img.src = `/assets/pieces/${color}/${type}.png`;
        img.alt = type;
        button.append(img);
        button.addEventListener('click', () => {
            overlay.remove();
            onChoose(type);
        });
        box.append(button);
    }

    overlay.append(box);
    document.body.append(overlay);
}