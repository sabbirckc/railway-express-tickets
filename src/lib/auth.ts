import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";
import { env } from "@/config/env";
import { UserRole } from "@/shared/enums";

const globalForMongo = globalThis as unknown as {
  betterAuthMongoClient?: MongoClient;
};

const client =
  globalForMongo.betterAuthMongoClient ?? new MongoClient(env.mongodbUrl);

if (process.env.NODE_ENV !== "production") {
  globalForMongo.betterAuthMongoClient = client;
}

export const authDb = client.db(env.dbName);

export const auth = betterAuth({
  database: mongodbAdapter(authDb, { client }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 100,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: UserRole.PASSENGER,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
});
