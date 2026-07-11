import { z } from 'zod';

export const cinemaHallSeatBooking = z.object({
    id : z.string().nonempty(),
    name : z.string().nonempty(),
});