import express, { type Express } from "express";
import { authRouter } from "./auth/routes.js";
import { authenticationMiddleware } from "./middleware/auth.middleware.js";
import { cinemaRouter } from './cinema/routes.js';
import cors from 'cors';

export function createServerApplication() : Express {
    const app = express();
    // middleware
    app.use(cors());
    app.use(express.json());
    app.use(authenticationMiddleware())

    // routes
    app.use('/user', authRouter);
    app.use("/cinema", cinemaRouter);

    // const _dirname = __dirname;

    app.get("/", (req, res) => {
        // res.sendFile(_dirname + "/index.html");
        res.status(200).json({ message: "Welcome to the API" });
    });

    app.get("/apiHealth", (req, res) => {
        res.status(200).json({ message: "API is healthy" });
    });

    return app;
}
