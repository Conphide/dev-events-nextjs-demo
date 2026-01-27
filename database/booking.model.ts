import mongoose, { Schema, Document, Model, Types } from "mongoose";
import Event from "./event.model";

/**
 * Booking Document Interface
 * Defines the TypeScript type for a Booking document in MongoDB.
 */
export interface IBooking extends Document {
    eventId: Types.ObjectId;
    email: string;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Email validation regex
 * Matches standard email format: local@domain.tld
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Booking Schema Definition
 * Links bookings to events and stores attendee email.
 * Timestamps enabled for automatic createdAt/updatedAt.
 */
const BookingSchema = new Schema<IBooking>(
    {
        eventId: {
            type: Schema.Types.ObjectId,
            ref: "Event",
            required: [true, "Event ID is required"],
            index: true, // Index for faster queries by eventId
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            trim: true,
            lowercase: true, // Normalize email to lowercase
            validate: {
                validator: (email: string) => EMAIL_REGEX.test(email),
                message: "Please provide a valid email address",
            },
        },
    },
    {
        timestamps: true, // Automatic createdAt and updatedAt
    }
);

/**
 * Pre-save hook:
 * Validates that the referenced eventId exists in the Event collection.
 * Throws an error if the event is not found, preventing orphaned bookings.
 * 
 * Note: Mongoose 6+ supports async middleware without explicit next() calls.
 * Errors thrown in async middleware are automatically caught and passed to next().
 */
BookingSchema.pre("save", async function () {
    // Only validate eventId if it's new or modified
    if (this.isNew || this.isModified("eventId")) {
        const eventExists = await Event.findById(this.eventId);

        if (!eventExists) {
            throw new Error(
                `Event with ID '${this.eventId}' does not exist. Cannot create booking for non-existent event.`
            );
        }
    }
});

// Prevent model recompilation in development (Next.js hot-reload)
const Booking: Model<IBooking> =
    mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema);

export default Booking;
