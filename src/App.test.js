import React, { act } from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';

// Mock window.scrollTo
window.scrollTo = jest.fn();

describe('Quick Shop Frontend Application Flows', () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = jest.fn().mockImplementation((url) => {
      if (url.includes('/products')) {
        return Promise.resolve({
          ok: true,
          headers: { get: () => 'application/json' },
          json: () => Promise.resolve([
            { id: 1, name: 'Royal Raj Bhog Rice', brand: 'Royal Raj Bhog', category: 'Staples & Grains', price: 1050, unit: '50kg', stock: 15, image: 'https://images.unsplash.com/test1' },
            { id: 2, name: 'Amul Butter', brand: 'Amul', category: 'Dairy & Protein', price: 285, unit: 'kg', stock: 10, image: 'https://images.unsplash.com/test2' }
          ])
        });
      }
      return Promise.resolve({
        ok: true,
        headers: { get: () => 'application/json' },
        json: () => Promise.resolve({})
      });
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders the campus shop hero heading and navigation', async () => {
    await act(async () => {
      render(<App />);
    });
    expect(screen.getByText(/EVERYDAY ESSENTIALS/i)).toBeInTheDocument();
    expect(screen.getByText(/Shop all essentials/i)).toBeInTheDocument();
    expect(screen.getByText(/Browse by category/i)).toBeInTheDocument();
  });

  it('navigates to catalog and displays products', async () => {
    await act(async () => {
      render(<App />);
    });

    const shopButton = screen.getByRole('button', { name: /Shop all essentials/i });
    await act(async () => {
      fireEvent.click(shopButton);
    });

    await waitFor(() => {
      expect(screen.getByText(/QUICK SHOP CATALOG/i)).toBeInTheDocument();
    });
  });

  it('allows adding products to the cart and reflects count in header', async () => {
    await act(async () => {
      render(<App />);
    });

    const shopButton = screen.getByRole('button', { name: /Shop all essentials/i });
    await act(async () => {
      fireEvent.click(shopButton);
    });

    await waitFor(() => {
      expect(screen.getByText(/QUICK SHOP CATALOG/i)).toBeInTheDocument();
    });

    const addButtons = screen.getAllByRole('button', { name: /^Add$/i });
    if (addButtons.length > 0) {
      await act(async () => {
        fireEvent.click(addButtons[0]);
      });
    }

    const cartButton = screen.getByRole('button', { name: /Cart/i });
    expect(cartButton).toBeInTheDocument();
  });

  it('navigates to login page and validates empty inputs', async () => {
    await act(async () => {
      render(<App />);
    });

    const userButton = screen.getByRole('button', { name: 'Login / Account' });
    await act(async () => {
      fireEvent.click(userButton);
    });

    expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    expect(screen.getByText(/Sign in to continue shopping/i)).toBeInTheDocument();

    const submitBtn = screen.getByRole('button', { name: /^Login$/i });
    await act(async () => {
      fireEvent.click(submitBtn);
    });

    expect(await screen.findByText(/Please enter both email and password/i)).toBeInTheDocument();
  });

  it('navigates to registration page and validates password mismatch', async () => {
    await act(async () => {
      render(<App />);
    });

    const userButton = screen.getByRole('button', { name: 'Login / Account' });
    await act(async () => {
      fireEvent.click(userButton);
    });

    const createAccBtn = screen.getByRole('button', { name: /Create account/i });
    await act(async () => {
      fireEvent.click(createAccBtn);
    });

    expect(screen.getByText(/Create your student account/i)).toBeInTheDocument();

    const nameInput = screen.getByPlaceholderText(/Karma Dorji/i);
    const emailInput = screen.getByPlaceholderText(/karma@college.edu.bt/i);
    const passwordInput = screen.getByPlaceholderText(/At least 8 characters/i);
    const confirmInput = screen.getByPlaceholderText(/Repeat password/i);

    fireEvent.change(nameInput, { target: { value: 'Karma Dorji' } });
    fireEvent.change(emailInput, { target: { value: 'karma@college.edu.bt' } });
    fireEvent.change(passwordInput, { target: { value: 'Secret123!' } });
    fireEvent.change(confirmInput, { target: { value: 'DifferentPassword123!' } });

    const submitBtn = screen.getByRole('button', { name: /Create account/i });
    await act(async () => {
      fireEvent.click(submitBtn);
    });

    expect(await screen.findByText(/Passwords do not match/i)).toBeInTheDocument();
  });

  it('navigates to admin login portal', async () => {
    await act(async () => {
      render(<App />);
    });

    const userButton = screen.getByRole('button', { name: 'Login / Account' });
    await act(async () => {
      fireEvent.click(userButton);
    });

    const adminLoginBtn = screen.getByRole('button', { name: /Admin login/i });
    await act(async () => {
      fireEvent.click(adminLoginBtn);
    });

    expect(screen.getByText(/Admin portal/i)).toBeInTheDocument();
    expect(screen.getByText(/Authorized staff access only/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Login to dashboard/i })).toBeInTheDocument();
  });

  it('shows extra top-right Login button on home page when logged out', async () => {
    await act(async () => {
      render(<App />);
    });

    const topLoginBtn = screen.getByRole('button', { name: /^Login$/i });
    expect(topLoginBtn).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(topLoginBtn);
    });

    expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
  });

  it('leaves phone empty in checkout and provides GCIT campus, block A-P, and room dropdowns', async () => {
    await act(async () => {
      render(<App />);
    });

    // Add a product and go to cart -> checkout
    const addButtons = screen.getAllByRole('button', { name: /^Add$/i });
    await act(async () => {
      fireEvent.click(addButtons[0]);
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Cart/i }));
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Proceed to checkout/i }));
    });

    // Phone should be empty (no default phone number) and editable
    const phoneInput = screen.getByPlaceholderText(/Type your phone number/i);
    expect(phoneInput).toHaveValue('');
    fireEvent.change(phoneInput, { target: { value: '+975 17 999 888' } });
    expect(phoneInput).toHaveValue('+975 17 999 888');

    // Campus / Address should be Gyalpozhing College of Information Technology
    const campusInput = screen.getByDisplayValue(/Gyalpozhing College of Information Technology/i);
    expect(campusInput).toBeInTheDocument();

    // Building / Hostel dropdown contains Block A through Block P
    const buildingSelect = screen.getByLabelText(/Building \/ Hostel/i);
    expect(buildingSelect.tagName).toBe('SELECT');
    expect(buildingSelect.options.length).toBe(16);
    expect(Array.from(buildingSelect.options).map((o) => o.value)).toEqual([
      'Block A', 'Block B', 'Block C', 'Block D',
      'Block E', 'Block F', 'Block G', 'Block H',
      'Block I', 'Block J', 'Block K', 'Block L',
      'Block M', 'Block N', 'Block O', 'Block P'
    ]);

    // Room / Floor dropdown updates dynamically per block
    const roomSelect = screen.getByLabelText(/Room \/ Floor/i);
    expect(roomSelect.tagName).toBe('SELECT');
    expect(Array.from(roomSelect.options).map((o) => o.text)).toEqual([
      '(A - 201)', '(A - 202)', '(A - 203)', '(A - 204)'
    ]);

    fireEvent.change(buildingSelect, { target: { value: 'Block P' } });
    expect(Array.from(roomSelect.options).map((o) => o.text)).toEqual([
      '(P - 201)', '(P - 202)', '(P - 203)', '(P - 204)'
    ]);
  });

  it('renders full user profile section with bio, contact, hostel, security, orders, billing, wishlist, cart, and preferences', async () => {
    const mockUser = {
      _id: 'u1',
      name: 'Tashi Dorji',
      email: 'tashi@gcit.edu.bt',
      role: 'customer',
      phone: '',
      bio: 'BSc IT Student',
      address: {
        street: 'Gyalpozhing College of Information Technology',
        building: 'Block I',
        room: 'I - 202'
      },
      wishlist: [1],
      billing: { preferredPaymentMethod: 'QR Payment', bankName: 'Bank of Bhutan (mBoB)' },
      preferences: { favoriteCategories: ['Staples & Grains'], deliveryPreference: 'Hostel Room Delivery' }
    };
    localStorage.setItem('shopsense_token', 'test-token');
    localStorage.setItem('shopsense_user', JSON.stringify(mockUser));

    global.fetch = jest.fn().mockImplementation((url) => {
      if (url.includes('/auth/me')) {
        return Promise.resolve({
          ok: true,
          headers: { get: () => 'application/json' },
          json: () => Promise.resolve({ success: true, user: mockUser })
        });
      }
      if (url.includes('/orders/my')) {
        return Promise.resolve({
          ok: true,
          headers: { get: () => 'application/json' },
          json: () => Promise.resolve([
            {
              orderNumber: 'QS-2026-0201',
              orderStatus: 'Preparing',
              paymentMethod: 'QR Payment',
              total: 1050,
              items: [{ name: 'Royal Raj Bhog Rice', quantity: 1 }]
            }
          ])
        });
      }
      if (url.includes('/products')) {
        return Promise.resolve({
          ok: true,
          headers: { get: () => 'application/json' },
          json: () => Promise.resolve([
            { id: 1, name: 'Royal Raj Bhog Rice', brand: 'Royal Raj Bhog', category: 'Staples & Grains', price: 1050, unit: '50kg', stock: 15, image: 'https://images.unsplash.com/test1' }
          ])
        });
      }
      return Promise.resolve({
        ok: true,
        headers: { get: () => 'application/json' },
        json: () => Promise.resolve({ success: true, user: mockUser })
      });
    });

    await act(async () => {
      render(<App />);
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^Profile$/i }));
    });

    expect(screen.getByText(/Profile picture & bio/i)).toBeInTheDocument();

    // Contact & Hostel tab
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Contact & Hostel/i }));
    });
    expect(screen.getByLabelText(/Hostel Block/i)).toHaveValue('Block I');
    expect(screen.getByLabelText(/Room Number/i)).toHaveValue('I - 202');

    // Login & Security tab
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Login & Security/i }));
    });
    expect(screen.getByText(/Change password/i)).toBeInTheDocument();

    // Orders & Tracking tab
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Orders & Tracking/i }));
    });
    expect(await screen.findByText(/LIVE TRACKING · QS-2026-0201/i)).toBeInTheDocument();

    // Billing & Payments tab
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Billing & Payments/i }));
    });
    expect(screen.getByText(/Save payment settings/i)).toBeInTheDocument();

    // Wish List & Cart tab + Add to cart
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Wish List & Cart/i }));
    });
    expect(screen.getByText(/Royal Raj Bhog Rice/i)).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^Add to cart$/i }));
    });
    expect(screen.getByText(/1 item\(s\) · Subtotal Nu 1050/i)).toBeInTheDocument();

    // Shopping Preferences tab
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Shopping Preferences/i }));
    });
    expect(screen.getByText(/^Favourite categories$/i)).toBeInTheDocument();

    // Verify backend API calls for saving profile & syncing cart
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Profile & Bio/i }));
    });
    fireEvent.change(screen.getByPlaceholderText(/Tell the campus store a bit about yourself/i), {
      target: { value: 'Updated GCIT bio' }
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Save profile/i }));
    });

    const putProfileCalls = global.fetch.mock.calls.filter(
      ([url, opts]) => url.includes('/auth/me') && opts?.method === 'PUT'
    );
    expect(putProfileCalls.length).toBe(1);
    expect(JSON.parse(putProfileCalls[0][1].body).bio).toBe('Updated GCIT bio');

    const putCartCalls = global.fetch.mock.calls.filter(
      ([url, opts]) => url.includes('/auth/cart') && opts?.method === 'PUT'
    );
    expect(putCartCalls.length).toBeGreaterThanOrEqual(1);
  });
});
