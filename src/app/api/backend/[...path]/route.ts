import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:8000";

/**
 * BFF proxy for the Express backend (same pattern as Salonique-Client).
 *
 * The BFF checks the Better Auth session, obtains a signed JWT, and forwards
 * it to Express. Browser requests stay same-origin and never handle API tokens.
 */
async function handler(
    req: NextRequest,
    { params }: { params: Promise<{ path: string[] }> },
) {
    const method = req.method;
    const forwardHeaders: Record<string, string> = {
        "Content-Type": "application/json",
    };

    // CSRF guard: mutating requests must come from our own origin.
    const origin = req.headers.get("origin");
    if (
        method !== "GET" &&
        method !== "HEAD" &&
        origin &&
        origin !== req.nextUrl.origin
    ) {
        return NextResponse.json(
            { error: "Invalid request origin." },
            { status: 403 },
        );
    }

    let targetUrl = "";
    let body: string | undefined;
    let requestBodyLoaded = method === "GET" || method === "HEAD";

    try {
        let session;
        let tokenResponse;
        try {
            session = await auth.api.getSession({ headers: req.headers });
            if (!session?.user) {
                return NextResponse.json(
                    { error: "Unauthorized: Please sign in to continue." },
                    { status: 401 },
                );
            }
            tokenResponse = await auth.api.getToken({ headers: req.headers });
        } catch (error) {
            console.error("[BFF Proxy] Better Auth session error:", error);
            return NextResponse.json(
                { error: "Unable to validate your session." },
                { status: 503 },
            );
        }

        if (!tokenResponse?.token) {
            return NextResponse.json(
                { error: "Could not create an API access token." },
                { status: 401 },
            );
        }
        forwardHeaders.Authorization = `Bearer ${tokenResponse.token}`;

        const { path } = await params;
        // The accounting backend exposes all application endpoints below
        // /api/*; the browser-facing BFF is mounted separately at
        // /api/backend/*.
        const backendPath = "/api/" + path.join("/");
        const search = req.nextUrl.search || "";
        targetUrl = `${API_BASE_URL}${backendPath}${search}`;

        if (!requestBodyLoaded) {
            body = await req.text();
            requestBodyLoaded = true;
        }

        const response = await fetch(targetUrl, {
            method,
            headers: forwardHeaders,
            body,
        });

        const data = await response.text();
        return new NextResponse(data, {
            status: response.status,
            headers: { "Content-Type": "application/json" },
        });
    } catch (error) {
        console.error("[BFF Proxy] Unhandled error:", error);

        // Windows IPv6 fallback: if localhost failed, retry on 127.0.0.1
        if (targetUrl.includes("localhost") && requestBodyLoaded) {
            try {
                const fallbackUrl = targetUrl.replace("localhost", "127.0.0.1");
                const fallbackRes = await fetch(fallbackUrl, {
                    method,
                    headers: forwardHeaders,
                    body,
                });
                const data = await fallbackRes.text();
                return new NextResponse(data, {
                    status: fallbackRes.status,
                    headers: { "Content-Type": "application/json" },
                });
            } catch {
                // Fallback also failed
            }
        }

        const msg =
            error instanceof Error
                ? error.message
                : "Failed to reach backend server";
        return NextResponse.json(
            {
                error: `Backend connection error: ${msg}. Make sure the Accora Server is running on port 8000.`,
            },
            { status: 502 },
        );
    }
}

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;
export const PUT = handler;
