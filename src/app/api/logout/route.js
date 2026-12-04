import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json(
    { message: "Logged out successfully" },
    { status: 200 }
  );

  response.cookies.set("token", "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });

  response.cookies.set("auth_token", "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });

  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  return response;
}