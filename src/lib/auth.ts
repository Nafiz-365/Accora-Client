import "server-only";

import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI?.trim();
const authSecret = process.env.BETTER_AUTH_SECRET;
const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

if (!mongoUri) {
    throw new Error("MONGODB_URI is required for Better Auth.");
}
if (!authSecret || authSecret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be at least 32 characters long.");
}

declare global {
    var accoraAuthMongoClient: MongoClient | undefined;
}

const mongoClient =
    process.env.NODE_ENV === "development"
        ? (globalThis.accoraAuthMongoClient ??= new MongoClient(mongoUri))
        : new MongoClient(mongoUri);

const database = mongoClient.db("accora");

export const auth = betterAuth({
    database: mongodbAdapter(database, { client: mongoClient }),
    secret: authSecret,
    baseURL: process.env.BETTER_AUTH_URL || appUrl,
    trustedOrigins: [appUrl],
    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        autoSignIn: true,
    },
    plugins: [
        jwt({
            disableSettingJwtHeader: true,
        }),
    ],
});
