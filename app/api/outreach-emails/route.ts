import { NextRequest } from 'next/server';
import { verifyAuth, createErrorResponse, createSuccessResponse } from '@/lib/auth';
import { query } from '@/lib/db-connection';

// GET /api/outreach-emails?event_id=123 - Get all outreach emails for an event
export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const auth = verifyAuth(request);
    if (!auth.valid) {
      return createErrorResponse(auth.error || 'Unauthorized', 401);
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('event_id');
    const esId = searchParams.get('es_id');

    if (!eventId && !esId) {
      return createErrorResponse('event_id or es_id query parameter is required', 400);
    }

    let result;
    let message = '';

    if (eventId && esId) {
      // Get outreach email details with stakeholder info filtered by both event_id and es_id
      result = await query(
        `SELECT 
          oe.outreach_id,
          oe.event_id,
          oe.es_id,
          oe.subject,
          oe.body,
          oe.status,
          oe.scheduled_send_at,
          oe.sent_at,
          oe.created_by,
          oe.updated_by,
          oe.created_at,
          oe.updated_at,
          es.full_name,
          es.email,
          es.phone
        FROM outreach_emails oe
        INNER JOIN external_stakeholders es ON oe.es_id = es.es_id
        WHERE oe.event_id = $1 AND oe.es_id = $2
        ORDER BY oe.created_at DESC`,
        [eventId, esId]
      );
      message = `Found ${result.rows.length} outreach email(s) for this event and stakeholder`;
    } else if (eventId) {
      // Get all outreach emails for a specific event
      result = await query(
        `SELECT 
          outreach_id,
          event_id,
          es_id,
          subject,
          body,
          status,
          scheduled_send_at,
          sent_at,
          created_by,
          updated_by,
          created_at,
          updated_at
        FROM outreach_emails
        WHERE event_id = $1
        ORDER BY created_at DESC`,
        [eventId]
      );
      message = `Found ${result.rows.length} outreach email(s) for this event`;
    } else if (esId) {
      // Get outreach email details with stakeholder info (all events for this stakeholder)
      result = await query(
        `SELECT 
          oe.outreach_id,
          oe.event_id,
          oe.es_id,
          oe.subject,
          oe.body,
          oe.status,
          oe.scheduled_send_at,
          oe.sent_at,
          oe.created_by,
          oe.updated_by,
          oe.created_at,
          oe.updated_at,
          es.full_name,
          es.email,
          es.phone
        FROM outreach_emails oe
        INNER JOIN external_stakeholders es ON oe.es_id = es.es_id
        WHERE oe.es_id = $1
        ORDER BY oe.created_at DESC`,
        [esId]
      );
      message = `Found ${result.rows.length} outreach email(s) for this stakeholder`;
    }

    const emails = result.rows.map((row) => ({
      outreachId: row.outreach_id.toString(),
      eventId: row.event_id.toString(),
      esId: row.es_id.toString(),
      subject: row.subject || undefined,
      body: row.body || undefined,
      status: row.status || 'draft',
      scheduledSendAt: row.scheduled_send_at || undefined,
      sentAt: row.sent_at || undefined,
      createdBy: row.created_by?.toString() || undefined,
      updatedBy: row.updated_by?.toString() || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      // Include stakeholder details if es_id query was used (either alone or with event_id)
      ...(esId && row.full_name && {
        fullName: row.full_name,
        email: row.email,
        phone: row.phone || undefined,
      }),
    }));

    return createSuccessResponse(emails, message);
  } catch (error) {
    console.error('Get outreach emails error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}

// POST /api/outreach-emails - Create a new outreach email
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const auth = verifyAuth(request);
    if (!auth.valid) {
      return createErrorResponse(auth.error || 'Unauthorized', 401);
    }

    const body = await request.json();
    const {
      eventId,
      esId,
      subject,
      body: emailBody,
      status,
      scheduledSendAt,
    } = body;

    // Validate input
    if (!eventId || !esId) {
      return createErrorResponse('eventId and esId are required', 400);
    }

    // Create outreach email
    const result = await query(
      `INSERT INTO outreach_emails (event_id, es_id, subject, body, status, scheduled_send_at, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING outreach_id, event_id, es_id, subject, body, status, scheduled_send_at, sent_at, created_by, updated_by, created_at, updated_at`,
      [
        eventId,
        esId,
        subject || null,
        emailBody || null,
        status || 'draft',
        scheduledSendAt || null,
        auth.payload?.userId || null,
      ]
    );

    const row = result.rows[0];
    const newEmail = {
      outreachId: row.outreach_id.toString(),
      eventId: row.event_id.toString(),
      esId: row.es_id.toString(),
      subject: row.subject || undefined,
      body: row.body || undefined,
      status: row.status || 'draft',
      scheduledSendAt: row.scheduled_send_at || undefined,
      sentAt: row.sent_at || undefined,
      createdBy: row.created_by?.toString() || undefined,
      updatedBy: row.updated_by?.toString() || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    return createSuccessResponse(newEmail, 'Outreach email created successfully', 201);
  } catch (error) {
    console.error('Create outreach email error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}

