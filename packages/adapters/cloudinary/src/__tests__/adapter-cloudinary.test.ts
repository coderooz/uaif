import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CloudinaryStorageAdapter, createCloudinaryAdapter } from '../index.js';

const mockUpload = vi.fn();
const mockDestroy = vi.fn();
const mockResource = vi.fn();
const mockResources = vi.fn();
const mockUrl = vi.fn();
const mockConfig = vi.fn();

vi.mock('cloudinary', () => ({
  v2: {
    config: vi.fn(),
    uploader: {
      upload: vi.fn((...args) => mockUpload(...args)),
      destroy: vi.fn((...args) => mockDestroy(...args)),
    },
    api: {
      resource: vi.fn((...args) => mockResource(...args)),
      resources: vi.fn((...args) => mockResources(...args)),
    },
    url: vi.fn((...args) => mockUrl(...args)),
  },
}));

describe('CloudinaryStorageAdapter', () => {
  const config = {
    cloudName: 'test-cloud',
    apiKey: 'test-key',
    apiSecret: 'test-secret',
    folder: 'app-folder',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('instantiates correctly with metadata and factory function', () => {
    const adapter = createCloudinaryAdapter(config);
    expect(adapter).toBeInstanceOf(CloudinaryStorageAdapter);
    expect(adapter.metadata.id).toBe('cloudinary');
    expect(adapter.metadata.segment).toBe('storage');
    expect(adapter.portable).toBe(true);
  });

  it('uploads a file from Buffer', async () => {
    mockUpload.mockResolvedValueOnce({
      public_id: 'app-folder/test-id',
      secure_url: 'https://res.cloudinary.com/test-cloud/image/upload/test-id.png',
      bytes: 1024,
      format: 'png',
    });

    const adapter = new CloudinaryStorageAdapter(config);
    const result = await adapter.upload({
      name: 'test-file',
      mimeType: 'image/png',
      content: Buffer.from('fake image content'),
    });

    expect(result.success).toBe(true);
    expect(result.id).toBe('app-folder/test-id');
    expect(result.url).toContain('https://res.cloudinary.com');
    expect(result.metadata?.size).toBe(1024);
    expect(result.metadata?.format).toBe('png');
  });

  it('deletes a file successfully', async () => {
    mockDestroy.mockResolvedValueOnce({ result: 'ok' });
    const adapter = new CloudinaryStorageAdapter(config);
    const success = await adapter.delete('file-123');
    expect(success).toBe(true);
    expect(mockDestroy).toHaveBeenCalledWith('file-123');
  });

  it('retrieves file metadata and signed url', async () => {
    mockResource.mockResolvedValueOnce({
      public_id: 'file-123',
      original_filename: 'myfile',
      secure_url: 'https://cdn.example.com/file-123.jpg',
      format: 'jpg',
      bytes: 2048,
      folder: 'app-folder',
      created_at: '2026-01-01T00:00:00Z',
      width: 800,
      height: 600,
      resource_type: 'image',
    });
    mockUrl.mockReturnValue('https://cdn.example.com/signed-url');

    const adapter = new CloudinaryStorageAdapter(config);
    const meta = await adapter.getMetadata('file-123');
    expect(meta).not.toBeNull();
    expect(meta?.name).toBe('myfile');
    expect(meta?.size).toBe(2048);

    const url = await adapter.getUrl('file-123', { expiry: 3600 });
    expect(url).toBe('https://cdn.example.com/signed-url');
    expect(mockUrl).toHaveBeenCalledWith(
      'file-123',
      expect.objectContaining({ sign_url: true }),
    );
  });

  it('lists files in a folder', async () => {
    mockResources.mockResolvedValueOnce({
      resources: [
        {
          public_id: 'img-1',
          original_filename: 'first.png',
          secure_url: 'https://cdn/img-1.png',
          format: 'png',
          bytes: 500,
          folder: 'app-folder',
          created_at: '2026-01-01T00:00:00Z',
        },
      ],
    });

    const adapter = new CloudinaryStorageAdapter(config);
    const list = await adapter.list('app-folder', { limit: 10 });
    expect(list.length).toBe(1);
    expect(list[0].id).toBe('img-1');
  });
});
