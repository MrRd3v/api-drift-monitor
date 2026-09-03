declare module "@prisma/client" {
  export interface User {
    id: string;
    email: string;
    apiKey: string;
    stripeCustomerId: string | null;
    subscriptionTier: string;
    createdAt: Date;
  }

  export class PrismaClient {
    user: {
      findUnique(args: { where: { id?: string; apiKey?: string; email?: string; stripeCustomerId?: string } }): Promise<User | null>;
      findFirst(args?: { where?: { id?: string; apiKey?: string; email?: string; stripeCustomerId?: string } }): Promise<User | null>;
      update(args: { where: { id?: string; stripeCustomerId?: string }; data: Partial<User> }): Promise<User>;
      updateMany(args: { where: { stripeCustomerId?: string }; data: Partial<User> }): Promise<{ count: number }>;
      create(args: { data: { email: string; apiKey: string; stripeCustomerId?: string | null; subscriptionTier?: string } }): Promise<User>;
    };
    endpoint: {
      findUnique(args: { where: { id: string } }): Promise<{ id: string; userId: string; url: string; method: string; createdAt: Date } | null>;
      create(args: { data: { userId: string; url: string; method: string } }): Promise<{ id: string; userId: string; url: string; method: string; createdAt: Date }>;
    };
    schemaSnapshot: {
      findFirst(args: { where: { endpointId: string }; orderBy: { createdAt: "asc" | "desc" } }): Promise<{ id: string; endpointId: string; payloadHash: string; schemaDefinition: any; analysis: any; createdAt: Date } | null>;
      findMany(args?: { orderBy?: { createdAt: "asc" | "desc" } }): Promise<Array<{ id: string; endpointId: string; payloadHash: string; schemaDefinition: any; analysis: any; createdAt: Date }>>;
      create(args: { data: { endpointId: string; payloadHash: string; schemaDefinition: any; analysis?: any } }): Promise<any>;
    };
  }
}
