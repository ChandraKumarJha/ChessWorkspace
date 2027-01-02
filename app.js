const express = require('express');
const app = express();
const path = require('path');
const dotenv = require('dotenv');
dotenv.config();
const port = process.env.PORT || 3000;;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(__dirname, 'public', 'main.html')
});

app.listen(port, () => {
    console.log(`App listening on port ${port}`);
});