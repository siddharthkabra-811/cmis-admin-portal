import {
  createErrorResponse,
  createSuccessResponse,
  verifyAuth,
} from "@/lib/auth";
import { eventDb } from "@/lib/db";
import { uploadEventFile } from "@/lib/s3";
import { NextRequest } from "next/server";

// GET /api/events - Get all events
export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const auth = verifyAuth(request);
    if (!auth.valid) {
      return createErrorResponse(auth.error || "Unauthorized", 401);
    }

    const events = await eventDb.findAll();
    return createSuccessResponse(events, "Events retrieved successfully");
  } catch (error) {
    console.error("Get events error:", error);
    return createErrorResponse("Internal server error", 500);
  }
}

// POST /api/events - Create a new event
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const auth = verifyAuth(request);
    if (!auth.valid) {
      return createErrorResponse(auth.error || "Unauthorized", 401);
    }

    const contentType = request.headers.get("content-type") || "";
    let title: string | null = null;
    let description: string | null = null;
    let pdfUrl: string | undefined;
    let fileKey: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      title = (formData.get("title") as string) || null;
      description = (formData.get("description") as string) || null;
      const file = formData.get("pdfFile") as File | null;

      if (file) {
        const uploadResult = await uploadEventFile({
          file,
          originalName: file.name,
          eventTitle: title || "event",
          contentType: file.type || "application/pdf",
        });
        fileKey = uploadResult.key;
        pdfUrl = uploadResult.url;
      }
    } else {
      const body = await request.json();
      title = body.title;
      description = body.description;
      pdfUrl = body.pdfUrl;
    }

    // Validate input
    if (!title || !description) {
      return createErrorResponse("Title and description are required", 400);
    }

    // Create event
    const newEvent = await eventDb.create({
      title,
      description,
      pdfUrl: pdfUrl || undefined,
      fileKey: fileKey || undefined,
      createdBy: auth.payload?.userId,
    });

    return createSuccessResponse(newEvent, "Event created successfully", 201);
  } catch (error) {
    console.error("Create event error:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
