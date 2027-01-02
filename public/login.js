const $ = id => document.getElementById(id);

// show the form when logged out, and the log out button when logged in
function setSignedIn(signedIn) {
    $('form').hidden = signedIn;
    $('logout').hidden = !signedIn;
}

function show(user) {
    const ratings = Object.entries(user.ratings)
        .map(([name, r]) => `${name} ${Math.round(r.rating)}`).join(' · ');
    $('message').textContent = `Welcome, ${user.username}! ${ratings}`;
    $('form').reset();
    setSignedIn(true);
}

$('form').addEventListener('submit', async e => {
    e.preventDefault();
    const res = await fetch(`/api/${e.submitter?.value ?? 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: $('username').value, password: $('password').value }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) show(data);
    else $('message').textContent = data.error || 'Too many attempts. Try again later.';
});

$('logout').addEventListener('click', async () => {
    await fetch('/api/logout', { method: 'POST' });
    $('message').textContent = 'Logged out';
    setSignedIn(false);
});

setSignedIn(false);
fetch('/api/me').then(res => res.ok && res.json().then(show));