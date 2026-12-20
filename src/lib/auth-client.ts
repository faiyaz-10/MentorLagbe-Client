"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

const baseURL =
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL,
  fetchOptions: { credentials: "include" },
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: {
        role: { type: "string" },
        phone: { type: "string", required: false },
        bio: { type: "string", required: false },
        plan: { type: "string", required: false, input: false },
        savedTuitionIds: { type: "string[]", required: false, input: false },
        image: { type: "string", required: false },
      },
    }),
  ],
});

