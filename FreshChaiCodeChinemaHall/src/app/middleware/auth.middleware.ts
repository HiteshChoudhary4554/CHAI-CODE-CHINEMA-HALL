import type { Request, Response, NextFunction } from 'express';
import { verifyUserToken } from '../auth/utils/token';

export function authenticationMiddleware() {
    return function (req: Request, res: Response, next:NextFunction) {
        try {
            
            const header = req?.headers['authorization'];
            
            if (!header){
                return next();
            }
            
            if (!header?.startsWith("Bearer")) {
                return res.status(400).json({ error : "authorization header must start with Bearer"})
            }
    
            const token = header.split(' ')[1]
    
            if (!token) return res.status(400).json({ error : "autherization header must start with bearer and token" })
    
            const user = verifyUserToken(token)
            // @ts-ignore
            req.user = user 
            next();
        } catch (error) {
            console.log(error);
        }
    }
}


export function restrictToAuthenticatedUser() {
    return function (req : Request, res : Response, next: NextFunction) {
        // @ts-ignore
        if (!req.user) return res.status(401).json({ error : "Authentication Required" });
        return next()
    }
}
