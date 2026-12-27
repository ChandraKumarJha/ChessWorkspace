import { CreateBoard, HandleEvents, PieceArray } from "/chessLogic/main.js";

const root = document.getElementById('root');
CreateBoard(root);
HandleEvents(root);

console.log(PieceArray);
