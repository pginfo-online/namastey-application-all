import test from 'node:test';
import assert from 'node:assert/strict';

const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string) => store.set(k, String(v)),
  removeItem: (k: string) => store.delete(k),
};
(globalThis as any).window = {
  location: { hostname: 'namasteyindia.in' },
};

const {
  ApiError,
  apiService,
  getStoredToken,
  setOnUnauthorized,
  setStoredToken,
} = await import('../src/services/api.ts');

test('apiService.getPublicArtists sends limit=100, strips unsafe URLs, and handles nullish price', async () => {
  store.clear();
  const originalFetch = globalThis.fetch;
  let capturedUrl = '';

  globalThis.fetch = (async (url: any) => {
    capturedUrl = String(url);
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          artists: [
            {
              _id: 'a1',
              displayName: 'Safe Artist',
              specialty: 'Sufi Vocalist',
              category: 'singer',
              city: 'Mumbai',
              basePrice: null,
              photo: { url: 'https://res.cloudinary.com/demo/a1.jpg' },
              bio: 'Live singer',
            },
            {
              _id: 'a2',
              displayName: 'Unsafe Artist',
              specialty: 'DJ',
              category: 'dj',
              city: 'Goa',
              basePrice: 5000,
              photo: { url: 'javascript:alert(1)' },
              bio: 'Invalid media url',
            },
          ],
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as any;

  try {
    const list = await apiService.getPublicArtists('singer');
    assert.match(capturedUrl, /\/artists\?limit=100&category=singer$/);
    assert.equal(list.length, 1);
    assert.equal(list[0].id, 'a1');
    assert.equal(list[0].price, '₹0');
    assert.equal(list[0].avatar, 'https://res.cloudinary.com/demo/a1.jpg');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('apiService clears token and triggers unauthorized handler on protected 401', async () => {
  store.clear();
  setStoredToken('expired.jwt.token');
  let unauthorizedCalled = 0;
  setOnUnauthorized(() => {
    unauthorizedCalled += 1;
  });

  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(JSON.stringify({ success: false, message: 'Token expired' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })) as any;

  try {
    await assert.rejects(
      () => apiService.getMe(),
      (err: any) => err instanceof ApiError && err.status === 401
    );
    assert.equal(getStoredToken(), null);
    assert.equal(unauthorizedCalled, 1);
  } finally {
    setOnUnauthorized(null);
    globalThis.fetch = originalFetch;
  }
});

test('apiService maps AbortError timeouts cleanly to ApiError(408)', async () => {
  store.clear();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    const abortErr = new Error('The operation was aborted');
    abortErr.name = 'AbortError';
    throw abortErr;
  }) as any;

  try {
    await assert.rejects(
      () => apiService.getCities(),
      (err: any) => err instanceof ApiError && err.status === 408
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

