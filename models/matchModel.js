const {mongoose, Schema, model} = require("mongoose"); 

const matchSchema = new Schema({
        a: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Player',
            required: true,
            index: true,
        },
        b: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Player',
            required: true,
            index: true,
        },
        // 1 = Player A wins, 0.5 = Draw, 0 = Player B wins
        scoreA: {
            type: Number,
            required: true,
            enum: [0, 0.5, 1],
        },
        // Tracks whether this match has been calculated into a rating period
        processed: {
            type: Boolean,
            default: false,
            index: true,
        },
    },
    { 
        timestamps: true 
    }
);

const MatchModel = model("Model", matchSchema);

module.exports = MatchModel;