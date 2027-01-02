const {Schema, model} = require("mongoose"); 

const PlayerSchema = new Schema({
        name: { 
            type: String, 
            required: true, 
            unique: true, 
            trim: true, 
            maxlength: 30 
        },
        rating: { 
            type: Number, 
            default: 1500 
        },
        rd: { 
            type: Number, 
            default: 350 
        },
        vol: { 
            type: Number, 
            default: 0.06 
        },
        games: { 
            type: Number, 
            default: 0 
        },
    },
    {
        timestamps: true
    }
);

const PlayerModel = model("Player", PlayerSchema);

module.exports = PlayerModel;