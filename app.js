const express = require("express");
const app = express();
const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const connectDB = require("./config/db.js");
const { setupAccounts } = require('./accounts.js');
const { update } = require("./glicko2.js");
const Player = require("./models/playerModel.js");
const Match = require("./models/matchModel.js");
const { attachOnlinePlay } = require("./online.js");

dotenv.config();

const PORT = process.env.PORT;

app.use(express.json());

async function start() {
    await connectDB();
    const accounts = await setupAccounts(app);
    app.use(express.static(path.join(__dirname, "public")));

    const server = app.listen(PORT, () => console.log(`App listening on port ${PORT}`));
    await attachOnlinePlay(server, accounts);
}

start().catch((err) => {
    console.error(err);
    process.exit(1);
});