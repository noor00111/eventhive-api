
export type BookingStatus = "confirmed" | "cancelled";

export interface ICreateBooking{
    event_id: number;
    tickets_booked: number;
}