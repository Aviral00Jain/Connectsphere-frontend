import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  apiFetch,
  clearAuthSession,
  getAuthToken,
  getStoredUser,
  setAuthSession,
  setStoredUser,
} from './httpClient';

function jsonResponse(body, init = {}) {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { 'content-type': 'application/json' },
  });
}

describe('httpClient', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('stores, reads, and clears auth session data', () => {
    setAuthSession('token-1', { userId: 1, username: 'aviral' });

    expect(getAuthToken()).toBe('token-1');
    expect(getStoredUser()).toEqual({ userId: 1, username: 'aviral' });

    setStoredUser({ userId: 2, username: 'demo' });
    expect(getStoredUser()).toEqual({ userId: 2, username: 'demo' });

    clearAuthSession();
    expect(getAuthToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
  });

  it('sends JSON requests with bearer token when auth is enabled', async () => {
    setAuthSession('token-1');
    fetch.mockResolvedValueOnce(jsonResponse({ ok: true }));

    await expect(apiFetch('/posts', {
      method: 'POST',
      body: { content: 'hello' },
    })).resolves.toEqual({ ok: true });

    expect(fetch).toHaveBeenCalledWith('/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer token-1',
      },
      body: JSON.stringify({ content: 'hello' }),
    });
  });

  it('supports unauthenticated text responses', async () => {
    fetch.mockResolvedValueOnce(new Response('created', {
      status: 201,
      headers: { 'content-type': 'text/plain' },
    }));

    await expect(apiFetch('/public', { auth: false })).resolves.toBe('created');
    expect(fetch.mock.calls[0][1].headers).toEqual({});
  });

  it('throws useful API errors from response payloads', async () => {
    fetch.mockResolvedValueOnce(jsonResponse({ message: 'Bad login' }, { status: 401 }));
    await expect(apiFetch('/login')).rejects.toThrow('Bad login');

    fetch.mockResolvedValueOnce(jsonResponse({ error: 'Forbidden' }, { status: 403 }));
    await expect(apiFetch('/admin')).rejects.toThrow('Forbidden');

    fetch.mockResolvedValueOnce(jsonResponse({ errors: { email: 'Email invalid' } }, { status: 400 }));
    await expect(apiFetch('/register')).rejects.toThrow('Email invalid');

    fetch.mockResolvedValueOnce(new Response('', { status: 500 }));
    await expect(apiFetch('/broken')).rejects.toThrow('Request failed with status 500');
  });
});
