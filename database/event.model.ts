import mongoose, { Schema, Document, Model } from "mongoose";

/**
 * Event Document Interface
 * Defines the TypeScript type for an Event document in MongoDB.
 */
export interface IEvent extends Document {
    title: string;
    slug: string;
    description: string;
    overview: string;
    image: string;
    venue: string;
    location: string;
    date: string;
    time: string;
    mode: "online" | "offline" | "hybrid";
    audience: string;
    agenda: string[];
    organizer: string;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Event Schema Definition
 * Timestamps are enabled for automatic createdAt/updatedAt management.
 */
const EventSchema = new Schema<IEvent>(
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
        },
        slug: {
            type: String,
            unique: true,
            index: true, // Unique index for fast slug-based lookups
        },
        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true,
        },
        overview: {
            type: String,
            required: [true, "Overview is required"],
            trim: true,
        },
        image: {
            type: String,
            required: [true, "Image URL is required"],
            trim: true,
        },
        venue: {
            type: String,
            required: [true, "Venue is required"],
            trim: true,
        },
        location: {
            type: String,
            required: [true, "Location is required"],
            trim: true,
        },
        date: {
            type: String,
            required: [true, "Date is required"],
        },
        time: {
            type: String,
            required: [true, "Time is required"],
        },
        mode: {
            type: String,
            enum: {
                values: ["online", "offline", "hybrid"],
                message: "Mode must be 'online', 'offline', or 'hybrid'",
            },
            required: [true, "Mode is required"],
        },
        audience: {
            type: String,
            required: [true, "Audience is required"],
            trim: true,
        },
        agenda: {
            type: [String],
            required: [true, "Agenda is required"],
            validate: {
                validator: (arr: string[]) => arr.length > 0,
                message: "Agenda must have at least one item",
            },
        },
        organizer: {
            type: String,
            required: [true, "Organizer is required"],
            trim: true,
        },
        tags: {
            type: [String],
            required: [true, "Tags are required"],
            validate: {
                validator: (arr: string[]) => arr.length > 0,
                message: "Tags must have at least one item",
            },
        },
    },
    {
        timestamps: true, // Automatic createdAt and updatedAt
    }
);

/**
 * Generates a URL-friendly slug from a title.
 * Converts to lowercase, replaces spaces with hyphens, removes special chars.
 */
function generateSlug(title: string): string {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "") // Remove special characters
        .replace(/\s+/g, "-") // Replace spaces with hyphens
        .replace(/-+/g, "-") // Collapse multiple hyphens
        .replace(/^-|-$/g, ""); // Remove leading/trailing hyphens
}

/**
 * Normalizes a date string to ISO format (YYYY-MM-DD).
 * Validates that the date is parseable.
 */
function normalizeDateToISO(dateString: string): string {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
        throw new Error(`Invalid date format: ${dateString}`);
    }
    // Return ISO date (YYYY-MM-DD)
    return date.toISOString().split("T")[0];
}

/**
 * Normalizes time to a consistent 24-hour format (HH:MM).
 * Accepts various input formats: "14:30", "2:30 PM", "14:30:00", etc.
 */
function normalizeTime(timeString: string): string {
    const trimmed = timeString.trim();

    // Try parsing as 24-hour format first (HH:MM or HH:MM:SS)
    const time24Match = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (time24Match) {
        const hours = parseInt(time24Match[1], 10);
        const minutes = parseInt(time24Match[2], 10);
        if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
            return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
        }
    }

    // Try parsing as 12-hour format (e.g., "2:30 PM", "10:00 AM")
    const time12Match = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)$/i);
    if (time12Match) {
        let hours = parseInt(time12Match[1], 10);
        const minutes = parseInt(time12Match[2], 10);
        const period = time12Match[3].toUpperCase();

        if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) {
            throw new Error(`Invalid time format: ${timeString}`);
        }

        // Convert to 24-hour format
        if (period === "AM" && hours === 12) {
            hours = 0;
        } else if (period === "PM" && hours !== 12) {
            hours += 12;
        }

        return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
    }

    throw new Error(`Invalid time format: ${timeString}. Expected HH:MM or H:MM AM/PM`);
}

/**
 * Pre-save hook:
 * 1. Generates slug from title (only if title changes or is new)
 * 2. Normalizes date to ISO format (YYYY-MM-DD)
 * 3. Normalizes time to 24-hour format (HH:MM)
 * 
 * Note: Mongoose 6+ supports async middleware without explicit next() calls.
 * Errors thrown in async middleware are automatically caught and passed to next().
 */
EventSchema.pre("save", async function () {
    // Generate slug only if title is new or modified
    if (this.isNew || this.isModified("title")) {
        const baseSlug = generateSlug(this.title);

        // Check for existing slugs and append suffix if needed
        let slug = baseSlug;
        let counter = 1;
        const EventModel = this.constructor as Model<IEvent>;

        while (await EventModel.findOne({ slug, _id: { $ne: this._id } })) {
            slug = `${baseSlug}-${counter}`;
            counter++;
        }

        this.slug = slug;
    }

    // Normalize date to ISO format if modified or new
    if (this.isNew || this.isModified("date")) {
        this.date = normalizeDateToISO(this.date);
    }

    // Normalize time to consistent format if modified or new
    if (this.isNew || this.isModified("time")) {
        this.time = normalizeTime(this.time);
    }
});

// Prevent model recompilation in development (Next.js hot-reload)
const Event: Model<IEvent> =
    mongoose.models.Event || mongoose.model<IEvent>("Event", EventSchema);

export default Event;
