const KEY = 'savedGame';
let discarded = false;

export function saveGame(data) {
    if (!discarded) localStorage.setItem(KEY, JSON.stringify(data));
}

export function loadGame() {
    return JSON.parse(localStorage.getItem(KEY));
}

export function newGame() {
    discarded = true; // stops the page saving again while it reloads
    localStorage.removeItem(KEY);
    location.reload();
}

export function replaceGame(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
    discarded = true; // stops the old game overwriting it during reload
    location.reload();
}