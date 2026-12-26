import { NextRequest } from "next/server";
import { GET as factsGET } from "../route";

// Legacy path — delegate to /api/facts
export const GET = factsGET;
