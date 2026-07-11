import type { Request, Response } from 'express';
import { db } from '../../db/index.js';
import { seatTable } from '../../db/schema.js';
import { cinemaHallSeatBooking } from './model.js';
import { sql } from 'drizzle-orm';

class CinemaController {
    public async getAllSeats(req : Request, res : Response){
        const allSeats = await db.select().from(seatTable);

        if (allSeats.length < 0) {
            return res.status(500).json({ message : "Internal Server Error" });
        }

        return res.status(200).json( { meassage : "All seats are available", data : allSeats } );
    }

    public async seatBooking(req : Request, res : Response){
        const id = req.params.id;
        const name = req.params.name;

        const validatedData = await cinemaHallSeatBooking.safeParseAsync({ id, name });

        if (validatedData.error) return res.status(400).json({ message : "body validation failed", error : validatedData.error });

        await db.execute(sql`BEGIN`);

        const result = await db.execute(sql`
                 SELECT *
                    FROM seats
                    WHERE id = ${id}
                    AND is_booking = 0 FOR UPDATE
            `);

        if (result.rowCount === 0) {
            return res.status(400).json({ message : "Seat already booked" })
        };

        const updateResult = await db.execute(sql`
                UPDATE seats
                    SET is_booking = 1,
                    name = ${name}
                    WHERE id = ${id}
`);

        await db.execute(sql`COMMIT`);

        res.status(200).json({ message : "Seat Book Successfully", data : updateResult });
        console.log("Seat Book Successfully");
        
    }
}

export const cinemaController = new CinemaController();