import { CreateBoard, HandleEvents } from "/chessLogic/main.js";

const root = document.getElementById('root');
CreateBoard(root);
HandleEvents(root);