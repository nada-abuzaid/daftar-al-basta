import "server-only";

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "customer_session";
const SESSION_DURATION = "7d";

type CustomerSessionPayload = {
  customerId: string;
  ownerId: string;
};

function getSessionSecret() {
  const secret = process.env.CUSTOMER_SESSION_SECRET;

  if (!secret) {
    throw new Error("CUSTOMER_SESSION_SECRET غير موجود في .env.local");
  }

  return new TextEncoder().encode(secret);
}

export async function createCustomerSession(
  payload: CustomerSessionPayload,
) {
  const token = await new SignJWT({
    customerId: payload.customerId,
    ownerId: payload.ownerId,
    role: "customer",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(SESSION_DURATION)
    .sign(getSessionSecret());

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getCustomerSession(): Promise<CustomerSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getSessionSecret(), {
      algorithms: ["HS256"],
    });

    if (
      payload.role !== "customer" ||
      typeof payload.customerId !== "string" ||
      typeof payload.ownerId !== "string"
    ) {
      return null;
    }

    return {
      customerId: payload.customerId,
      ownerId: payload.ownerId,
    };
  } catch {
    return null;
  }
}

export async function deleteCustomerSession() {
  const cookieStore = await cookies();

  cookieStore.delete(COOKIE_NAME);
}