import { NextRequest } from "next/server";
import {
  verifyAuth,
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/auth";

// POST /api/n8n/custom-trigger - Generic webhook to trigger an N8n workflow
// Forwards any JSON payload from the frontend to an N8n webhook URL.
export async function POST(request: NextRequest) {
  try {
    // Require authenticated user (same pattern as other n8n routes)
    const auth = verifyAuth(request);
    if (!auth.valid) {
      return createErrorResponse(auth.error || "Unauthorized", 401);
    }

    // Accept any JSON payload
    const body = await request.json().catch(() => ({}));

    const n8nWebhookUrl = process.env.NEXT_PUBLIC_N8N_CUSTOM_TRIGGER_WEBHOOK_URL;
    if (!n8nWebhookUrl) {
      return createErrorResponse(
        "NEXT_PUBLIC_N8N_CUSTOM_TRIGGER_WEBHOOK_URL not configured",
        500,
      );
    }

    // Enrich payload with metadata for observability
    const n8nPayload = {
      ...body,
      triggeredByUserId: auth.payload?.userId,
      triggeredAt: new Date().toISOString(),
      source: "cmis-admin-portal",
    };

    const n8nResponse = await fetch(n8nWebhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(n8nPayload),
    });

    if (!n8nResponse.ok) {
      const errorText = await n8nResponse.text().catch(() => "");
      console.error("N8n custom webhook error:", errorText);
      return createErrorResponse("Failed to trigger N8n workflow", 500);
    }

    const n8nResult = await n8nResponse.json().catch(() => ({}));

    return createSuccessResponse(
      {
        success: true,
        n8nResponse: n8nResult,
        payload: n8nPayload,
      },
      "Custom webhook trigger sent to N8n successfully",
    );
  } catch (error) {
    console.error("N8n custom webhook error:", error);
    return createErrorResponse("Internal server error", 500);
  }
}


