import { NextResponse } from "next/server";

/**
 * GET /api/v1/docs
 * Returns OpenAPI-style API documentation for all v1 endpoints.
 */
export async function GET() {
  const spec = {
    openapi: "3.0.0",
    info: {
      title: "Jayoti API",
      version: "1.0.0",
      description: "Public and admin API for Jayoti — the everyday digital companion for Indian-Americans.",
      contact: { email: "hello@jayoti.com" },
    },
    servers: [{ url: "/api/v1", description: "Production" }],
    paths: {
      "/home": {
        get: {
          summary: "Homepage feed",
          description: "Aggregated data for homepage rendering — internships, deals, travel, classifieds, appearance.",
          parameters: [{ name: "metro", in: "query", required: false, schema: { type: "string" }, description: "Metro area filter" }],
          responses: { "200": { description: "Section data with per-section status" } },
        },
      },
      "/search": {
        get: {
          summary: "Search",
          description: "Full-text search across internships, classifieds, deals, and travel entities.",
          parameters: [
            { name: "q", in: "query", required: true, schema: { type: "string" } },
            { name: "type", in: "query", required: false, schema: { type: "string", enum: ["internships", "places", "deals", "travel"] } },
            { name: "metro", in: "query", required: false, schema: { type: "string" } },
            { name: "limit", in: "query", required: false, schema: { type: "integer", default: 20, maximum: 50 } },
          ],
          responses: { "200": { description: "Search results with scores" } },
        },
      },
      "/events": {
        get: {
          summary: "Events",
          description: "Event feed from IndianPrograms.",
          parameters: [
            { name: "metro", in: "query", required: false, schema: { type: "string" } },
            { name: "category", in: "query", required: false, schema: { type: "string" } },
          ],
          responses: { "200": { description: "Event list" } },
        },
      },
      "/places": {
        get: {
          summary: "Directory listings",
          description: "Local business directory filtered by metro and category.",
          parameters: [
            { name: "metro", in: "query", required: true, schema: { type: "string" } },
            { name: "category", in: "query", required: false, schema: { type: "string" } },
            { name: "q", in: "query", required: false, schema: { type: "string" } },
            { name: "cursor", in: "query", required: false, schema: { type: "string" } },
            { name: "limit", in: "query", required: false, schema: { type: "integer", default: 20 } },
          ],
          responses: { "200": { description: "Place listings with pagination" }, "400": { description: "Missing metro" } },
        },
      },
      "/guides": {
        get: { summary: "Guide categories", description: "Available Life in America guide categories.", responses: { "200": { description: "Guide list" } } },
      },
      "/rates": {
        get: {
          summary: "Exchange rates",
          description: "Indicative reference exchange rates (not for transactions).",
          parameters: [
            { name: "base", in: "query", required: false, schema: { type: "string", default: "USD" } },
            { name: "quote", in: "query", required: false, schema: { type: "string", default: "INR" } },
          ],
          responses: { "200": { description: "Rate with stale flag and disclaimer" } },
        },
      },
      "/plan": {
        post: {
          summary: "Travel itinerary",
          description: "Generate a draft travel itinerary. No account required.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["destination"],
                  properties: {
                    destination: { type: "string" },
                    cities: { type: "array", items: { type: "string" } },
                    dates: { type: "object", properties: { start: { type: "string" }, end: { type: "string" } } },
                    days: { type: "integer", minimum: 1, maximum: 14 },
                    pace: { type: "string", enum: ["Relaxed", "Moderate", "Active"] },
                    interests: { type: "array", items: { type: "string" } },
                    diet: { type: "string" },
                  },
                },
              },
            },
          },
          responses: { "200": { description: "Day-by-day itinerary" } },
        },
      },
      "/corrections": {
        post: {
          summary: "Submit correction",
          description: "Submit a correction request for any content. Rate-limited.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["route", "reason"],
                  properties: {
                    recordId: { type: "string" },
                    route: { type: "string" },
                    reason: { type: "string", maxLength: 2000 },
                    sourceUrl: { type: "string" },
                    contact: { type: "string" },
                  },
                },
              },
            },
          },
          responses: { "200": { description: "Ticket ID" } },
        },
      },
      "/appearance": {
        get: { summary: "Active theme", description: "Returns the currently published theme.", responses: { "200": { description: "Theme ID" } } },
      },
      "/status": {
        get: { summary: "Operational status", description: "Record counts, deployment info, theme status.", responses: { "200": { description: "Status data" } } },
      },
      "/routes": {
        get: { summary: "Route inventory", description: "All catalogued routes for QA tracking.", responses: { "200": { description: "Route list" } } },
      },
      "/admin/appearance": {
        get: { summary: "Admin: get theme", security: [{ adminKey: [] }], responses: { "200": { description: "Current theme + all themes" } } },
        patch: { summary: "Admin: publish theme", security: [{ adminKey: [] }], responses: { "200": { description: "Theme published" } } },
      },
      "/admin/appearance/history": {
        get: { summary: "Admin: theme history", security: [{ adminKey: [] }], responses: { "200": { description: "Change log" } } },
      },
      "/admin/flags": {
        get: { summary: "Admin: list flags", security: [{ adminKey: [] }], responses: { "200": { description: "All feature flags" } } },
        patch: { summary: "Admin: toggle flag", security: [{ adminKey: [] }], responses: { "200": { description: "Flag updated" } } },
      },
    },
    components: {
      securitySchemes: {
        adminKey: { type: "apiKey", in: "header", name: "x-admin-key", description: "Admin authentication key" },
      },
      schemas: {
        ResponseEnvelope: {
          type: "object",
          properties: {
            data: { description: "Response data (null on error)" },
            meta: {
              type: "object",
              properties: {
                requestId: { type: "string", format: "uuid" },
                asOf: { type: "string", format: "date-time" },
              },
            },
            error: {
              type: "object",
              nullable: true,
              properties: {
                code: { type: "string" },
                message: { type: "string" },
                retryable: { type: "boolean" },
              },
            },
          },
        },
      },
    },
  };

  return NextResponse.json(spec, {
    headers: { "Content-Type": "application/json" },
  });
}
