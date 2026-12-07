import { NextResponse } from "next/server";

export function proxy(request) {
  if (["GET","HEAD","OPTIONS"].includes(request.method) || request.nextUrl.pathname === "/api/payments/webhook") return NextResponse.next();
  const origin = request.headers.get("origin");
  if ((origin && origin !== (process.env.APP_ORIGIN || request.nextUrl.protocol + "//" + request.headers.get("host"))) || request.headers.get("sec-fetch-site") === "cross-site")
    return Response.json({ message: "Cross-site request rejected." }, { status: 403 });
  return NextResponse.next();
}
export const config = { matcher: "/api/:path*" };
