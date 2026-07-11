import express from 'express';
import type { Router } from 'express';
import { authenticationController } from './controller.js';
import { restrictToAuthenticatedUser } from '../middleware/auth.middleware.js';

export const authRouter:Router  = express.Router();

authRouter.post("/sign-up", authenticationController.handleSignup); 
authRouter.post("/sign-in", authenticationController.handleSignin);
authRouter.get("/getme/:token", restrictToAuthenticatedUser(), authenticationController.getMe);