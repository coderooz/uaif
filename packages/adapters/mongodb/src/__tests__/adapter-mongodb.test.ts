import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MongoDBAdapter, createMongoDBAdapter } from '../index.js';
import type { DBDocument } from '@uaif/core';

interface TestDoc extends DBDocument {
  name: string;
}

const mockFind = vi.fn();
const mockFindOne = vi.fn();
const mockInsertOne = vi.fn();
const mockFindOneAndUpdate = vi.fn();
const mockDeleteOne = vi.fn();
const mockCountDocuments = vi.fn();
const mockConnect = vi.fn();
const mockClose = vi.fn();

vi.mock('mongodb', () => {
  return {
    MongoClient: class {
      connect = mockConnect;
      close = mockClose;
      db() {
        return {
          collection: () => ({
            find: mockFind,
            findOne: mockFindOne,
            insertOne: mockInsertOne,
            findOneAndUpdate: mockFindOneAndUpdate,
            deleteOne: mockDeleteOne,
            countDocuments: mockCountDocuments,
          }),
        };
      }
    },
    ObjectId: class {
      constructor(public id: string) {}
      toString() {
        return this.id;
      }
      static isValid(val: string) {
        return typeof val === 'string' && val.length === 24;
      }
    },
  };
});

describe('MongoDBAdapter', () => {
  const config = {
    connectionString: 'mongodb://localhost:27017',
    database: 'test_db',
    collection: 'items',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('instantiates correctly with metadata and factory function', () => {
    const adapter = createMongoDBAdapter(config);
    expect(adapter).toBeInstanceOf(MongoDBAdapter);
    expect(adapter.metadata.id).toBe('mongodb');
    expect(adapter.metadata.segment).toBe('database');
    expect(adapter.portable).toBe(true);
  });

  it('throws error when operations performed without connect()', async () => {
    const adapter = new MongoDBAdapter(config);
    await expect(adapter.find()).rejects.toThrow('Database not connected');
  });

  it('connects, disconnects, and queries documents with filters and pagination', async () => {
    const adapter = new MongoDBAdapter(config);
    await adapter.connect();
    expect(mockConnect).toHaveBeenCalled();

    const mockCursor = {
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      project: vi.fn().mockReturnThis(),
      toArray: vi.fn().mockResolvedValue([{ id: '1', name: 'Item 1' }]),
    };
    mockFind.mockReturnValue(mockCursor);
    mockCountDocuments.mockResolvedValue(1);

    const result = await adapter.find({
      filters: [{ field: 'name', operator: 'eq', value: 'Item 1' }],
      limit: 10,
      skip: 0,
      sort: [{ field: 'name', direction: 'asc' }],
    });

    expect(result.items.length).toBe(1);
    expect(result.total).toBe(1);
    expect(result.hasMore).toBe(false);

    await adapter.disconnect();
    expect(mockClose).toHaveBeenCalled();
  });

  it('performs CRUD operations: create, findById, update, delete', async () => {
    const adapter = new MongoDBAdapter<TestDoc>(config);
    await adapter.connect();

    // Create
    mockInsertOne.mockResolvedValueOnce({ insertedId: 'new-id' });
    const created = await adapter.create({ name: 'New Item' });
    expect(created.id).toBe('new-id');
    expect(created.name).toBe('New Item');

    // FindById
    mockFindOne.mockResolvedValueOnce({ id: 'item-1', name: 'Existing Item' });
    const found = await adapter.findById('item-1');
    expect(found?.name).toBe('Existing Item');

    // Update
    mockFindOneAndUpdate.mockResolvedValueOnce({ id: 'item-1', name: 'Updated Item' });
    const updated = await adapter.update('item-1', { name: 'Updated Item' });
    expect(updated.name).toBe('Updated Item');

    // Delete
    mockDeleteOne.mockResolvedValueOnce({ deletedCount: 1 });
    const deleted = await adapter.delete('item-1');
    expect(deleted).toBe(true);
  });
});
