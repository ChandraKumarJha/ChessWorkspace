const SCALE = 173.7178;
const TAU = 0.5;

function newVolatility(phi, v, delta, sigma) {
    const a = Math.log(sigma * sigma);
    const f = x => {
        const ex = Math.exp(x);
        return (ex * (delta ** 2 - phi ** 2 - v - ex)) /
            (2 * (phi ** 2 + v + ex) ** 2) - (x - a) / TAU ** 2;
    };
    let A = a, B;
    if (delta ** 2 > phi ** 2 + v) {
        B = Math.log(delta ** 2 - phi ** 2 - v);
    } else {
        let k = 1;
        while (f(a - k * TAU) < 0) k++;
        B = a - k * TAU;
    }
    let fA = f(A), fB = f(B);
    while (Math.abs(B - A) > 1e-6) {
        const C = A + ((A - B) * fA) / (fB - fA);
        const fC = f(C);
        if (fC * fB <= 0) { A = B; fA = fB; } else fA /= 2;
        B = C; fB = fC;
    }
    return Math.exp(A / 2);
}

// score: 1 = player won, 0.5 = draw, 0 = lost
function update(player, opponent, score) {
    const mu = (player.rating - 1500) / SCALE;
    const phi = player.rd / SCALE;
    const muOpp = (opponent.rating - 1500) / SCALE;
    const phiOpp = opponent.rd / SCALE;

    const g = 1 / Math.sqrt(1 + (3 * phiOpp ** 2) / Math.PI ** 2);
    const E = 1 / (1 + Math.exp(-g * (mu - muOpp)));
    const v = 1 / (g ** 2 * E * (1 - E));
    const delta = v * g * (score - E);

    const vol = newVolatility(phi, v, delta, player.vol);
    const phiStar = Math.sqrt(phi ** 2 + vol ** 2);
    const newPhi = 1 / Math.sqrt(1 / phiStar ** 2 + 1 / v);
    const newMu = mu + newPhi ** 2 * g * (score - E);

    return { rating: newMu * SCALE + 1500, rd: Math.min(newPhi * SCALE, 350), vol };
}

module.exports = { update };