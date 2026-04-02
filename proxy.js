import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export default async function proxy(request) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            // Update request cookies so subsequent Supabase calls in this 
            // middleware execution see the new values
            request.cookies.set(name, value);
            // Update response cookies so the browser gets the new session
            response.cookies.set({ name, value, ...options });
          });
          
          // CRITICAL: Sync the request headers for the final response
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          
          // Re-apply the cookies to the new response object
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set({ name, value, ...options })
          );
        },
      },
    }
  );

  // 1. Validate Auth Session
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    const redirectUrl = new URL("/sign-in", request.url);
    return NextResponse.redirect(redirectUrl);
  }

  // 2. Authorization Check (Admin Only)
  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== "admin") {
    const redirectUrl = new URL("/", request.url);
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
