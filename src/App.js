import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { categories, photos, inventory as demoInventory } from './data';
import qrCode from './assets/QR-code.png';
import paymentComplete from './assets/payment-complete.jpg';
import Icon from './components/Icon';
import Button from './components/Button';
import Field from './components/Field';
import Badge from './components/Badge';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import Footer from './components/Footer';
import AuthShell from './components/AuthShell';
import AdminSidebar from './components/AdminSidebar';
import AdminTablePage from './components/AdminTablePage';
import OrderTable from './components/OrderTable';
import Modal from './components/Modal';
import ProfilePage from './components/ProfilePage';
import {
  CAMPUS_ADDRESS,
  HOSTEL_BLOCKS,
  getRoomsForBlock,
  normalizeBuilding,
  normalizeRoom
} from './constants/delivery';
import api, { getStoredToken, getStoredUser, setStoredSession, clearStoredSession } from './api';

function cartArrayToMap(cartArray) {
  if (!Array.isArray(cartArray)) return {};
  return cartArray.reduce((acc, entry) => {
    const id = Number(entry?.productId);
    const qty = Number(entry?.quantity);
    if (Number.isInteger(id) && id > 0 && Number.isInteger(qty) && qty > 0) {
      acc[id] = qty;
    }
    return acc;
  }, {});
}

const App = () => {
  // Navigation & User
  const [page, setPage] = useState("home");
  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState(null); // { type, id, name, onConfirm }

  // Catalog & Products state
  const [inventory, setInventory] = useState(demoInventory);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [selected, setSelected] = useState(demoInventory[19] || demoInventory[0]);
  const [category, setCategory] = useState(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [availability, setAvailability] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [detailQty, setDetailQty] = useState(1);

  // Cart & Checkout state
  const [cart, setCart] = useState(() => cartArrayToMap(currentUser?.cart));
  const [wishlist, setWishlist] = useState(() => (Array.isArray(currentUser?.wishlist) ? currentUser.wishlist : []));
  const [payment, setPayment] = useState(currentUser?.billing?.preferredPaymentMethod || "QR Payment");
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutCustomer, setCheckoutCustomer] = useState(() => {
    const initialBuilding = normalizeBuilding(currentUser?.address?.building) || 'Block A';
    const validRooms = getRoomsForBlock(initialBuilding);
    const initialRoom = normalizeRoom(currentUser?.address?.room);
    return {
      name: currentUser?.name || '',
      email: currentUser?.email || '',
      phone: currentUser?.phone || '',
      address: currentUser?.address?.street || CAMPUS_ADDRESS,
      building: initialBuilding,
      room: validRooms.includes(initialRoom) ? initialRoom : validRooms[0]
    };
  });

  // Current Order for tracking/confirmation
  const [currentOrder, setCurrentOrder] = useState(null);
  const [userOrders, setUserOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Admin section state
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminStats, setAdminStats] = useState(null);
  const [adminLoading, setAdminLoading] = useState(false);
  const [editingNew, setEditingNew] = useState(false);
  const [productForm, setProductForm] = useState({
    id: null,
    name: '',
    brand: '',
    category: categories[0],
    price: '',
    unit: 'piece',
    stock: '10',
    image: '',
    description: ''
  });
  const [productFormError, setProductFormError] = useState('');
  const [priceInputs, setPriceInputs] = useState({});
  const [stockInputs, setStockInputs] = useState({});

  // Auth Forms state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [adminLoginEmail, setAdminLoginEmail] = useState('');
  const [adminLoginPassword, setAdminLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }, []);

  const go = useCallback((target) => {
    setPage(target);
    setAuthError('');
    setCheckoutError('');
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Fetch products from backend API
  const fetchProducts = useCallback(async () => {
    try {
      setCatalogLoading(true);
      const data = await api.products.getAll();
      if (Array.isArray(data) && data.length > 0) {
        setInventory(data);
        setCatalogError('');
      }
    } catch {
      setCatalogError('Could not reach the product server. Showing the demo catalog.');
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const syncUserState = useCallback((user) => {
    const nextBuilding = normalizeBuilding(user?.address?.building) || 'Block A';
    const validRooms = getRoomsForBlock(nextBuilding);
    const nextRoom = normalizeRoom(user?.address?.room);
    setCheckoutCustomer({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address?.street || CAMPUS_ADDRESS,
      building: nextBuilding,
      room: validRooms.includes(nextRoom) ? nextRoom : validRooms[0]
    });
    if (user?.billing?.preferredPaymentMethod) {
      setPayment(user.billing.preferredPaymentMethod);
    }
    if (Array.isArray(user?.wishlist)) {
      setWishlist(user.wishlist);
    }
    if (Array.isArray(user?.cart)) {
      setCart((prev) => {
        const serverCart = cartArrayToMap(user.cart);
        return Object.keys(serverCart).length > 0 ? serverCart : prev;
      });
    }
  }, []);

  // Check stored auth session
  useEffect(() => {
    const token = getStoredToken();
    if (token) {
      api.auth.getMe()
        .then(res => {
          if (res.user) {
            setCurrentUser(res.user);
            setStoredSession(token, res.user);
            syncUserState(res.user);
          }
        })
        .catch(() => {
          clearStoredSession();
          setCurrentUser(null);
        });
    }
  }, [syncUserState]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Load user order history
  const loadUserOrders = useCallback(async () => {
    if (!currentUser) return;
    try {
      setOrdersLoading(true);
      const data = await api.orders.getMy();
      setUserOrders(Array.isArray(data) ? data : []);
    } catch {
      // fallback
    } finally {
      setOrdersLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (page === 'history' || page === 'profile') {
      loadUserOrders();
    }
  }, [page, loadUserOrders]);

  // Load admin data when visiting admin pages
  const loadAdminData = useCallback(async () => {
    if (!currentUser || currentUser.role !== 'admin') return;
    try {
      setAdminLoading(true);
      const [statsRes, ordersRes] = await Promise.allSettled([
        api.admin.getStats(),
        api.orders.getAll()
      ]);
      if (statsRes.status === 'fulfilled' && statsRes.value) {
        setAdminStats(statsRes.value.stats);
      }
      if (ordersRes.status === 'fulfilled' && Array.isArray(ordersRes.value)) {
        setAdminOrders(ordersRes.value);
      }
    } catch {
      // ignore
    } finally {
      setAdminLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (page.startsWith('admin-')) {
      if (!currentUser || currentUser.role !== 'admin') {
        go('admin-login');
      } else {
        loadAdminData();
      }
    }
  }, [page, currentUser, loadAdminData, go]);

  // Sync price/stock inputs from inventory
  useEffect(() => {
    const prices = {};
    const stocks = {};
    inventory.forEach(p => {
      prices[p.id] = p.price ?? '';
      stocks[p.id] = p.stock ?? 0;
    });
    setPriceInputs(prices);
    setStockInputs(stocks);
  }, [inventory]);

  // Cart calculations
  const cartCount = useMemo(() => Object.values(cart).reduce((a, b) => a + b, 0), [cart]);
  const cartItems = useMemo(() => {
    return inventory.filter((p) => cart[p.id]).map((product) => ({
      product,
      qty: cart[product.id]
    }));
  }, [inventory, cart]);

  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + (item.product.price ?? 0) * item.qty, 0);
  }, [cartItems]);
  const deliveryFee = subtotal >= 500 ? 0 : (subtotal > 0 ? 25 : 0);
  const clientEstimatedTotal = subtotal + deliveryFee;

  const persistCart = useCallback((nextCart) => {
    if (!currentUser || !getStoredToken()) return;
    api.auth.saveCart(nextCart)
      .then((res) => {
        if (res?.user) {
          setCurrentUser(res.user);
          setStoredSession(getStoredToken(), res.user);
        }
      })
      .catch(() => {
        // Ignore transient offline sync errors; checkout still validates against server
      });
  }, [currentUser]);

  const updateCart = useCallback((updater) => {
    setCart((current) => {
      const next = typeof updater === 'function' ? updater(current) : updater;
      persistCart(next);
      return next;
    });
  }, [persistCart]);

  const add = (product, qty = 1) => {
    if (product.stock === 0) {
      showToast(`${product.name} is out of stock`);
      return;
    }
    updateCart((current) => ({
      ...current,
      [product.id]: (current[product.id] ?? 0) + qty
    }));
    showToast(`${product.name} added to cart`);
  };

  const openProduct = (product) => {
    setSelected(product);
    setDetailQty(1);
    go("product");
  };

  // Filtered and sorted products
  const products = useMemo(() => {
    let result = inventory.filter((product) => {
      const matchCat = !category || product.category === category;
      const matchSearch = `${product.name} ${product.brand} ${product.category}`
        .toLowerCase()
        .includes(search.toLowerCase());
      return matchCat && matchSearch;
    });

    if (availability === "stock") result = result.filter((p) => p.stock > 0);
    if (availability === "out") result = result.filter((p) => p.stock === 0);
    if (minPrice) result = result.filter((p) => (p.price ?? 0) >= Number(minPrice));
    if (maxPrice) result = result.filter((p) => (p.price ?? Infinity) <= Number(maxPrice));

    return [...result].sort((a, b) => {
      if (sort === "low") return (a.price ?? Infinity) - (b.price ?? Infinity);
      if (sort === "high") return (b.price ?? -1) - (a.price ?? -1);
      if (sort === "az") return a.name.localeCompare(b.name);
      if (sort === "za") return b.name.localeCompare(a.name);
      return a.id - b.id;
    });
  }, [inventory, category, search, availability, minPrice, maxPrice, sort]);

  // Auth Handlers
  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (!regName.trim()) {
      setAuthError('Please enter your full name.');
      return;
    }
    if (!regEmail.trim()) {
      setAuthError('Please enter your email.');
      return;
    }
    if (regPassword.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (regPassword !== regConfirm) {
      setAuthError('Passwords do not match.');
      return;
    }

    try {
      setAuthLoading(true);
      const res = await api.auth.register({
        name: regName.trim(),
        email: regEmail.trim(),
        password: regPassword
      });

      if (res.token && res.user) {
        setStoredSession(res.token, res.user);
        setCurrentUser(res.user);
        syncUserState(res.user);
        showToast('Account created successfully!');
        go("verify");
      }
    } catch (err) {
      setAuthError(err.message || 'Registration failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (!loginEmail.trim() || !loginPassword) {
      setAuthError('Please enter both email and password.');
      return;
    }

    try {
      setAuthLoading(true);
      const res = await api.auth.login({
        email: loginEmail.trim(),
        password: loginPassword
      });

      if (res.token && res.user) {
        setStoredSession(res.token, res.user);
        setCurrentUser(res.user);
        syncUserState(res.user);
        showToast(`Welcome back, ${res.user.name}!`);
        if (res.user.role === 'admin') {
          go("admin-dashboard");
        } else {
          go("home");
        }
      }
    } catch (err) {
      setAuthError(err.message || 'Invalid email or password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (!adminLoginEmail.trim() || !adminLoginPassword) {
      setAuthError('Please enter admin credentials.');
      return;
    }

    try {
      setAuthLoading(true);
      const res = await api.auth.login({
        email: adminLoginEmail.trim(),
        password: adminLoginPassword
      });

      if (res.user?.role !== 'admin') {
        clearStoredSession();
        setAuthError('Access denied. Administrator privileges are required.');
        return;
      }

      setStoredSession(res.token, res.user);
      setCurrentUser(res.user);
      showToast(`Admin session active: ${res.user.name}`);
      go("admin-dashboard");
    } catch (err) {
      setAuthError(err.message || 'Admin authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    clearStoredSession();
    setCurrentUser(null);
    setUserOrders([]);
    setWishlist([]);
    setCart({});
    setCheckoutCustomer({
      name: '',
      email: '',
      phone: '',
      address: CAMPUS_ADDRESS,
      building: 'Block A',
      room: 'A - 201'
    });
    showToast('Logged out successfully.');
    go("login");
  };

  const handleToggleWishlist = async (product) => {
    if (!product?.id) return;
    const isCurrentlySaved = wishlist.includes(product.id);
    const prevWishlist = wishlist;
    const nextWishlist = isCurrentlySaved
      ? wishlist.filter((id) => id !== product.id)
      : [...wishlist, product.id];
    setWishlist(nextWishlist);

    if (currentUser) {
      try {
        const res = await api.auth.toggleWishlist(product.id);
        if (res.user) {
          setCurrentUser(res.user);
          setStoredSession(getStoredToken(), res.user);
          setWishlist(Array.isArray(res.wishlist) ? res.wishlist : nextWishlist);
        }
      } catch (err) {
        setWishlist(prevWishlist);
        showToast(err.message || 'Could not save wish list to server.');
        return;
      }
    }
    showToast(
      isCurrentlySaved
        ? `Removed ${product.name} from wish list`
        : `Saved ${product.name} to wish list`
    );
  };

  const handleSaveProfile = async (profileUpdates) => {
    const res = await api.auth.updateProfile(profileUpdates);
    if (res.user) {
      setCurrentUser(res.user);
      setStoredSession(getStoredToken(), res.user);
      syncUserState(res.user);
      showToast('Profile saved');
    }
    return res;
  };

  const handleChangePassword = async (passwords) => {
    const res = await api.auth.changePassword(passwords);
    showToast(res.message || 'Password updated');
    return res;
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setAuthError('');
    setResetMessage('');

    if (!resetEmail.trim()) {
      setAuthError('Please enter your college email.');
      return;
    }

    try {
      setAuthLoading(true);
      const res = await api.auth.resetPassword(resetEmail.trim());
      setResetMessage(res.message || 'Password reset link sent to your inbox.');
    } catch (err) {
      setAuthError(err.message || 'Could not send reset link.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Checkout order placement (server-derived totals & prices)
  const handlePlaceOrder = async () => {
    setCheckoutError('');

    if (!checkoutCustomer.name.trim()) {
      setCheckoutError('Please provide your full name.');
      return;
    }
    if (!checkoutCustomer.email.trim()) {
      setCheckoutError('Please provide your email address.');
      return;
    }
    if (!checkoutCustomer.phone.trim()) {
      setCheckoutError('Please provide a contact phone number.');
      return;
    }
    if (cartItems.length === 0) {
      setCheckoutError('Your cart is empty.');
      return;
    }

    try {
      setCheckoutSubmitting(true);
      const orderPayload = {
        customer: checkoutCustomer,
        items: cartItems.map(item => ({
          productId: item.product.id,
          quantity: item.qty
        })),
        paymentMethod: payment
      };

      const res = await api.orders.create(orderPayload);
      if (res.order) {
        setCurrentOrder(res.order);
        updateCart({}); // clear cart on success and sync to backend
        showToast(`Order ${res.order.orderNumber} created!`);
        go(payment === "QR Payment" ? "qr" : "direct");
      }
    } catch (err) {
      setCheckoutError(err.message || 'Could not place order. Please review your cart.');
    } finally {
      setCheckoutSubmitting(false);
    }
  };

  // Admin order status update
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await api.orders.updateStatus(orderId, { orderStatus: newStatus });
      showToast(res.message || `Order ${orderId} updated to ${newStatus}`);
      setAdminOrders(prev => prev.map(o => o.orderNumber === orderId ? { ...o, orderStatus: newStatus } : o));
      if (currentOrder && currentOrder.orderNumber === orderId) {
        setCurrentOrder(prev => ({ ...prev, orderStatus: newStatus }));
      }
      loadAdminData();
    } catch (err) {
      showToast(`Error updating order: ${err.message}`);
    }
  };

  // Admin order deletion
  const handleDeleteOrder = (orderId) => {
    setModal({
      title: `Delete order ${orderId}?`,
      text: `Are you sure you want to permanently delete order ${orderId}? This cannot be undone.`,
      onConfirm: async () => {
        try {
          await api.orders.delete(orderId);
          showToast(`Order ${orderId} deleted`);
          setAdminOrders(prev => prev.filter(o => o.orderNumber !== orderId));
          loadAdminData();
        } catch (err) {
          showToast(`Error deleting order: ${err.message}`);
        }
        setModal(null);
      }
    });
  };

  // Admin Product Form Save
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setProductFormError('');

    if (!productForm.name.trim()) {
      setProductFormError('Product name is required.');
      return;
    }
    if (!productForm.category) {
      setProductFormError('Category is required.');
      return;
    }

    const payload = {
      name: productForm.name.trim(),
      brand: productForm.brand.trim(),
      category: productForm.category,
      price: productForm.price === '' ? null : Number(productForm.price),
      unit: productForm.unit.trim() || 'unit',
      stock: productForm.stock === '' ? 0 : Number(productForm.stock),
      image: productForm.image.trim() || photos[productForm.category] || '',
      description: productForm.description.trim()
    };

    try {
      if (editingNew) {
        const res = await api.products.create(payload);
        showToast(`Created ${res.product.name}`);
      } else {
        const res = await api.products.update(productForm.id, payload);
        showToast(`Updated ${res.product.name}`);
      }
      await fetchProducts();
      await loadAdminData();
      go("admin-products");
    } catch (err) {
      setProductFormError(err.message || 'Could not save product.');
    }
  };

  // Admin Product Delete
  const handleDeleteProduct = (product) => {
    setModal({
      title: `Delete ${product.name}?`,
      text: `Are you sure you want to delete ${product.name} (ID: ${product.id})? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          await api.products.delete(product.id);
          showToast(`Product ${product.name} deleted`);
          await fetchProducts();
          await loadAdminData();
        } catch (err) {
          showToast(`Error deleting product: ${err.message}`);
        }
        setModal(null);
      }
    });
  };

  // Quick price save in admin-prices
  const handleQuickPriceSave = async (product) => {
    const val = priceInputs[product.id];
    const newPrice = val === '' ? null : Number(val);
    try {
      await api.products.update(product.id, { price: newPrice });
      showToast(`${product.name} price saved to Nu ${newPrice ?? 'Not set'}`);
      await fetchProducts();
    } catch (err) {
      showToast(`Could not update price: ${err.message}`);
    }
  };

  // Quick stock save in admin-inventory
  const handleQuickStockSave = async (product) => {
    const val = stockInputs[product.id];
    const newStock = Number(val) || 0;
    try {
      await api.products.update(product.id, { stock: newStock });
      showToast(`${product.name} stock updated to ${newStock}`);
      await fetchProducts();
      await loadAdminData();
    } catch (err) {
      showToast(`Could not update stock: ${err.message}`);
    }
  };

  const shell = (content) => (
    <>
      <Header
        go={go}
        cartCount={cartCount}
        search={search}
        setSearch={setSearch}
        selectCategory={setCategory}
        user={currentUser}
        onLogout={handleLogout}
      />
      {catalogError && <div role="alert" className="catalog-error">{catalogError}</div>}
      {content}
      <Footer go={go} />
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );

  // ---------------- PAGE RENDERING ----------------

  if (page === "register") {
    return (
      <AuthShell
        title="Create your student account"
        subtitle="Join Quick Shop in less than a minute."
        go={go}
      >
        <form onSubmit={handleRegister} className="form-stack">
          {authError && <div className="form-alert-error" role="alert">{authError}</div>}
          <Field
            label="Full name"
            placeholder="Karma Dorji"
            value={regName}
            onChange={setRegName}
          />
          <Field
            label="College email"
            placeholder="karma@college.edu.bt"
            type="email"
            value={regEmail}
            onChange={setRegEmail}
          />
          <Field
            label="Strong password"
            placeholder="At least 8 characters"
            type={showPassword ? "text" : "password"}
            value={regPassword}
            onChange={setRegPassword}
          />
          <Field
            label="Confirm password"
            placeholder="Repeat password"
            type={showPassword ? "text" : "password"}
            value={regConfirm}
            onChange={setRegConfirm}
          />
          <label className="check">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={() => setShowPassword(!showPassword)}
            />{" "}
            Show password
          </label>
          <Button type="submit" disabled={authLoading}>
            {authLoading ? 'Creating account...' : <>Create account <Icon name="arrow" /></>}
          </Button>
          <p className="form-link">
            Already have an account?{" "}
            <button type="button" onClick={() => go("login")}>
              Login
            </button>
          </p>
        </form>
      </AuthShell>
    );
  }

  if (page === "verify") {
    return (
      <AuthShell
        title="Account Ready"
        subtitle={`Welcome, ${currentUser?.name || 'student'}! Your account is active.`}
        go={go}
      >
        <div className="success-mark">
          <Icon name="check" />
        </div>
        <p className="center-copy">
          Your Quick Shop account is fully connected and ready for campus shopping.
        </p>
        <Button onClick={() => go("home")}>Start shopping</Button>
      </AuthShell>
    );
  }

  if (page === "login") {
    return (
      <AuthShell
        title="Welcome back"
        subtitle="Sign in to continue shopping."
        go={go}
      >
        <form onSubmit={handleLogin} className="form-stack">
          {authError && <div className="form-alert-error" role="alert">{authError}</div>}
          <Field
            label="Email"
            placeholder="you@college.edu.bt"
            type="email"
            value={loginEmail}
            onChange={setLoginEmail}
          />
          <Field
            label="Password"
            placeholder="Enter your password"
            type={showPassword ? "text" : "password"}
            value={loginPassword}
            onChange={setLoginPassword}
          />
          <div className="form-row">
            <label className="check">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={() => setShowPassword(!showPassword)}
              />{" "}
              Show password
            </label>
            <button
              type="button"
              className="text-link"
              onClick={() => go("reset")}
            >
              Forgot password?
            </button>
          </div>
          <Button type="submit" disabled={authLoading}>
            {authLoading ? 'Signing in...' : 'Login'}
          </Button>
          <p className="form-link">
            New to Quick Shop?{" "}
            <button type="button" onClick={() => go("register")}>
              Create account
            </button>
          </p>
          <div className="divider">or</div>
          <Button variant="secondary" onClick={() => go("admin-login")}>
            Admin login
          </Button>
        </form>
      </AuthShell>
    );
  }

  if (page === "reset") {
    return (
      <AuthShell
        title="Reset password"
        subtitle="We’ll send a secure reset link to your email."
        go={go}
      >
        <form onSubmit={handleResetPassword} className="form-stack">
          {authError && <div className="form-alert-error" role="alert">{authError}</div>}
          {resetMessage && <div className="form-alert-success" role="status">{resetMessage}</div>}
          <Field
            label="College email"
            placeholder="you@college.edu.bt"
            type="email"
            value={resetEmail}
            onChange={setResetEmail}
          />
          <Button type="submit" disabled={authLoading}>
            {authLoading ? 'Sending...' : 'Send reset link'}
          </Button>
          <Button variant="ghost" onClick={() => go("login")}>
            Back to login
          </Button>
        </form>
      </AuthShell>
    );
  }

  if (page === "admin-login") {
    return (
      <AuthShell
        title="Admin portal"
        subtitle="Authorized staff access only."
        go={go}
      >
        <form className="form-stack" onSubmit={handleAdminLogin}>
          {authError && <div className="form-alert-error" role="alert">{authError}</div>}
          <Field
            label="Admin email"
            placeholder="admin@quickshop.bt"
            value={adminLoginEmail}
            onChange={setAdminLoginEmail}
          />
          <Field
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter admin password"
            value={adminLoginPassword}
            onChange={setAdminLoginPassword}
          />
          <label className="check">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={() => setShowPassword(!showPassword)}
            />{" "}
            Show password
          </label>
          <Button type="submit" disabled={authLoading}>
            {authLoading ? 'Authenticating...' : 'Login to dashboard'}
          </Button>
          <button
            type="button"
            className="text-link"
            onClick={() => go("home")}
          >
            ← Back to shop
          </button>
        </form>
      </AuthShell>
    );
  }

  // ---------------- ADMIN PAGES ----------------

  if (page.startsWith("admin-")) {
    const adminContent = (() => {
      if (page === "admin-dashboard") {
        const stats = adminStats || {
          totalProducts: inventory.length,
          categories: new Set(inventory.map(p => p.category)).size,
          totalOrders: adminOrders.length,
          pendingOrders: adminOrders.filter(o => o.orderStatus !== 'Delivered').length,
          completedOrders: adminOrders.filter(o => o.orderStatus === 'Delivered').length,
          inventoryItems: inventory.reduce((n, p) => n + (p.stock || 0), 0),
          lowStockItems: inventory.filter(p => p.stock < 10).length,
          revenue: adminOrders.reduce((n, o) => n + (o.total || 0), 0)
        };

        return (
          <>
            <div className="admin-heading">
              <div>
                <span>OVERVIEW</span>
                <h1>Good day, {currentUser?.name || 'Admin'}</h1>
                <p>Live metrics from the Quick Shop database.</p>
              </div>
              <Button
                onClick={() => {
                  setEditingNew(true);
                  setProductForm({
                    id: null,
                    name: '',
                    brand: '',
                    category: categories[0],
                    price: '',
                    unit: 'piece',
                    stock: '10',
                    image: '',
                    description: ''
                  });
                  go("admin-product-form");
                }}
              >
                + Add product
              </Button>
            </div>
            <div className="stat-grid">
              {[
                ["Total products", stats.totalProducts],
                ["Total categories", stats.categories],
                ["Total orders", stats.totalOrders],
                ["Pending orders", stats.pendingOrders],
                ["Completed orders", stats.completedOrders],
                ["Inventory items", stats.inventoryItems],
                ["Low stock items", stats.lowStockItems],
                ["Revenue", `Nu ${stats.revenue.toLocaleString()}`]
              ].map(([label, value], i) => (
                <article className="stat-card" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                  <i className={i === 3 || i === 6 ? "warning" : ""}>
                    {i === 7 ? "Calculated from database" : "Real-time state"}
                  </i>
                </article>
              ))}
            </div>
            <div className="dashboard-grid">
              <section className="panel">
                <div className="panel-title">
                  <h2>Recent orders</h2>
                  <button onClick={() => go("admin-orders")}>View all</button>
                </div>
                <OrderTable
                  compact
                  orders={adminOrders}
                  loading={adminLoading}
                  onStatus={handleUpdateOrderStatus}
                />
              </section>
              <section className="panel">
                <div className="panel-title">
                  <h2>Low stock</h2>
                  <button onClick={() => go("admin-inventory")}>Manage</button>
                </div>
                {inventory.filter((p) => p.stock < 8).slice(0, 5).map((p) => (
                  <div className="mini-row" key={p.id}>
                    <div>
                      <strong>{p.name}</strong>
                      <span>{p.category}</span>
                    </div>
                    <Badge tone={p.stock === 0 ? "red" : "orange"}>
                      {p.stock} left
                    </Badge>
                  </div>
                ))}
              </section>
            </div>
          </>
        );
      }

      if (page === "admin-products") {
        return (
          <AdminTablePage
            title="Products"
            subtitle={`${inventory.length} products across ${new Set(inventory.map(p => p.category)).size} categories`}
            action={
              <Button
                onClick={() => {
                  setEditingNew(true);
                  setProductForm({
                    id: null,
                    name: '',
                    brand: '',
                    category: categories[0],
                    price: '',
                    unit: 'piece',
                    stock: '10',
                    image: '',
                    description: ''
                  });
                  go("admin-product-form");
                }}
              >
                + Add product
              </Button>
            }
          >
            <div className="table-tools">
              <Field
                label="Search products"
                placeholder="Search by name or brand"
                value={search}
                onChange={setSearch}
              />
              <label className="field" style={{ minWidth: '12rem' }}>
                <span>Category filter</span>
                <select
                  value={category || ''}
                  onChange={(e) => setCategory(e.target.value || null)}
                >
                  <option value="">All categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="data-table product-admin">
              <div className="table-head">
                <span>Product</span>
                <span>Category</span>
                <span>Price</span>
                <span>Stock</span>
                <span>Actions</span>
              </div>
              {products.map((p) => (
                <div className="table-row" key={p.id}>
                  <span className="product-cell">
                    <img src={p.image || photos[p.category]} alt="" />
                    <b>{p.name}</b>
                  </span>
                  <span>{p.category}</span>
                  <span>{p.price === null ? "Pending" : `Nu ${p.price}`}</span>
                  <span>{p.stock}</span>
                  <span className="actions">
                    <button
                      onClick={() => {
                        setEditingNew(false);
                        setSelected(p);
                        setProductForm({
                          id: p.id,
                          name: p.name,
                          brand: p.brand || '',
                          category: p.category,
                          price: p.price ?? '',
                          unit: p.unit || '',
                          stock: p.stock ?? 0,
                          image: p.image || '',
                          description: p.description || ''
                        });
                        go("admin-product-form");
                      }}
                    >
                      Edit
                    </button>
                    <button onClick={() => handleDeleteProduct(p)}>Delete</button>
                  </span>
                </div>
              ))}
            </div>
          </AdminTablePage>
        );
      }

      if (page === "admin-prices") {
        return (
          <AdminTablePage
            title="Price management"
            subtitle="Review and update customer-facing prices in the database."
          >
            <div className="data-table price-table">
              <div className="table-head">
                <span>Product</span>
                <span>Category</span>
                <span>Current price</span>
                <span>Unit</span>
                <span>New price</span>
                <span>Action</span>
              </div>
              {inventory.map((p) => (
                <div className="table-row" key={p.id}>
                  <span>
                    <b>{p.name}</b>
                  </span>
                  <span>{p.category}</span>
                  <span>{p.price === null ? "Not set" : `Nu ${p.price}`}</span>
                  <span>{p.unit}</span>
                  <span>
                    <input
                      type="number"
                      value={priceInputs[p.id] ?? ''}
                      onChange={(e) => setPriceInputs({ ...priceInputs, [p.id]: e.target.value })}
                      placeholder="Set price"
                      aria-label={`Set price for ${p.name}`}
                    />
                  </span>
                  <span>
                    <button onClick={() => handleQuickPriceSave(p)}>
                      Save
                    </button>
                  </span>
                </div>
              ))}
            </div>
          </AdminTablePage>
        );
      }

      if (page === "admin-inventory") {
        return (
          <AdminTablePage
            title="Inventory"
            subtitle="Live stock levels for the customer catalog."
          >
            <div className="data-table inventory-table">
              <div className="table-head">
                <span>Product</span>
                <span>Category</span>
                <span>Stock</span>
                <span>Unit</span>
                <span>Price</span>
                <span>Status</span>
                <span>Update stock</span>
              </div>
              {inventory.map((p) => (
                <div className="table-row" key={p.id}>
                  <span>
                    <b>{p.name}</b>
                  </span>
                  <span>{p.category}</span>
                  <span>
                    <input
                      type="number"
                      style={{ width: '4.5rem', padding: '0.4rem', border: '1px solid #ccc', borderRadius: '4px' }}
                      value={stockInputs[p.id] ?? ''}
                      onChange={(e) => setStockInputs({ ...stockInputs, [p.id]: e.target.value })}
                      aria-label={`Stock for ${p.name}`}
                    />
                  </span>
                  <span>{p.unit}</span>
                  <span>{p.price === null ? "Pending" : `Nu ${p.price}`}</span>
                  <span>
                    <Badge
                      tone={p.stock === 0 ? "red" : p.stock < 10 ? "orange" : "green"}
                    >
                      {p.stock === 0 ? "Out of stock" : p.stock < 10 ? "Low stock" : "In stock"}
                    </Badge>
                  </span>
                  <span>
                    <button onClick={() => handleQuickStockSave(p)}>
                      Update
                    </button>
                  </span>
                </div>
              ))}
            </div>
          </AdminTablePage>
        );
      }

      if (page === "admin-orders") {
        return (
          <AdminTablePage
            title="Orders"
            subtitle="Process and fulfill student orders from MongoDB."
          >
            <OrderTable
              orders={adminOrders}
              loading={adminLoading}
              onStatus={handleUpdateOrderStatus}
              onDelete={handleDeleteOrder}
            />
          </AdminTablePage>
        );
      }

      if (page === "admin-categories") {
        return (
          <AdminTablePage
            title="Categories"
            subtitle="Organize the Quick Shop catalog."
          >
            <div className="category-admin">
              {categories.map((c) => (
                <article key={c}>
                  <div
                    className="category-thumb"
                    style={{ backgroundImage: `url("${photos[c]}")` }}
                  />
                  <div>
                    <strong>{c}</strong>
                    <span>
                      {inventory.filter((p) => p.category === c).length} products
                    </span>
                  </div>
                  <button onClick={() => {
                    setCategory(c);
                    go("admin-products");
                  }}>
                    View products
                  </button>
                </article>
              ))}
            </div>
          </AdminTablePage>
        );
      }

      // admin-product-form
      return (
        <AdminTablePage
          title={editingNew ? "Add product" : `Edit ${productForm.name || 'product'}`}
          subtitle="Keep product details accurate and customer-ready."
        >
          <form className="product-form" onSubmit={handleSaveProduct}>
            {productFormError && (
              <div className="form-alert-error full" role="alert">{productFormError}</div>
            )}
            <Field
              label="Product name"
              value={productForm.name}
              onChange={(val) => setProductForm({ ...productForm, name: val })}
              placeholder="e.g. Basmati Rice"
            />
            <Field
              label="Brand"
              value={productForm.brand}
              onChange={(val) => setProductForm({ ...productForm, brand: val })}
              placeholder="e.g. Local Select"
            />
            <label className="field">
              <span>Category</span>
              <select
                value={productForm.category}
                onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <Field
              label="Price (Nu)"
              value={productForm.price}
              onChange={(val) => setProductForm({ ...productForm, price: val })}
              type="number"
              placeholder="e.g. 150"
            />
            <Field
              label="Unit / size"
              value={productForm.unit}
              onChange={(val) => setProductForm({ ...productForm, unit: val })}
              placeholder="e.g. 1kg, bottle, pack"
            />
            <Field
              label="Stock quantity"
              value={productForm.stock}
              onChange={(val) => setProductForm({ ...productForm, stock: val })}
              type="number"
              placeholder="e.g. 25"
            />
            <Field
              label="Product image URL"
              value={productForm.image}
              onChange={(val) => setProductForm({ ...productForm, image: val })}
              placeholder="Paste image URL (optional)"
            />
            <label className="field full">
              <span>Description</span>
              <textarea
                value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                placeholder="Product description for students"
              />
            </label>
            <div className="form-actions full">
              <Button variant="secondary" onClick={() => go("admin-products")}>
                Cancel
              </Button>
              <Button type="submit">
                {editingNew ? "Create product" : "Save changes"}
              </Button>
            </div>
          </form>
        </AdminTablePage>
      );
    })();

    return (
      <div className="admin-layout">
        <AdminSidebar page={page} go={go} onLogout={handleLogout} />
        <main className="admin-main">{adminContent}</main>
        {toast && <div className="toast" role="status">{toast}</div>}
        {modal && (
          <Modal
            title={modal.title}
            text={modal.text}
            close={() => setModal(null)}
            confirm={modal.onConfirm}
          />
        )}
      </div>
    );
  }

  // ---------------- CUSTOMER PAGES ----------------

  if (page === "home") {
    return shell(
      <main>
        <section className="hero">
          <div className="shell hero-content">
            <div>
              <span className="eyebrow">CAMPUS CONVENIENCE, REIMAGINED</span>
              <h1>
                EVERYDAY ESSENTIALS.
                <br />
                READY WHEN YOU ARE.
              </h1>
              <p>
                From late-night noodles to morning notebooks, find everything
                you need for campus life in one quick shop.
              </p>
              <Button onClick={() => go("catalog")}>
                Shop all essentials <Icon name="arrow" />
              </Button>
              <div className="hero-stats">
                <div>
                  <strong>{inventory.length}+</strong>
                  <span>Campus essentials</span>
                </div>
                <div>
                  <strong>{categories.length}</strong>
                  <span>Smart categories</span>
                </div>
                <div>
                  <strong>30 min</strong>
                  <span>Collection window</span>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="shell section">
          <div className="section-heading">
            <div>
              <span>SHOP YOUR WAY</span>
              <h2>Browse by category</h2>
            </div>
            <button
              onClick={() => {
                setCategory(null);
                go("catalog");
              }}
            >
              View all <Icon name="arrow" />
            </button>
          </div>
          <div className="category-grid">
            {categories.map((c) => (
              <button
                key={c}
                className="category-card"
                onClick={() => {
                  setCategory(c);
                  go("catalog");
                }}
              >
                <img src={photos[c]} alt="" />
                <span>
                  <b>{c}</b>
                  <small>
                    {inventory.filter((p) => p.category === c).length} products
                  </small>
                </span>
              </button>
            ))}
          </div>
        </section>
        <section className="shell section">
          <div className="section-heading">
            <div>
              <span>POPULAR RIGHT NOW</span>
              <h2>Student favourites</h2>
            </div>
            <button onClick={() => go("catalog")}>
              See all products <Icon name="arrow" />
            </button>
          </div>
          <div className="product-grid">
            {inventory.slice(0, 8).map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                open={() => openProduct(p)}
                add={() => add(p)}
                wishlisted={wishlist.includes(p.id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        </section>
        <section className="shell campus-banner">
          <div>
            <span>QUICK SHOP PROMISE</span>
            <h2>Built for your campus rhythm.</h2>
            <p>Order between classes. Pay your way. Track every step.</p>
          </div>
          <Button variant="secondary" onClick={() => go(currentUser ? "catalog" : "register")}>
            {currentUser ? "Continue shopping" : "Create student account"}
          </Button>
        </section>
      </main>
    );
  }

  if (page === "catalog") {
    return shell(
      <main className="shell catalog-page">
        <div className="breadcrumbs">
          <button onClick={() => go("home")}>Home</button> /{" "}
          {category ?? "All products"}
        </div>
        <div className="catalog-heading">
          <div>
            <span>QUICK SHOP CATALOG</span>
            <h1>{category ?? "All campus essentials"}</h1>
            <p>{products.length} products available</p>
          </div>
        </div>
        <div className="catalog-layout">
          <aside className="filters">
            <h3>Filters</h3>
            <div>
              <strong>Category</strong>
              <button
                className={!category ? "active" : ""}
                onClick={() => setCategory(null)}
              >
                All products
              </button>
              {categories.map((c) => (
                <button
                  className={category === c ? "active" : ""}
                  key={c}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <div>
              <strong>Price range</strong>
              <div className="price-fields">
                <input
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min"
                  type="number"
                  aria-label="Minimum price"
                />
                <input
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max"
                  type="number"
                  aria-label="Maximum price"
                />
              </div>
            </div>
            <div>
              <strong>Availability</strong>
              <label>
                <input
                  type="radio"
                  name="availability"
                  checked={availability === "all"}
                  onChange={() => setAvailability("all")}
                />{" "}
                All
              </label>
              <label>
                <input
                  type="radio"
                  name="availability"
                  checked={availability === "stock"}
                  onChange={() => setAvailability("stock")}
                />{" "}
                In stock
              </label>
              <label>
                <input
                  type="radio"
                  name="availability"
                  checked={availability === "out"}
                  onChange={() => setAvailability("out")}
                />{" "}
                Out of stock
              </label>
            </div>
            <Button
              variant="ghost"
              onClick={() => {
                setCategory(null);
                setAvailability("all");
                setMinPrice("");
                setMaxPrice("");
                setSearch("");
              }}
            >
              Clear filters
            </Button>
          </aside>
          <section className="catalog-results">
            <div className="results-tools">
              <span>Showing {products.length} results</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort products"
              >
                <option value="featured">Featured</option>
                <option value="low">Price: Low → High</option>
                <option value="high">Price: High → Low</option>
                <option value="az">Name: A → Z</option>
                <option value="za">Name: Z → A</option>
              </select>
            </div>
            {catalogLoading ? (
              <div className="empty-state" role="status">
                <div className="spinner" />
                <p>Loading campus essentials...</p>
              </div>
            ) : products.length ? (
              <div className="product-grid">
                {products.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    open={() => openProduct(p)}
                    add={() => add(p)}
                    wishlisted={wishlist.includes(p.id)}
                    onToggleWishlist={handleToggleWishlist}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h2>No products found</h2>
                <p>Try changing your search or filters.</p>
                <Button
                  onClick={() => {
                    setSearch("");
                    setCategory(null);
                    setMinPrice("");
                    setMaxPrice("");
                  }}
                >
                  Clear search
                </Button>
              </div>
            )}
          </section>
        </div>
      </main>
    );
  }

  if (page === "product") {
    return shell(
      <main className="shell product-page">
        <div className="breadcrumbs">
          <button onClick={() => go("catalog")}>Products</button> /{" "}
          {selected.category} / {selected.name}
        </div>
        <section className="product-detail">
          <div className="detail-image">
            <img src={selected.image || photos[selected.category]} alt={selected.name} />
            <span>{selected.category}</span>
          </div>
          <div className="detail-copy">
            <span className="eyebrow">
              {selected.brand} · {selected.category}
            </span>
            <h1>{selected.name}</h1>
            <div className="detail-price">
              {selected.price === null ? "Price managed by admin" : `Nu ${selected.price}`}{" "}
              <small>/ {selected.unit}</small>
            </div>
            <Badge tone={selected.stock > 0 ? "green" : "red"}>
              {selected.stock > 0 ? `In stock · ${selected.stock} available` : "Out of stock"}
            </Badge>
            <p>
              {selected.description || "Fresh, reliable and selected for the Quick Shop campus community. Conveniently packed and ready for collection or delivery."}
            </p>
            <div className="purchase-row">
              <div className="quantity">
                <button
                  onClick={() => setDetailQty(Math.max(1, detailQty - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span>{detailQty}</span>
                <button
                  onClick={() => setDetailQty(Math.min(selected.stock, detailQty + 1))}
                  aria-label="Increase quantity"
                  disabled={detailQty >= selected.stock}
                >
                  +
                </button>
              </div>
              <Button
                onClick={() => add(selected, detailQty)}
                disabled={selected.stock === 0 || selected.price === null}
              >
                Add to cart
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  add(selected, detailQty);
                  go("checkout");
                }}
                disabled={selected.stock === 0 || selected.price === null}
              >
                Buy now
              </Button>
              <Button
                variant="ghost"
                onClick={() => handleToggleWishlist(selected)}
              >
                <Icon name="heart" />{" "}
                {wishlist.includes(selected.id) ? "Saved in wish list" : "Save to wish list"}
              </Button>
            </div>
            <button className="back-link" onClick={() => go("catalog")}>
              ← Back to products
            </button>
          </div>
        </section>
        <section className="section related">
          <div className="section-heading">
            <div>
              <span>YOU MAY ALSO LIKE</span>
              <h2>More in {selected.category}</h2>
            </div>
          </div>
              <div className="product-grid">
            {inventory
              .filter((p) => p.category === selected.category && p.id !== selected.id)
              .slice(0, 4)
              .map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  open={() => openProduct(p)}
                  add={() => add(p)}
                  wishlisted={wishlist.includes(p.id)}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
          </div>
        </section>
      </main>
    );
  }

  if (page === "cart") {
    return shell(
      <main className="shell cart-page">
        <div className="breadcrumbs">
          <button onClick={() => go("home")}>Home</button> / Your cart
        </div>
        <h1>Your cart</h1>
        <div className="cart-layout">
          <section className="cart-items">
            {cartItems.length ? (
              cartItems.map(({ product, qty }) => (
                <article className="cart-item" key={product.id}>
                  <img src={product.image || photos[product.category]} alt="" />
                  <div className="cart-info">
                    <strong>{product.name}</strong>
                    <span>
                      {product.unit} · Nu {product.price}
                    </span>
                    <button
                      onClick={() =>
                        updateCart((c) => {
                          const copy = { ...c };
                          delete copy[product.id];
                          return copy;
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                  <div className="quantity">
                    <button
                      onClick={() =>
                        updateCart((c) => ({
                          ...c,
                          [product.id]: Math.max(1, qty - 1)
                        }))
                      }
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span>{qty}</span>
                    <button
                      onClick={() =>
                        updateCart((c) => ({ ...c, [product.id]: Math.min(product.stock, qty + 1) }))
                      }
                      aria-label="Increase quantity"
                      disabled={qty >= product.stock}
                    >
                      +
                    </button>
                  </div>
                  <b>Nu {(product.price ?? 0) * qty}</b>
                </article>
              ))
            ) : (
              <div className="empty-state">
                <h2>Your cart is empty</h2>
                <p>Add essentials to get started.</p>
                <Button onClick={() => go("catalog")}>Browse products</Button>
              </div>
            )}
          </section>
          <aside className="summary">
            <h2>Order summary</h2>
            <div>
              <span>Subtotal</span>
              <b>Nu {subtotal}</b>
            </div>
            <div>
              <span>Total items</span>
              <b>{cartCount}</b>
            </div>
            <div>
              <span>Campus delivery</span>
              <b>{subtotal >= 500 ? "Free" : "Nu 25"}</b>
            </div>
            <hr />
            <div className="total">
              <span>Estimated total</span>
              <b>Nu {clientEstimatedTotal}</b>
            </div>
            <Button onClick={() => go("checkout")} disabled={!cartCount}>
              Proceed to checkout <Icon name="arrow" />
            </Button>
            <Button variant="ghost" onClick={() => go("catalog")}>
              Continue shopping
            </Button>
          </aside>
        </div>
      </main>
    );
  }

  if (page === "checkout") {
    return shell(
      <main className="shell checkout-page">
        <div className="breadcrumbs">
          <button onClick={() => go("cart")}>Cart</button> / Checkout
        </div>
        <h1>Checkout</h1>
        <div className="checkout-layout">
          <div>
            {checkoutError && (
              <div className="form-alert-error" role="alert">{checkoutError}</div>
            )}
            <section className="checkout-section">
              <span>01</span>
              <h2>Customer details</h2>
              <div className="form-grid">
                <Field
                  label="Full name"
                  placeholder="Enter your full name"
                  value={checkoutCustomer.name}
                  onChange={(v) => setCheckoutCustomer({ ...checkoutCustomer, name: v })}
                />
                <Field
                  label="Email"
                  type="email"
                  placeholder="Enter your college email"
                  value={checkoutCustomer.email}
                  onChange={(v) => setCheckoutCustomer({ ...checkoutCustomer, email: v })}
                />
                <Field
                  label="Phone"
                  type="tel"
                  placeholder="Type your phone number"
                  value={checkoutCustomer.phone}
                  onChange={(v) => setCheckoutCustomer({ ...checkoutCustomer, phone: v })}
                />
              </div>
            </section>
            <section className="checkout-section">
              <span>02</span>
              <h2>Delivery details</h2>
              <div className="form-grid">
                <Field
                  label="Campus / Address"
                  placeholder={CAMPUS_ADDRESS}
                  value={checkoutCustomer.address}
                  onChange={(v) => setCheckoutCustomer({ ...checkoutCustomer, address: v })}
                />
                <label className="field">
                  <span>Building / Hostel</span>
                  <select
                    aria-label="Building / Hostel"
                    value={checkoutCustomer.building}
                    onChange={(e) => {
                      const nextBuilding = e.target.value;
                      const nextRooms = getRoomsForBlock(nextBuilding);
                      setCheckoutCustomer({
                        ...checkoutCustomer,
                        building: nextBuilding,
                        room: nextRooms.includes(checkoutCustomer.room)
                          ? checkoutCustomer.room
                          : nextRooms[0]
                      });
                    }}
                  >
                    {HOSTEL_BLOCKS.map((block) => (
                      <option key={block} value={block}>
                        {block}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Room / Floor</span>
                  <select
                    aria-label="Room / Floor"
                    value={checkoutCustomer.room}
                    onChange={(e) => setCheckoutCustomer({ ...checkoutCustomer, room: e.target.value })}
                  >
                    {getRoomsForBlock(checkoutCustomer.building).map((roomOpt) => (
                      <option key={roomOpt} value={roomOpt}>
                        {roomOpt.includes(' - ') ? `(${roomOpt})` : roomOpt}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>
            <section className="checkout-section">
              <span>03</span>
              <h2>Select payment</h2>
              <div className="payment-options">
                <button
                  type="button"
                  className={payment === "QR Payment" ? "active" : ""}
                  onClick={() => setPayment("QR Payment")}
                >
                  <b>QR Payment</b>
                  <small>Scan securely with your banking app</small>
                </button>
                <button
                  type="button"
                  className={payment === "Direct Payment" ? "active" : ""}
                  onClick={() => setPayment("Direct Payment")}
                >
                  <b>Direct Payment</b>
                  <small>Enter your payment amount online</small>
                </button>
              </div>
            </section>
          </div>
          <aside className="summary">
            <h2>Your order</h2>
            {cartItems.map(({ product, qty }) => (
              <div key={product.id}>
                <span>
                  {product.name} × {qty}
                </span>
                <b>Nu {(product.price ?? 0) * qty}</b>
              </div>
            ))}
            <div>
              <span>Delivery</span>
              <b>{subtotal >= 500 ? "Free" : "Nu 25"}</b>
            </div>
            <hr />
            <div className="total">
              <span>Estimated total</span>
              <b>Nu {clientEstimatedTotal}</b>
            </div>
            <Button
              onClick={handlePlaceOrder}
              disabled={checkoutSubmitting || cartItems.length === 0}
            >
              {checkoutSubmitting ? 'Placing order...' : 'Place order & pay'}
            </Button>
            <small>
              By placing this order you agree to the Quick Shop terms. Prices and totals are verified by the server.
            </small>
          </aside>
        </div>
      </main>
    );
  }

  if (page === "qr") {
    const orderNum = currentOrder?.orderNumber || "QS-2026-0148";
    const orderTotal = currentOrder?.total ?? (clientEstimatedTotal || 710);
    const custName = currentOrder?.customer?.name || checkoutCustomer.name;

    return shell(
      <main className="shell payment-page">
        <section className="payment-card">
          <div className="payment-head">
            <span>SECURE QR PAYMENT</span>
            <h1>Scan to pay</h1>
            <p>Order {orderNum} · {custName}</p>
          </div>
          <img className="qr" src={qrCode} alt="Quick Shop payment QR code" />
          <div className="amount">
            <span>Total amount (Server verified)</span>
            <strong>Nu {orderTotal}</strong>
          </div>
          <ol>
            <li>Open your mobile banking app</li>
            <li>Scan the QR code above</li>
            <li>Confirm the exact amount (Nu {orderTotal})</li>
          </ol>
          <div className="payment-status">
            <i /> Waiting for payment confirmation (Pending verification)
          </div>
          <Button
            onClick={() => {
              go("processing");
              setTimeout(() => setPage("success"), 1200);
            }}
          >
            Payment complete
          </Button>
          <Button variant="ghost" onClick={() => go("checkout")}>
            Cancel / Back
          </Button>
        </section>
      </main>
    );
  }

  if (page === "direct") {
    const orderNum = currentOrder?.orderNumber || "QS-2026-0148";
    const orderTotal = currentOrder?.total ?? (clientEstimatedTotal || 710);
    const custName = currentOrder?.customer?.name || checkoutCustomer.name;
    const custEmail = currentOrder?.customer?.email || checkoutCustomer.email;

    return shell(
      <main className="shell payment-page">
        <section className="payment-card wide">
          <div className="payment-head">
            <span>DIRECT PAYMENT</span>
            <h1>Complete payment</h1>
            <p>Your verified student details are filled automatically.</p>
          </div>
          <div className="autofill">
            <div>
              <span>Customer</span>
              <b>{custName}</b>
            </div>
            <div>
              <span>Email</span>
              <b>{custEmail}</b>
            </div>
          </div>
          <Field
            label="Payment amount (Nu)"
            value={orderTotal.toString()}
            type="number"
            disabled
          />
          <div className="secure-note">
            Secure payment · Order {orderNum} · Status: Pending confirmation
          </div>
          <Button
            onClick={() => {
              go("processing");
              setTimeout(() => setPage("success"), 1200);
            }}
          >
            Pay now
          </Button>
          <Button variant="ghost" onClick={() => go("checkout")}>
            Back to checkout
          </Button>
        </section>
      </main>
    );
  }

  if (page === "processing") {
    return (
      <main className="processing-page">
        <div className="spinner" />
        <h1>Processing payment</h1>
        <p>Connecting to banking gateway. Please don’t close this window.</p>
      </main>
    );
  }

  if (page === "success") {
    const orderNum = currentOrder?.orderNumber || "QS-2026-0148";
    const orderTotal = currentOrder?.total ?? (clientEstimatedTotal || 710);
    const custName = currentOrder?.customer?.name || checkoutCustomer.name;
    const custEmail = currentOrder?.customer?.email || checkoutCustomer.email;

    return shell(
      <main className="shell payment-page">
        <section className="payment-card wide success-card">
          <img src={paymentComplete} alt="Payment submitted" />
          <span>ORDER RECEIVED</span>
          <h1>Order placed successfully</h1>
          <p>
            Your order has been recorded in the database and the campus store team has been notified.
            Payment remains pending until confirmed by your banking app.
          </p>
          <div className="receipt-grid">
            <div>
              <span>Amount</span>
              <b>Nu {orderTotal}</b>
            </div>
            <div>
              <span>Customer</span>
              <b>{custName}</b>
            </div>
            <div>
              <span>Email</span>
              <b>{custEmail}</b>
            </div>
            <div>
              <span>Payment status</span>
              <b>{currentOrder?.paymentStatus || 'Pending confirmation'}</b>
            </div>
            <div>
              <span>Order number</span>
              <b>{orderNum}</b>
            </div>
          </div>
          <Button onClick={() => go("confirmation")}>
            View order confirmation <Icon name="arrow" />
          </Button>
        </section>
      </main>
    );
  }

  if (page === "confirmation") {
    const order = currentOrder || {
      orderNumber: "QS-2026-0148",
      paymentMethod: payment,
      total: clientEstimatedTotal || 710,
      customer: checkoutCustomer,
      orderStatus: "Order Placed"
    };

    return shell(
      <main className="shell confirmation-page">
        <div className="success-mark">
          <Icon name="check" />
        </div>
        <span>ORDER CONFIRMED</span>
        <h1>Thanks, {order.customer?.name?.split(' ')[0] || 'Student'}. We’ve got it.</h1>
        <p>
          Order {order.orderNumber} is recorded. We’ll keep you updated as it moves.
        </p>
        <section className="confirmation-card">
          <div>
            <span>Order number</span>
            <b>{order.orderNumber}</b>
          </div>
          <div>
            <span>Payment method</span>
            <b>{order.paymentMethod}</b>
          </div>
          <div>
            <span>Delivery address</span>
            <b>
              {order.customer?.address || CAMPUS_ADDRESS} · {order.customer?.building || 'Block A'}, {order.customer?.room || 'A - 201'}
            </b>
          </div>
          <div>
            <span>Order Status</span>
            <b>{order.orderStatus}</b>
          </div>
          <div>
            <span>Customer</span>
            <b>{order.customer?.name}</b>
          </div>
          <div>
            <span>Total</span>
            <b>Nu {order.total}</b>
          </div>
        </section>
        <div className="confirmation-actions">
          <Button onClick={() => go("tracking")}>Track order</Button>
          <Button variant="secondary" onClick={() => go("history")}>
            View order history
          </Button>
        </div>
      </main>
    );
  }

  if (page === "tracking") {
    const stages = [
      "Order Placed",
      "Payment Confirmed",
      "Preparing",
      "Ready",
      "Out for Delivery",
      "Delivered"
    ];

    const activeOrder = currentOrder || {
      orderNumber: "QS-2026-0148",
      orderStatus: "Order Placed",
      customer: checkoutCustomer
    };

    const reached = Math.max(0, stages.indexOf(activeOrder.orderStatus));

    return shell(
      <main className="shell tracking-page">
        <div className="tracking-head">
          <div>
            <span>ORDER {activeOrder.orderNumber}</span>
            <h1>
              {activeOrder.orderStatus === "Delivered"
                ? "Order delivered"
                : "Your order is on the move"}
            </h1>
            <p>Estimated collection: Today, within 30-45 minutes</p>
          </div>
          <Badge tone={activeOrder.orderStatus === "Delivered" ? "green" : "orange"}>
            {activeOrder.orderStatus}
          </Badge>
        </div>
        <section className="timeline">
          {stages.map((stage, index) => (
            <div
              className={`timeline-step ${index <= reached ? "complete" : "pending"}`}
              key={stage}
            >
              <div className="timeline-marker">
                {index <= reached ? <Icon name="check" /> : index + 1}
              </div>
              <div>
                <b>{stage}</b>
                <span>
                  {index <= reached
                    ? index === reached
                      ? "Current status"
                      : "Completed"
                    : "Not yet completed"}
                </span>
              </div>
            </div>
          ))}
        </section>
        <div className="tracking-grid">
          <section className="panel">
            <h2>Delivery details</h2>
            <p>
              <b>{activeOrder.customer?.name}</b>
              <br />
              {activeOrder.customer?.building || 'Campus hostel'}, {activeOrder.customer?.room || 'Room'}
              <br />
              {activeOrder.customer?.phone}
            </p>
          </section>
          <section className="panel">
            <h2>Need help?</h2>
            <p>Contact the campus store with order {activeOrder.orderNumber}.</p>
            <Button
              variant="secondary"
              onClick={() => showToast("Support desk notified")}
            >
              Contact support
            </Button>
          </section>
        </div>
        <div className="confirmation-actions">
          <Button onClick={() => go("history")}>View order history</Button>
          <Button variant="secondary" onClick={() => go("home")}>
            Continue shopping
          </Button>
        </div>
      </main>
    );
  }

  if (page === "history") {
    const displayOrders = userOrders.length > 0 ? userOrders : (currentOrder ? [currentOrder] : []);

    return shell(
      <main className="shell history-page">
        <div className="catalog-heading">
          <div>
            <span>MY ACCOUNT</span>
            <h1>Order history</h1>
            <p>
              {currentUser
                ? `Welcome back, ${currentUser.name}. Review your active and completed orders.`
                : 'Sign in to access your complete persistent order history.'}
            </p>
          </div>
          <div>
            {!currentUser && (
              <Button variant="secondary" onClick={() => go("login")} style={{ marginRight: '0.5rem' }}>
                Sign in
              </Button>
            )}
            <Button onClick={() => go("catalog")}>Shop again</Button>
          </div>
        </div>
        {ordersLoading ? (
          <div className="empty-state" role="status">
            <div className="spinner" />
            <p>Loading your orders...</p>
          </div>
        ) : displayOrders.length > 0 ? (
          displayOrders.map((ord) => {
            const dateStr = ord.createdAt
              ? new Date(ord.createdAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric"
                })
              : "Today";
            const itemsSummary = Array.isArray(ord.items)
              ? ord.items.map((i) => i.name).join(", ")
              : "Campus essentials";

            return (
              <article className="order-card" key={ord.orderNumber || ord._id}>
                <div>
                  <span>{dateStr}</span>
                  <h2>{ord.orderNumber}</h2>
                  <p>{itemsSummary}</p>
                </div>
                <div>
                  <span>Total</span>
                  <b>Nu {ord.total}</b>
                </div>
                <div>
                  <span>Payment</span>
                  <b>{ord.paymentMethod}</b>
                </div>
                <Badge
                  tone={
                    ord.orderStatus === "Delivered"
                      ? "green"
                      : ord.orderStatus === "Ready"
                      ? "orange"
                      : "orange"
                  }
                >
                  {ord.orderStatus}
                </Badge>
                <div className="order-actions">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setCurrentOrder(ord);
                      go("confirmation");
                    }}
                  >
                    View order
                  </Button>
                  <Button
                    onClick={() => {
                      setCurrentOrder(ord);
                      go("tracking");
                    }}
                  >
                    Track order
                  </Button>
                </div>
              </article>
            );
          })
        ) : (
          <div className="empty-state">
            <h2>No orders yet</h2>
            <p>Explore the catalog and place your first campus order!</p>
            <Button onClick={() => go("catalog")}>Start shopping</Button>
          </div>
        )}
      </main>
    );
  }

  if (page === "profile") {
    const profileOrders = userOrders.length > 0 ? userOrders : (currentOrder ? [currentOrder] : []);
    return shell(
      <ProfilePage
        user={currentUser}
        inventory={inventory}
        cart={cart}
        setCart={updateCart}
        cartItems={cartItems}
        subtotal={subtotal}
        wishlistIds={wishlist}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={add}
        orders={profileOrders}
        ordersLoading={ordersLoading}
        onRefreshOrders={loadUserOrders}
        onSaveProfile={handleSaveProfile}
        onChangePassword={handleChangePassword}
        onLogout={handleLogout}
        onOpenProduct={openProduct}
        onViewOrder={(ord) => {
          setCurrentOrder(ord);
          go("confirmation");
        }}
        onTrackOrder={(ord) => {
          setCurrentOrder(ord);
          go("tracking");
        }}
        go={go}
        showToast={showToast}
      />
    );
  }

  return null;
};

export default App;
