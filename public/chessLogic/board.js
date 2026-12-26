import { Bishop } from "./pieces/bishop.js";
import { King } from "./pieces/king.js";
import { Knight } from "./pieces/knight.js";
import { Pawn } from "./pieces/pawn.js";
import { Queen } from "./pieces/queen.js";
import { Rook } from "./pieces/rook.js";

export class Board {
    constructor(domElement) {
        this.DomElement = domElement;
    }
    CreateSquares(element) {
        this.BoardInfo = [];
        for (let r = 8; r >= 1; r--) {
            const row = [];
            for (let col = "a".charCodeAt(0), c = 1; col <= "h".charCodeAt(0); col++, c++) {
                const colString = String.fromCharCode(col);
                const square = document.createElement('div');
                square.classList.add("square");
                if ((r % 2 == 0 || c % 2) && (r % 2 || c % 2 == 0)) {
                    square.style.backgroundColor = "#B58863";
                } else {
                    square.style.backgroundColor = "#F0D9B5";
                }
                square.id = `${colString}${r}`;
                element.append(square);
                row.push(square);
            }
            this.BoardInfo.push(row);
        }
    }
    DrawPieces() {
        this.BoardInfo.forEach(element => {
            element.forEach(square => {
                // setting up the white pieces
                if (Number(square.id[1]) === 2) {
                    const pawn = new Pawn("White");
                    pawn.AddImageToSquare(square);
                }
                if (square.id === "a1" || square.id === "h1") {
                    const rook = new Rook("White");
                    rook.AddImageToSquare(square);
                }
                if (square.id === "b1" || square.id === "g1") {
                    const knight = new Knight("White");
                    knight.AddImageToSquare(square);
                }
                if (square.id === "c1" || square.id === "f1") {
                    const bishop = new Bishop("White");
                    bishop.AddImageToSquare(square);
                }
                if (square.id === "d1") {
                    const queen = new Queen("White");
                    queen.AddImageToSquare(square);
                }
                if (square.id === "e1") {
                    const king = new King("White");
                    king.AddImageToSquare(square);
                }

                // setting up the black pieces
                if (Number(square.id[1]) === 7) {
                    const pawn = new Pawn("Black");
                    pawn.AddImageToSquare(square);
                }
                if (square.id === "a8" || square.id === "h8") {
                    const rook = new Rook("Black");
                    rook.AddImageToSquare(square);
                }
                if (square.id === "b8" || square.id === "g8") {
                    const knight  = new Knight("Black");
                    knight.AddImageToSquare(square);
                }
                if (square.id === "c8" || square.id === "f8") {
                    const bishop  = new Bishop("Black");
                    bishop.AddImageToSquare(square);
                }
                if (square.id === "d8") {
                    const queen = new Queen("Black");
                    queen.AddImageToSquare(square);
                }
                if (square.id === "e8") {
                    const king = new King("Black");
                    king.AddImageToSquare(square);
                }
            });
        });
    }
    UpdateBoardInfo() {
        const element = document.querySelector(".board");
        this.BoardInfo = [...element.children];
        // for (let r = 0; r < 8; r++) {
        //     let row = [];
        //     for (let c = 0; c < 8; c++) {
        //         const data = element.children[r].children;
        //         row.push(data);
        //     }
        //    this.BoardInfo.push(row);
        // }
        // console.log(element.children, this.BoardInfo);
        console.log(this.BoardInfo);
        
    }
};