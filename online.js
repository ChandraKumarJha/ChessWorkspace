const { Server } = require('socket.io');

// minutes per player, matching the options in play.html
const CONTROLS = { 3: 'blitz', 5: 'blitz', 10: 'rapid', 20: 'rapid', 60: 'classical' };
const SQUARE = /^[a-h][1-8]$/;
const PROMOTIONS = ['queen', 'rook', 'bishop', 'knight'];

// Without options, players are guests and games are unrated
async function attachOnlinePlay(httpServer, {
    authenticate = async socket => socket.id,
    recordMatch = async () => {},
} = {}) {
    const { createBoard, applyMove, toCoords } = await import('./public/chessLogic/state.js');
    const { getLegalMoves, getStatus } = await import('./public/chessLogic/moves.js');
    const { createDrawTracker } = await import('./public/chessLogic/draws.js');

    const io = new Server(httpServer);
    const waiting = new Map(); // minutes -> user id
    const games = new Map();   // user id -> game

    const leaveQueue = id => {
        for (const [key, user] of waiting) if (user === id) waiting.delete(key);
    };
    const send = (game, event, data) => io.to(game.white).to(game.black).emit(event, data);
    const snapshot = game => ({ board: game.board, turn: game.turn, times: game.times });

    async function finish(game, whiteScore, reason) {
        if (games.get(game.white) !== game) return; // already over
        clearTimeout(game.timer);
        games.delete(game.white);
        games.delete(game.black);
        send(game, 'gameOver', { whiteScore, reason });
        try {
            await recordMatch(game.white, game.black, whiteScore, CONTROLS[game.minutes]);
        } catch (err) {
            console.error('Could not save rating', err);
        }
    }

    // The server's clock is the only one that counts
    function startTimer(game) {
        clearTimeout(game.timer);
        game.turnStarted = Date.now();
        game.timer = setTimeout(
            () => finish(game, game.turn === 'white' ? 0 : 1, 'Time out'),
            game.times[game.turn]);
    }

    io.use(async (socket, next) => {
        const id = await authenticate(socket).catch(() => null);
        if (!id) return next(new Error('Log in first'));
        socket.data.userId = String(id);
        socket.join(socket.data.userId);
        next();
    });

    io.on('connection', socket => {
        const userId = socket.data.userId;

        socket.on('seek', minutes => {
            if (!Object.hasOwn(CONTROLS, minutes) || games.has(userId)) return;
            leaveQueue(userId);
            const key = Number(minutes);
            const other = waiting.get(key);
            if (!other) return waiting.set(key, userId);
            leaveQueue(other);

            const [white, black] = Math.random() < 0.5 ? [userId, other] : [other, userId];
            const board = createBoard();
            const game = {
                white, black, board, minutes: key, turn: 'white',
                times: { white: key * 60000, black: key * 60000 },
                recordPosition: createDrawTracker(board, 'white'),
            };
            games.set(white, game);
            games.set(black, game);
            startTimer(game);
            io.to(white).emit('start', { color: 'white', ...snapshot(game) });
            io.to(black).emit('start', { color: 'black', ...snapshot(game) });
        });

        socket.on('move', data => {
            const game = games.get(userId);
            if (!game || game[game.turn] !== userId) return;

            // never trust what the browser sends
            const { from, to, promotion = 'queen' } = data ?? {};
            if (typeof from !== 'string' || typeof to !== 'string'
                || !SQUARE.test(from) || !SQUARE.test(to) || !PROMOTIONS.includes(promotion)) return;

            const mover = game.turn;
            const left = game.times[mover] - (Date.now() - game.turnStarted);
            if (left <= 0) return finish(game, mover === 'white' ? 0 : 1, 'Time out');

            const [r, c] = toCoords(from);
            const piece = game.board[r][c];
            if (piece?.color !== mover || !getLegalMoves(game.board, from).includes(to)) return;

            const { board, captured } = applyMove(game.board, from, to, promotion);
            game.board = board;
            game.times[mover] = left;
            game.turn = mover === 'white' ? 'black' : 'white';
            send(game, 'update', { from, to, promotion, ...snapshot(game) });

            const status = getStatus(board, game.turn);
            const draw = game.recordPosition(board, game.turn, piece.type, captured);
            if (status === 'checkmate') return finish(game, mover === 'white' ? 1 : 0, 'Checkmate');
            if (status === 'stalemate') return finish(game, 0.5, 'Stalemate');
            if (draw) return finish(game, 0.5, draw);
            startTimer(game);
        });

        socket.on('resign', () => {
            const game = games.get(userId);
            if (game) finish(game, game.white === userId ? 0 : 1, 'Resignation');
        });

        socket.on('disconnect', () => leaveQueue(userId));
    });
}

module.exports = { attachOnlinePlay };