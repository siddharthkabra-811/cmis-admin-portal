import { NextRequest } from 'next/server';
import { verifyAuth, createErrorResponse, createSuccessResponse } from '@/lib/auth';
import { judgeDb, eventDb } from '@/lib/db';
import { Judge } from '@/lib/types';

// GET /api/judges - Get judges (optionally filtered by event description)
export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const auth = verifyAuth(request);
    if (!auth.valid) {
      return createErrorResponse(auth.error || 'Unauthorized', 401);
    }

    const { searchParams } = new URL(request.url);
    const eventDescription = searchParams.get('event_description');
    const eventId = searchParams.get('event_id');

    let judges: Judge[] = [];

    if (eventId) {
      // Get judges for a specific event
      judges = await judgeDb.findByEventId(eventId);
      
      // If event description filter is provided, filter by it
      if (eventDescription) {
        const event = await eventDb.findById(eventId);
        if (event && event.description.toLowerCase().includes(eventDescription.toLowerCase())) {
          // Add event description to each judge
          judges = judges.map(judge => ({
            ...judge,
            eventDescription: event.description,
          }));
        } else {
          // Event description doesn't match, return empty
          judges = [];
        }
      } else {
        // Add event description to each judge
        const event = await eventDb.findById(eventId);
        if (event) {
          judges = judges.map(judge => ({
            ...judge,
            eventDescription: event.description,
          }));
        }
      }
    } else if (eventDescription) {
      // Get all judges and filter by event description
      const allJudges = await judgeDb.findAll();
      const allEvents = await eventDb.findAll();
      
      // Filter events by description
      const matchingEvents = allEvents.filter(event =>
        event.description.toLowerCase().includes(eventDescription.toLowerCase())
      );
      
      // Get judges for matching events
      judges = allJudges
        .filter(judge => matchingEvents.some(event => event.id === judge.eventId))
        .map(judge => {
          const event = matchingEvents.find(e => e.id === judge.eventId);
          return {
            ...judge,
            eventDescription: event?.description,
          };
        });
    } else {
      // Get all judges with event descriptions
      const allJudges = await judgeDb.findAll();
      const allEvents = await eventDb.findAll();
      
      judges = allJudges.map(judge => {
        const event = allEvents.find(e => e.id === judge.eventId);
        return {
          ...judge,
          eventDescription: event?.description,
        };
      });
    }

    return createSuccessResponse(judges, 'Judges retrieved successfully');
  } catch (error) {
    console.error('Get judges error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}

// POST /api/judges - Create a new judge
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const auth = verifyAuth(request);
    if (!auth.valid) {
      return createErrorResponse(auth.error || 'Unauthorized', 401);
    }

    const body = await request.json();
    const { name, email, eventId } = body;

    // Validate input
    if (!name || !email || !eventId) {
      return createErrorResponse('Name, email, and eventId are required', 400);
    }

    // Verify event exists
    const event = await eventDb.findById(eventId);
    if (!event) {
      return createErrorResponse('Event not found', 404);
    }

    // Create judge
    const newJudge = await judgeDb.create({
      name,
      email,
      eventId,
      eventDescription: event.description,
    });

    return createSuccessResponse(newJudge, 'Judge created successfully', 201);
  } catch (error) {
    console.error('Create judge error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}

