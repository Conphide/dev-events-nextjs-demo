/**
 * Database Models Export
 * Centralized export for all Mongoose models.
 * Import from "@/database" for clean, consistent imports.
 */

export { default as Event } from "./event.model";
export { default as Booking } from "./booking.model";

// Re-export interfaces for type safety across the application
export type { IEvent } from "./event.model";
export type { IBooking } from "./booking.model";
