import { 
    CreateBoard, 
    HandleEvents, 
    PieceArray,
    global_board,
    global_piece_selected,
    global_piece_selected_object,
    White,
    Black
} from "/chessLogic/main.js";

const root = document.getElementById('root');
export const whitePointsEl = document.getElementById("whitePoints");
export const blackPointsEl = document.getElementById("blackPoints");
CreateBoard(root);
HandleEvents();

console.log(PieceArray);

// // for accesing global_piece_selected in Browser use ->
// const global_piece_selected = await import('./chessLogic/main.js');
let WhitePoints = White.points;
let BlackPoints = Black.points;
whitePointsEl.innerText = WhitePoints;
blackPointsEl.innerText = BlackPoints;
console.log(WhitePoints+"\n"+ BlackPoints);