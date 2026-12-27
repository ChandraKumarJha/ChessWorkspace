import { 
    CreateBoard, 
    HandleEvents, 
    PieceArray,
    global_board,
    global_piece_selected,
    global_piece_selected_object
} from "/chessLogic/main.js";

const root = document.getElementById('root');
CreateBoard(root);
HandleEvents(root);

console.log(PieceArray);
console.log(global_piece_selected);

// // for accesing global_piece_selected in Browser use ->
// const global_piece_selected = await import('./chessLogic/main.js');