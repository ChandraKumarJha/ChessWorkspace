export function createClock(minutes, onTimeout) {
    const left = { white: minutes * 60000, black: minutes * 60000 };
    let running = null;
    let last = 0;
    let timer = null;

    function show() {
        for (const side of ['white', 'black']) {
            const total = Math.ceil(left[side] / 1000);
            const seconds = String(total % 60).padStart(2, '0');
            const element = document.getElementById(`${side}-clock`);
            element.textContent = `${Math.floor(total / 60)}:${seconds}`;
            element.parentElement.classList.toggle('active', side === running);
        }
    }

    // take the time that has passed off the running side
    function settle() {
        if (!running) return;
        const now = performance.now();
        left[running] = Math.max(0, left[running] - (now - last));
        last = now;
    }

    function stop() {
        settle();
        clearInterval(timer);
        running = null;
        show();
    }

    function tick() {
        settle();
        if (left[running] > 0) return show();
        const loser = running;
        stop();
        onTimeout(loser);
    }

    function start(color) {
        stop();
        running = color;
        last = performance.now();
        timer = setInterval(tick, 100);
        show();
    }

    function getTimes() {
        settle();
        return { ...left };
    }

    function setTimes(times) {
        Object.assign(left, times);
        show();
    }

    function setTime(minutes) {
        stop();
        setTimes({ white: minutes * 60000, black: minutes * 60000 });
    }

    show();
    return { start, stop, setTime, getTimes, setTimes };
}