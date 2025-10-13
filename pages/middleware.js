import { NextResponse } from "next/server";

export function middleware(req) {
  const url = req.nextUrl.clone();

  // Get role from cookies
  const role = req.cookies.get("role")?.value;

  // Protect admin pages
  if (url.pathname.startsWith("/admin") && role !== "admin") {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Protect editor pages (admin can also access)
  if (url.pathname.startsWith("/editor") && role !== "editor" && role !== "admin") {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Protect user pages
  if (url.pathname.startsWith("/user") && !role) {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}
