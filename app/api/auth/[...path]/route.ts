import type { NextRequest } from "next/server";
import { getNeonAuth } from "@/lib/neon-auth";

type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, context: RouteContext) {
  return getNeonAuth().handler().GET(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return getNeonAuth().handler().POST(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return getNeonAuth().handler().PUT(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return getNeonAuth().handler().DELETE(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return getNeonAuth().handler().PATCH(request, context);
}
