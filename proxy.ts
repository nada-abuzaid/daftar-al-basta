import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_ROUTES = [
  "/login",
  "/customer-login",
  "/my-account",
];

function isPublicRoute(pathname: string) {
  return PUBLIC_ROUTES.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`),
  );
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(
            ({ name, value, options }) => {
              supabaseResponse.cookies.set(
                name,
                value,
                options,
              );
            },
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();

  const isOwnerAuthenticated = Boolean(
    data?.claims?.sub,
  );

  const { pathname } = request.nextUrl;

  /*
   * صفحات صاحب البسطة المحمية:
   * dashboard
   * customers
   * purchases
   *
   * أما customer-login و my-account،
   * فتتم حمايتهما بنظام جلسة الزبون الخاص.
   */
  if (
    !isOwnerAuthenticated &&
    !isPublicRoute(pathname) &&
    pathname !== "/"
  ) {
    const loginUrl = request.nextUrl.clone();

    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);

    return NextResponse.redirect(loginUrl);
  }

  /*
   * إذا كان صاحب البسطة مسجلًا
   * وفتح الصفحة الرئيسية أو صفحة دخوله،
   * ينتقل إلى لوحة التحكم.
   */
  if (
    isOwnerAuthenticated &&
    (pathname === "/" || pathname === "/login")
  ) {
    const dashboardUrl = request.nextUrl.clone();

    dashboardUrl.pathname = "/dashboard";
    dashboardUrl.search = "";

    return NextResponse.redirect(dashboardUrl);
  }

  /*
   * الصفحة الرئيسية لغير المسجلين
   */
  if (!isOwnerAuthenticated && pathname === "/") {
    const loginUrl = request.nextUrl.clone();

    loginUrl.pathname = "/login";

    return NextResponse.redirect(loginUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};