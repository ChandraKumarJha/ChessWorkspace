import { applyMove, toCoords } from './state.js';
import { getStatus, isInCheck, findKing } from './moves.js';
import { createSquares, render } from './render.js';
import { toNotation } from './notation.js';

const DEPTH = 13; // higher is stronger but slower
const LETTER = { pawn: 'p', knight: 'n', bishop: 'b', rook: 'r', queen: 'q', king: 'k' };
const PROMO = { q: 'queen', r: 'rook', b: 'bishop', n: 'knight' };
// turns a centipawn score into White's winning chance, 0 to 100
export const winChance = cp => 100 / (1 + Math.exp(-0.00368 * cp));
const other = color => color === 'white' ? 'black' : 'white';

export function toFEN({ board, turn, half, full }) {
    const rows = board.map(row => row.map(p => {
        if (!p) return '1';
        return p.color === 'white' ? LETTER[p.type].toUpperCase() : LETTER[p.type];
    }).join('').replace(/1+/g, run => run.length)).join('/');

    const unmoved = (r, c, type, color) => {
        const p = board[r][c];
        return p?.type === type && p.color === color && !p.hasMoved;
    };
    let castling = '';
    for (const [flag, r, c, color] of [['K', 7, 7, 'white'], ['Q', 7, 0, 'white'], ['k', 0, 7, 'black'], ['q', 0, 0, 'black']]) {
        if (unmoved(r, 4, 'king', color) && unmoved(r, c, 'rook', color)) castling += flag;
    }

    let ep = '-';
    board.forEach((row, r) => row.forEach((p, c) => {
        if (p?.justDoubled && p.color !== turn) ep = `${'abcdefgh'[c]}${8 - r + (p.color === 'white' ? -1 : 1)}`;
    }));

    return `${rows} ${turn[0]} ${castling || '-'} ${ep} ${half} ${full}`;
}

// every position of the game, from the start to now
export function positionsOf({ start, moves }) {
    let { board, turn, quietMoves: half, fullmove: full } = start;
    const list = [{ board, turn, half, full }];
    for (const [from, to, promo] of moves) {
        const [r, c] = toCoords(from);
        const pawn = board[r][c].type === 'pawn';
        const result = applyMove(board, from, to, promo ?? undefined);
        half = pawn || result.captured ? 0 : half + 1;
        if (turn === 'black') full++;
        board = result.board;
        turn = other(turn);
        list.push({ board, turn, half, full });
    }
    return list;
}

let worker;
let queue = Promise.resolve();

function search(fen) {
    worker ??= new Worker('/engine/stockfish-19-lite-single.js');
    return new Promise((resolve, reject) => {
        let info = { type: 'cp', value: 0, pv: [] };
        worker.onerror = () => reject(new Error('Could not load the engine.'));
        worker.onmessage = ({ data }) => {
            const m = String(data).match(/score (cp|mate) (-?\d+)(?! \w+bound).* pv (.+)/);
            if (m) info = { type: m[1], value: Number(m[2]), pv: m[3].split(' ') };
            if (String(data).startsWith('bestmove')) resolve(info);
        };
        worker.postMessage(`position fen ${fen}`);
        worker.postMessage(`go depth ${DEPTH}`);
    });
}

// Score from White's side. Searches run one at a time.
export function evaluate(position) {
    const sign = position.turn === 'white' ? 1 : -1;
    const status = getStatus(position.board, position.turn);
    if (status === 'checkmate') return Promise.resolve({ score: -sign * 1000, label: 'checkmate', pv: [] });
    if (status === 'stalemate') return Promise.resolve({ score: 0, label: 'stalemate', pv: [] });

    const job = queue.then(() => search(toFEN(position))).then(({ type, value, pv }) => {
        const white = sign * value;
        if (type === 'mate') {
            return { score: Math.sign(white) * 1000, label: `mate in ${Math.abs(value)} for ${white > 0 ? 'White' : 'Black'}`, pv };
        }
        const pawns = white / 100;
        return { score: Math.max(-1000, Math.min(1000, white)), label: `${pawns > 0 ? '+' : ''}${pawns.toFixed(2)}`, pv };
    });
    queue = job.catch(() => {});
    return job;
}

// turn engine moves such as e2e4 into notation such as e4
export function line(board, pv, length) {
    return pv.slice(0, length).map(uci => {
        const from = uci.slice(0, 2);
        const to = uci.slice(2, 4);
        const promo = PROMO[uci[4]];
        const text = toNotation(board, from, to, promo);
        board = applyMove(board, from, to, promo).board;
        return text;
    }).join(' ');
}

export function createAnalysis(root, getGame) {
    const panel = document.createElement('div');
    panel.className = 'analysis';
    panel.innerHTML = `
        <div><button type="button">Analyse: Off</button> <button type="button">Review game</button></div>
        <p></p>`;
    const [toggle, review] = panel.querySelectorAll('button');
    const output = panel.querySelector('p');
    root.append(panel);

    let on = false;
    let version = 0; // changes whenever the game changes, to drop old results

    async function showCurrent() {
        if (!on) return;
        const mine = version;
        const position = positionsOf(getGame()).at(-1);
        output.textContent = 'Thinking…';
        try {
            const result = await evaluate(position);
            if (mine !== version || !on) return;
            const best = line(position.board, result.pv, 6);
            output.textContent = `Evaluation: ${result.label}${best ? ` | Best line: ${best}` : ''}`;
        } catch (e) {
            output.textContent = e.message;
        }
    }

    toggle.addEventListener('click', () => {
        on = !on;
        toggle.textContent = `Analyse: ${on ? 'On' : 'Off'}`;
        output.textContent = '';
        showCurrent();
    });

    const view = document.createElement('div');
    view.className = 'review';
    view.hidden = true;
    view.innerHTML = `
        <p class="summary"></p>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none"><polyline/><line y1="0" y2="40"/></svg>
        <div class="eval-bar"><div></div></div>
        <div class="board preview"></div>
        <p class="comment"></p>
        <div><button type="button">◀ Back</button> <button type="button">Next ▶</button> <button type="button">Next mistake</button></div>`;
    panel.append(view);
    const summary = view.querySelector('.summary');
    const graph = view.querySelector('svg');
    const [curve, marker] = graph.children;
    const bar = view.querySelector('.eval-bar div');
    const preview = view.querySelector('.preview');
    const comment = view.querySelector('.comment');
    const [back, next, nextBad] = view.querySelectorAll('button');
    createSquares(preview);

    let data = null; // { positions, results, ratings, moves }
    let ply = 0;

    function show(n) {
        const { positions, results, ratings, moves } = data;
        ply = Math.max(0, Math.min(n, moves.length));
        const { board, turn } = positions[ply];
        const best = results[ply].pv[0];
        // the marked piece and dot show the engine's choice for this position
        render(preview, board, best?.slice(0, 2) ?? null, best ? [best.slice(2, 4)] : [],
            isInCheck(board, turn) ? findKing(board, turn) : null, ply ? moves[ply - 1].slice(0, 2) : []);
        bar.style.width = `${winChance(results[ply].score)}%`;
        const x = moves.length ? ply / moves.length * 100 : 0;
        marker.setAttribute('x1', x);
        marker.setAttribute('x2', x);
        const played = ply ? `${ratings[ply - 1].text}. ` : 'Start. ';
        const hint = best ? ` Best now: ${line(board, results[ply].pv, 4)}` : '';
        comment.textContent = `${played}Evaluation: ${results[ply].label}.${hint}`;
    }

    back.addEventListener('click', () => show(ply - 1));
    next.addEventListener('click', () => show(ply + 1));
    nextBad.addEventListener('click', () => {
        const count = data.ratings.length;
        for (let step = 0; step < count; step++) {
            const i = (ply + step) % count;
            if (data.ratings[i].bad) return show(i + 1);
        }
    });
    graph.addEventListener('click', e => {
        const { left, width } = graph.getBoundingClientRect();
        show(Math.round((e.clientX - left) / width * data.moves.length));
    });

    review.addEventListener('click', async () => {
        const mine = version;
        const game = getGame();
        const moves = [...game.moves];
        const positions = positionsOf(game);
        const results = [];
        view.hidden = true;
        review.disabled = true;
        try {
            for (const [i, position] of positions.entries()) {
                output.textContent = `Reviewing ${i + 1} of ${positions.length}…`;
                results.push(await evaluate(position));
                if (mine !== version) return;
            }
            const totals = { white: [], black: [] };
            const ratings = moves.map(([from, to, promo], i) => {
                const { board, turn, full } = positions[i];
                const sign = turn === 'white' ? 1 : -1;
                const drop = Math.max(0, sign * (winChance(results[i].score) - winChance(results[i + 1].score)));
                const uci = from + to + (promo ? LETTER[promo] : '');
                const name = uci === results[i].pv[0] ? 'Best'
                    : drop >= 20 ? 'Blunder' : drop >= 10 ? 'Mistake' : drop >= 5 ? 'Inaccuracy'
                    : drop >= 2 ? 'Good' : 'Excellent';
                const accuracy = name === 'Best' ? 100
                    : Math.max(0, Math.min(100, 103.17 * Math.exp(-0.04354 * drop) - 3.17));
                totals[turn].push(accuracy);
                const dots = turn === 'white' ? '.' : '...';
                return { name, bad: drop >= 5 && name !== 'Best', turn,
                    text: `${full}${dots} ${toNotation(board, from, to, promo ?? undefined)}: ${name}` };
            });
            const describe = side => {
                const list = totals[side];
                const mean = list.length ? (list.reduce((a, b) => a + b, 0) / list.length).toFixed(1) : '-';
                const count = name => ratings.filter(r => r.turn === side && r.name === name).length;
                return `${side === 'white' ? 'White' : 'Black'}: ${mean}% accuracy, ${count('Inaccuracy')} inaccuracies, ${count('Mistake')} mistakes, ${count('Blunder')} blunders`;
            };
            summary.textContent = `${describe('white')}\n${describe('black')}`;
            curve.setAttribute('points', results.map((r, i) =>
                `${moves.length ? i / moves.length * 100 : 0},${40 - winChance(r.score) * 0.4}`).join(' '));
            data = { positions, results, ratings, moves };
            output.textContent = '';
            view.hidden = false;
            show(0);
        } catch (e) {
            output.textContent = e.message;
        } finally {
            review.disabled = false;
        }
    });

    let lastKey = '';
    return {
        update() {
            const key = JSON.stringify(getGame().moves);
            if (key === lastKey) return;
            lastKey = key;
            version++;
            view.hidden = true;
            output.textContent = '';
            showCurrent();
        },
    };
}