import type {Request, Response} from 'express';
import { signUpPayloadModel, signInPayloadModel } from './model.js';
import { db } from '../../db/index.js';
import { userTable } from '../../db/schema.js';
import { eq } from 'drizzle-orm';
import { createHmac, randomBytes } from 'crypto';
import { createUserToken, verifyUserToken } from './utils/token.js'; 

class AuthenticationController {
    public async handleSignup(req : Request, res : Response){
        const validatedResult = await signUpPayloadModel.safeParseAsync(req.body);

        if (validatedResult.error) return res.status(400).json({message : "body validation failed", error : validatedResult.error});

        const {firstName, lastName, email, password} = validatedResult.data;

        const userEmailResult = await db.select().from(userTable).where(eq(userTable.email, email));

        if (userEmailResult.length > 0) return res.status(400).json({ msg : `user with email ${email} already exists` , error : "duplicate Entry" });

        const salt = randomBytes(32).toString("hex");
        const hashedPassword = createHmac('sha256', salt).update(password).digest('hex');

        const result = await db.insert(userTable).values({
            firstName,
            lastName,
            email,
            password : hashedPassword,
            salt
        })

        if (!result) return res.status(500).json({ message :  "Internal server error" });

        return res.status(201).json({ message : "user created successfully", user : result });

    }

    public async handleSignin(req : Request, res : Response){
        const validatedResult = await signInPayloadModel.safeParseAsync(req.body);

        if (validatedResult.error) return res.status(400).json({ message : 'body validation failed' , error : validatedResult.error});

        const { email, password } = validatedResult.data;

        const [user] = await db.select().from(userTable).where(eq(userTable.email, email));

        if (!user) return res.status(400).json({ message : `Email ${email} does not exist in the DB `, error : "email not found "});

        const salt = user.salt!;
        const hashedPassword = createHmac('sha256', salt).update(password).digest('hex');

        if (hashedPassword !== user.password) return res.status(400).json({ message : "password or email is un credential", error : "password and email is wrong" });

        const token = await createUserToken({id : user.id});

        return res.status(200).json({ message : "user login successfully", user, token });
    }

    public async getMe(req : Request, res : Response){
        const token : string = String(req.params.token);
        if (!token) return res.status(400).json({ message : "unauthorized user" , error : "required token" });

        try {
            const decoded = await verifyUserToken(token);

            if (decoded.payload.id == undefined) return res.status(400).json({ message : "invalid token", error : "invalid token" })
                
            const user = await db.select().from(userTable).where(eq(userTable.id, decoded.payload.id));

            if (!user) return res.status(400).json({ message : "invalid token", error : "user not found" });

            return res.status(200).json({ message : "loginging user....", user});

        } catch (error) {
            console.log(error);
        }

        
            

        
    }
}   

export const authenticationController = new AuthenticationController();
