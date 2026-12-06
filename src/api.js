// const API_BASE = (process.env.REACT_APP_API_URL).replace(/\/+$/, '');
const API_BASE = (
  process.env.REACT_APP_API_URL || 'https://shopsence-server-1.onrender.com/api'
).replace(/\/+$/, '');

export const TOKEN_KEY = 'shopsense_token';
export const USER_KEY = 'shopsense_user';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredSession(token, user) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
  const headers = {
    'Accept': 'application/json',
    ...options.headers
  };

  const token = getStoredToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  const contentType = response.headers.get('content-type') || '';
  let data;
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMessage = (data && data.message) || response.statusText || 'Request failed';
    const error = new Error(errorMessage);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  auth: {
    register: (userData) => request('/auth/register', { method: 'POST', body: userData }),
    login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
    getMe: () => request('/auth/me'),
    updateProfile: (profile) => request('/auth/me', { method: 'PUT', body: profile }),
    toggleWishlist: (productId) => request('/auth/wishlist', { method: 'PUT', body: { productId } }),
    saveCart: (items) => request('/auth/cart', { method: 'PUT', body: { items } }),
    changePassword: (passwords) => request('/auth/password', { method: 'PUT', body: passwords }),
    resetPassword: (email) => request('/auth/reset-password', { method: 'POST', body: { email } })
  },
  products: {
    getAll: (params = {}) => {
      const query = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') query.append(k, v);
      });
      const q = query.toString();
      return request(`/products${q ? `?${q}` : ''}`);
    },
    getById: (id) => request(`/products/${id}`),
    create: (product) => request('/products', { method: 'POST', body: product }),
    update: (id, product) => request(`/products/${id}`, { method: 'PUT', body: product }),
    delete: (id) => request(`/products/${id}`, { method: 'DELETE' })
  },
  orders: {
    create: (orderData) => request('/orders', { method: 'POST', body: orderData }),
    getAll: (params = {}) => {
      const query = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') query.append(k, v);
      });
      const q = query.toString();
      return request(`/orders${q ? `?${q}` : ''}`);
    },
    getMy: () => request('/orders/my'),
    getById: (id) => request(`/orders/${id}`),
    updateStatus: (id, data) => request(`/orders/${id}/status`, { method: 'PUT', body: data }),
    delete: (id) => request(`/orders/${id}`, { method: 'DELETE' })
  },
  admin: {
    getStats: () => request('/admin/stats')
  }
};

export default api;
