import {
  TOKEN_KEY,
  USER_KEY,
  getStoredToken,
  getStoredUser,
  setStoredSession,
  clearStoredSession,
  api
} from './api';

describe('Frontend API Client & Session Management', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.restoreAllMocks();
  });

  it('stores and retrieves JWT tokens and user profiles in localStorage', () => {
    const mockUser = { id: '123', name: 'Karma', role: 'customer' };
    setStoredSession('jwt-token-xyz', mockUser);

    expect(getStoredToken()).toBe('jwt-token-xyz');
    expect(getStoredUser()).toEqual(mockUser);
    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt-token-xyz');

    clearStoredSession();
    expect(getStoredToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
  });

  it('makes request with Authorization Bearer header when token exists', async () => {
    setStoredSession('test-auth-token', { name: 'Test' });

    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => ({ status: 'ok' })
    });
    global.fetch = mockFetch;

    await api.products.getAll();

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toContain('/products');
    expect(options.headers['Authorization']).toBe('Bearer test-auth-token');
  });

  it('throws formatted error with message when response is not ok', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      headers: { get: () => 'application/json' },
      json: async () => ({ message: 'Invalid registration credentials' })
    });
    global.fetch = mockFetch;

    await expect(api.auth.login({ email: 'bad@bt', password: '123' })).rejects.toThrow(
      'Invalid registration credentials'
    );
  });
});
