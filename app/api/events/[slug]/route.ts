import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Event, IEvent } from "@/database";

/**
 * Dynamic route context type for Next.js App Router.
 * Contains the parsed route parameters.
 */
interface RouteContext {
    params: Promise<{ slug: string }>;
}

/**
 * API Response type for consistent error handling.
 */
interface ApiErrorResponse {
    success: false;
    error: string;
    code: string;
}

interface ApiSuccessResponse {
    success: true;
    data: IEvent;
}

type ApiResponse = ApiSuccessResponse | ApiErrorResponse;

/**
 * Validates that a slug is a non-empty string with valid URL characters.
 * Slugs should only contain lowercase letters, numbers, and hyphens.
 */
function isValidSlug(slug: unknown): slug is string {
    if (typeof slug !== "string" || slug.trim() === "") {
        return false;
    }
    // Slug must be URL-safe: lowercase alphanumeric with hyphens
    const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    return slugPattern.test(slug);
}

/**
 * GET /api/events/[slug]
 *
 * Retrieves a single event by its unique slug.
 *
 * @param request - The incoming Next.js request object
 * @param context - Route context containing the dynamic slug parameter
 * @returns JSON response with event data or error details
 *
 * Status Codes:
 * - 200: Event found and returned successfully
 * - 400: Invalid or missing slug parameter
 * - 404: No event found with the provided slug
 * - 500: Internal server error (database issues, etc.)
 */
export async function GET(
    request: NextRequest,
    context: RouteContext
): Promise<NextResponse<ApiResponse>> {
    try {
        // Await params in Next.js 15+ (params is now a Promise)
        const { slug } = await context.params;

        // Validate slug parameter
        if (!isValidSlug(slug)) {
            return NextResponse.json<ApiErrorResponse>(
                {
                    success: false,
                    error: "Invalid slug format. Slug must be a non-empty string containing only lowercase letters, numbers, and hyphens.",
                    code: "INVALID_SLUG",
                },
                { status: 400 }
            );
        }

        // Establish database connection
        await dbConnect();

        // Query the event by slug (indexed field for fast lookups)
        const event = await Event.findOne({ slug }).lean<IEvent>();

        // Handle event not found
        if (!event) {
            return NextResponse.json<ApiErrorResponse>(
                {
                    success: false,
                    error: `No event found with slug: "${slug}"`,
                    code: "EVENT_NOT_FOUND",
                },
                { status: 404 }
            );
        }

        // Return successful response with event data
        return NextResponse.json<ApiSuccessResponse>(
            {
                success: true,
                data: event,
            },
            { status: 200 }
        );
    } catch (error) {
        // Log the error for debugging (in production, use a proper logging service)
        console.error("[GET /api/events/[slug]] Error:", error);

        // Determine error message safely
        const errorMessage =
            error instanceof Error ? error.message : "An unexpected error occurred";

        return NextResponse.json<ApiErrorResponse>(
            {
                success: false,
                error: errorMessage,
                code: "INTERNAL_SERVER_ERROR",
            },
            { status: 500 }
        );
    }
}
