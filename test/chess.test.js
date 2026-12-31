const test = require('node:test');
const assert = require('node:assert');

const load = async () => ({
    ...await import('../public/chessLogic/state.js'),
    ...await import('../public/chessLogic/moves.js'),
});

const play = (chess, moves) => moves.split(' ').reduce(
    (board, m) => chess.applyMove(board, m.slice(0, 2), m.slice(2)).board,
    chess.createBoard());

function count(chess, board, color, depth) {
    if (depth === 0) return 1;
    let total = 0;
    for (const file of 'abcdefgh') {
        for (let rank = 1; rank <= 8; rank++) {
            const from = `${file}${rank}`;
            const [r, c] = chess.toCoords(from);
            if (board[r][c]?.color !== color) continue;
            for (const to of chess.getLegalMoves(board, from)) {
                const next = chess.applyMove(board, from, to).board;
                total += count(chess, next, color === 'white' ? 'black' : 'white', depth - 1);
            }
        }
    }
    return total;
}

test('move counts from the start position', async () => {
    const chess = await load();
    assert.strictEqual(count(chess, chess.createBoard(), 'white', 3), 8902);
});

test('pawns cannot capture straight ahead', async () => {
    const chess = await load();
    const board = play(chess, 'e2e4 e4e5 e5e6');
    assert.deepStrictEqual(chess.getLegalMoves(board, 'e6').sort(), ['d7', 'f7']);
});

test('en passant removes the captured pawn', async () => {
    const chess = await load();
    const board = play(chess, 'e2e4 a7a6 e4e5 d7d5');
    assert.ok(chess.getLegalMoves(board, 'e5').includes('d6'));
    const { captured } = chess.applyMove(board, 'e5', 'd6');
    assert.strictEqual(captured.type, 'pawn');
});

test('castling moves the rook too', async () => {
    const chess = await load();
    const board = play(chess, 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6');
    assert.ok(chess.getLegalMoves(board, 'e1').includes('g1'));
    const next = chess.applyMove(board, 'e1', 'g1').board;
    const [r, c] = chess.toCoords('f1');
    assert.strictEqual(next[r][c].type, 'rook');
});

test('checkmate is detected', async () => {
    const chess = await load();
    const board = play(chess, 'f2f3 e7e5 g2g4 d8h4');
    assert.strictEqual(chess.getStatus(board, 'white'), 'checkmate');
});