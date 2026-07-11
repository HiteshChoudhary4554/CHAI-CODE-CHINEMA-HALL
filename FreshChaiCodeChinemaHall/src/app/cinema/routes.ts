import express from 'express';
import type { Router } from 'express';
import { cinemaController } from './controller';
import { restrictToAuthenticatedUser } from '../middleware/auth.middleware.js';

export const cinemaRouter : Router = express.Router();

cinemaRouter.get("/allSeats", 
    restrictToAuthenticatedUser(),
    cinemaController.getAllSeats);

cinemaRouter.post("/seatBooking/:id/:name", 
    restrictToAuthenticatedUser(),
    cinemaController.seatBooking);
