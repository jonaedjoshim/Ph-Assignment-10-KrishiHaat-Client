import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

import { resolveMongoUri } from "./mongo-uri";

const isProduction = process.env.NODE_ENV === "production";
// Next.js sets NEXT_PHASE during `next build`; module-level guards must not
// break the build when deployment env vars are injected only at runtime.
const isBuild = process.env.NEXT_PHASE === "phase-production-build";
const enforceRuntimeEnv = isProduction && !isBuild;

const secret = process.env.BETTER_AUTH_SECRET;
if (enforceRuntimeEnv && (!secret || secret.length < 32)) {
  throw new Error(
    "BETTER_AUTH_SECRET must be set to at least 32 characters in production",
  );
}

const rawMongoUri =
  process.env.MONGODB_URI ||
  (enforceRuntimeEnv ? "" : "mongodb://127.0.0.1:27017/krishihaat");
// Resolve Atlas SRV records with public resolvers before creating the
// client; local resolvers can refuse SRV lookups (querySrv ECONNREFUSED).
const mongoUri = await resolveMongoUri(rawMongoUri);
if (enforceRuntimeEnv && !mongoUri) {
  throw new Error("MONGODB_URI is required in production");
}

const configuredBaseURL =
  process.env.BETTER_AUTH_URL ||
  (enforceRuntimeEnv ? "" : "http://localhost:3000");
if (enforceRuntimeEnv && !configuredBaseURL) {
  throw new Error("BETTER_AUTH_URL is required in production");
}
const toOrigin = (value: string) => new URL(value).origin;
const baseURL = toOrigin(configuredBaseURL);

// Cache the client across hot reloads / serverless invocations.
const globalForMongo = globalThis as typeof globalThis & {
  krishihaatMongoClient?: MongoClient;
};
const mongoClient =
  globalForMongo.krishihaatMongoClient ?? new MongoClient(mongoUri);
globalForMongo.krishihaatMongoClient = mongoClient;

const trustedOrigins = Array.from(
  new Set(
    [
      baseURL,
      process.env.NEXT_PUBLIC_APP_URL,
      ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",") ?? []).map(
        (origin) => origin.trim(),
      ),
    ]
      .filter((origin): origin is string => Boolean(origin))
      .map(toOrigin),
  ),
);

const googleProvider =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        },
      }
    : {};

export const auth = betterAuth({
  baseURL,
  secret: secret || "dev-only-secret-change-me-please-use-32chars",
  trustedOrigins,

  database: mongodbAdapter(mongoClient.db(), { client: mongoClient }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  socialProviders: googleProvider,

  user: {
    additionalFields: {
      role: {
        type: ["user", "operator", "admin"],
        required: false,
        defaultValue: "user",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      district: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      farmName: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      isVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },

  // Server owns role: anything other than "operator" becomes "user".
  // Admin cannot be chosen during registration.
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const role = user.role === "operator" ? "operator" : "user";
          return { data: { ...user, role } };
        },
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
        }),
      },
    }),
    nextCookies(),
  ],
});
