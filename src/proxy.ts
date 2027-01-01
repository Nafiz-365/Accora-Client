import { auth } from "@/lib/auth";
import { AUTH_HREFS } from "@/lib/routes";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session) {
        return NextResponse.redirect(
            new URL(AUTH_HREFS.signIn, request.nextUrl),
        );
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/accounting/:path*",
        "/journal/:path*",
        "/reports/:path*",
    ],
};
