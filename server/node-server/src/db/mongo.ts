import { env } from '../config/env';

type MongoClientLike = { db(name: string): { collection<T>(name: string): MongoCollection<T> }; close(): Promise<void> };
type MongoCollection<T> = {
  updateOne(filter: object, update: object, options?: { upsert: boolean }): Promise<unknown>;
  insertOne(document: T): Promise<unknown>;
};

export interface ChatMessageDocument {
  messageId: string;
  sessionId: string;
  senderId: string;
  body: string;
  translatedBody?: string;
  createdAt: Date;
}

export interface MatchSessionDocument {
  sessionId: string;
  mode: string;
  callMode: string;
  startedAt: Date;
  endedAt?: Date;
  endReason?: string;
}

export interface MongoRepository {
  insertSession(session: MatchSessionDocument): Promise<void>;
  endSession(sessionId: string, reason: string): Promise<void>;
  insertMessage(message: ChatMessageDocument): Promise<void>;
  close(): Promise<void>;
}

class MongoChatRepository implements MongoRepository {
  private readonly sessions: MongoCollection<MatchSessionDocument>;
  private readonly messages: MongoCollection<ChatMessageDocument>;

  constructor(private readonly client: MongoClientLike, db: { collection<T>(name: string): MongoCollection<T> }) {
    this.sessions = db.collection<MatchSessionDocument>('match_sessions');
    this.messages = db.collection<ChatMessageDocument>('match_messages');
  }

  async insertSession(session: MatchSessionDocument): Promise<void> {
    await this.sessions.updateOne({ sessionId: session.sessionId }, { $setOnInsert: session }, { upsert: true });
  }

  async endSession(sessionId: string, reason: string): Promise<void> {
    await this.sessions.updateOne({ sessionId }, { $set: { endedAt: new Date(), endReason: reason } });
  }

  async insertMessage(message: ChatMessageDocument): Promise<void> {
    await this.messages.insertOne(message);
  }

  async close(): Promise<void> {
    await this.client.close();
  }
}

let repositoryPromise: Promise<MongoRepository> | undefined;

export function createMongoRepository(client: MongoClientLike, dbName = env.MONGO_DB): MongoRepository {
  return new MongoChatRepository(client, client.db(dbName));
}

export function getMongoRepository(): Promise<MongoRepository> {
  repositoryPromise ??= new Function('url', 'return import("mongodb").then((m) => m.MongoClient.connect(url))')(
    env.MONGO_URL,
  ).then((client: MongoClientLike) => createMongoRepository(client));
  return repositoryPromise as Promise<MongoRepository>;
}

export async function closeMongo(): Promise<void> {
  const repository = await repositoryPromise?.catch(() => undefined);
  repositoryPromise = undefined;
  await repository?.close();
}
