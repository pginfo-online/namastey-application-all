import test from 'node:test';
import assert from 'node:assert/strict';
import api, { removeAuthHeader, setAuthHeader, setOnUnauthorized } from '../src/services/api.js';

test('mobile axios api interceptor fires unauthorized callback on 401 for protected routes', async () => {
  let unauthorizedCount = 0;
  setAuthHeader('expired-token');
  setOnUnauthorized(() => {
    unauthorizedCount += 1;
  });

  const originalAdapter = api.defaults.adapter;
  api.defaults.adapter = async (config) => {
    const err = new Error('Unauthorized');
    err.config = config;
    err.response = { status: 401, data: { message: 'Session expired' } };
    throw err;
  };

  try {
    await assert.rejects(() => api.get('/bookings'));
    assert.equal(unauthorizedCount, 1);

    // Login endpoints should not trigger auto-logout loop
    await assert.rejects(() => api.post('/auth/login', { email: 'a@b.com', password: 'wrong' }));
    assert.equal(unauthorizedCount, 1);
  } finally {
    api.defaults.adapter = originalAdapter;
    setOnUnauthorized(null);
    removeAuthHeader();
  }
});

test('mobile axios api unwraps response.data on success', async () => {
  const originalAdapter = api.defaults.adapter;
  api.defaults.adapter = async (config) => ({
    data: { success: true, data: { ping: 'ok' } },
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  });

  try {
    const res = await api.get('/health');
    assert.deepEqual(res, { success: true, data: { ping: 'ok' } });
  } finally {
    api.defaults.adapter = originalAdapter;
  }
});

