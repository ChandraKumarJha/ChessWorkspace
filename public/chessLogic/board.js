import { Bishop } from "./pieces/bishop.js";
import { King } from "./pieces/king.js";
import { Knight } from "./pieces/knight.js";
import { Pawn } from "./pieces/pawn.js";
import { Queen } from "./pieces/queen.js";
import { Rook } from "./pieces/rook.js";

// Some of the objects to export
let pawns = [];
let rooks = [];
let bishops = [];
let queens = [];
let kings = [];
let knights = [];

export class Board {
    constructor(domElement) {
        this.DomElement = domElement;
    }
    CreateSquares(element) {
        this.BoardInfo = [];
        this.DOMInfo = [];
        for (let r = 8; r >= 1; r--) {
            const DataRow = [];
            const DOMRow = [];
            for (let col = "a".charCodeAt(0), c = 1; col <= "h".charCodeAt(0); col++, c++) {
                const tile = new Object();
                const colString = String.fromCharCode(col);
                const square = document.createElement('div');
                square.classList.add("square");
                square.draggable = true;
                if ((r % 2 == 0 || c % 2) && (r % 2 || c % 2 == 0)) {
                    square.style.backgroundColor = "#B58863";
                    tile.Color = "Black";
                } else {
                    square.style.backgroundColor = "#F0D9B5";
                    tile.Color = "White";
                }
                square.id = `${colString}${r}`;
                tile.Id = `${colString}${r}`;
                tile.Piece = null;
                tile.isAttackedByWhite = false;
                tile.isAttackedByBlack = false;
                element.append(square);
                DataRow.push(tile);
                DOMRow.push(square);
            }
            this.BoardInfo.push(DataRow);
            this.DOMInfo.push(DOMRow);
        }
    }
    DrawPieces() {

        const UpdatePiece = (chessPiece, num, SquareIndex) => {
            const piece = new Object();
            piece.Name = chessPiece.Type;
            piece.Color = chessPiece.Color;
            piece.value = chessPiece.value;
            piece.ImageURL = chessPiece.ImageURL;
            piece.position = chessPiece.position;
            this.BoardInfo[num][SquareIndex].Piece = piece;
        }
        
        this.DOMInfo.forEach((element, ElIndex) => {
            element.forEach((square, SquareIndex) => {
                // setting up the white pieces
                if (Number(square.id[1]) === 2) {
                    const pawn = new Pawn("White", square.id);
                    pawn.AddImageToSquare(square);
                    pawns.push(pawn);
                    UpdatePiece(pawn, ElIndex, SquareIndex);
                }
                if (square.id === "a1" || square.id === "h1") {
                    const rook = new Rook("White", square.id);
                    rook.AddImageToSquare(square);
                    rooks.push(rook);
                    UpdatePiece(rook, ElIndex, SquareIndex);
                }
                if (square.id === "b1" || square.id === "g1") {
                    const knight = new Knight("White", square.id);
                    knight.AddImageToSquare(square);
                    knights.push(knight);
                    UpdatePiece(knight, ElIndex, SquareIndex);
                }
                if (square.id === "c1" || square.id === "f1") {
                    const bishop = new Bishop("White", square.id);
                    bishop.AddImageToSquare(square);
                    bishops.push(bishop);
                    UpdatePiece(bishop, ElIndex, SquareIndex);
                }
                if (square.id === "d1") {
                    const queen = new Queen("White", square.id);
                    queen.AddImageToSquare(square);
                    queens.push(queen);
                    UpdatePiece(queen, ElIndex, SquareIndex);
                }
                if (square.id === "e1") {
                    const king = new King("White", square.id);
                    king.AddImageToSquare(square);
                    kings.push(king);
                    UpdatePiece(king, ElIndex, SquareIndex);
                }

                // setting up the black pieces
                if (Number(square.id[1]) === 7) {
                    const pawn = new Pawn("Black", square.id);
                    pawn.AddImageToSquare(square);
                    pawns.push(pawn);
                    UpdatePiece(pawn, ElIndex, SquareIndex);
                }
                if (square.id === "a8" || square.id === "h8") {
                    const rook = new Rook("Black", square.id);
                    rook.AddImageToSquare(square);
                    rooks.push(rook);
                    UpdatePiece(rook, ElIndex, SquareIndex);
                }
                if (square.id === "b8" || square.id === "g8") {
                    const knight  = new Knight("Black", square.id);
                    knight.AddImageToSquare(square);
                    knights.push(knight);
                    UpdatePiece(knight, ElIndex, SquareIndex);
                }
                if (square.id === "c8" || square.id === "f8") {
                    const bishop  = new Bishop("Black", square.id);
                    bishop.AddImageToSquare(square);
                    bishops.push(bishop);
                    UpdatePiece(bishop, ElIndex, SquareIndex);
                }
                if (square.id === "d8") {
                    const queen = new Queen("Black", square.id);
                    queen.AddImageToSquare(square);
                    queens.push(queen);
                    UpdatePiece(queen, ElIndex, SquareIndex);
                }
                if (square.id === "e8") {
                    const king = new King("Black", square.id);
                    king.AddImageToSquare(square);
                    kings.push(king);
                    UpdatePiece(king, ElIndex, SquareIndex);
                }
            });
        });
    }
};

export {
    pawns,
    rooks,
    knights,
    queens,
    kings,
    bishops
};