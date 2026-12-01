import { describe, expect, it, vi } from 'vitest';

const { client, collection } = vi.hoisted(() => ({
  client: { db: vi.fn(), close: vi.fn() },
  collection: { updateOne: vi.fn(), insertOne: vi.fn() },
}));

vi.mock('mongodb', () => ({
  MongoClient: { connect: vi.fn() },
}));

import { createMongoRepository } from '../../src/db/mongo';

describe('Mongo chat repository', () => {
  it('uses idempotent session writes and durable message inserts', async () => {
    client.db.mockReturnValue({ collection: vi.fn().mockReturnValue(collection) });
    const repository = createMongoRepository(client as never);
    await repository.insertSession({
      sessionId: 'session-1', mode: 'just_chat', callMode: 'text', startedAt: new Date(0),
    });
    await repository.insertMessage({
      messageId: 'message-1', sessionId: 'session-1', senderId: 'user-1', body: 'hello', createdAt: new Date(0),
    });
    expect(collection.updateOne).toHaveBeenCalledWith(
      { sessionId: 'session-1' }, expect.anything(), { upsert: true },
    );
    expect(collection.insertOne).toHaveBeenCalledOnce();
  });
});
