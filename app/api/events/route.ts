import { NextRequest } from 'next/server';
import { verifyAuth, createErrorResponse, createSuccessResponse } from '@/lib/auth';
import { eventDb } from '@/lib/db';
import { Event } from '@/lib/types';

// GET /api/events - Get all events
export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const auth = verifyAuth(request);
    if (!auth.valid) {
      return createErrorResponse(auth.error || 'Unauthorized', 401);
    }

    const events = await eventDb.findAll();
    return createSuccessResponse(events, 'Events retrieved successfully');
  } catch (error) {
    console.error('Get events error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}

// POST /api/events - Create a new event
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const auth = verifyAuth(request);
    if (!auth.valid) {
      return createErrorResponse(auth.error || 'Unauthorized', 401);
    }

    const body = await request.json();
    const { title, description, pdfUrl } = body;

    // Validate input
    if (!title || !description) {
      return createErrorResponse('Title and description are required', 400);
    }

    // Create event
    const newEvent = await eventDb.create({
      title,
      description,
      pdfUrl: pdfUrl || undefined,
      createdBy: auth.payload?.userId,
    });

    return createSuccessResponse(newEvent, 'Event created successfully', 201);
  } catch (error) {
    console.error('Create event error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}

