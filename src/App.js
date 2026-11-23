import React, { useMemo, useState } from 'react';
import { categories, photos, inventory } from './data';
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

const App = () => {
  const [page, setPage] = useState("home");
  const [selected, setSelected] = useState(inventory[19]);
  const [category, setCategory] = useState(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [availability, setAvailability] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [cart, setCart] = useState({});
  const [detailQty, setDetailQty] = useState(1);
  const [payment, setPayment] = useState(
    "QR Payment"
  );
  const [formError, setFormError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [adminOrderStatus, setAdminOrderStatus] = useState("Preparing");
  const [editingNew, setEditingNew] = useState(false);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  const go = (target) => {
    setPage(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartItems = inventory.filter((p) => cart[p.id]).map((product) => ({ product, qty: cart[product.id] }));
  const total = cartItems.reduce(
    (sum, item) => sum + (item.product.price ?? 0) * item.qty,
    0
  );
  const add = (product, qty = 1) => {
    setCart((current) => ({
      ...current,
      [product.id]: (current[product.id] ?? 0) + qty
    }));
    setToast(`${product.name} added to cart`);
    setTimeout(() => setToast(""), 2200);
  };
  const products = useMemo(() => {
    let result = inventory.filter(
      (product) => (!category || product.category === category) && `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(search.toLowerCase())
    );
    if (availability === "stock") result = result.filter((p) => p.stock > 0);
    if (availability === "out") result = result.filter((p) => p.stock === 0);
    if (minPrice)
      result = result.filter((p) => (p.price ?? 0) >= Number(minPrice));
    if (maxPrice)
      result = result.filter((p) => (p.price ?? Infinity) <= Number(maxPrice));
    return [...result].sort(
      (a, b) => sort === "low" ? (a.price ?? Infinity) - (b.price ?? Infinity) : sort === "high" ? (b.price ?? -1) - (a.price ?? -1) : sort === "az" ? a.name.localeCompare(b.name) : sort === "za" ? b.name.localeCompare(a.name) : a.id - b.id
    );
  }, [category, search, availability, minPrice, maxPrice, sort]);
  const shell = (content) => <>
      <Header
    go={go}
    cartCount={cartCount}
    search={search}
    setSearch={setSearch}
    selectCategory={setCategory}
  />
      {content}
      <Footer go={go} />
    </>;
  const openProduct = (product) => {
    setSelected(product);
    setDetailQty(1);
    go("product");
  };
  if (page === "register")
    return <AuthShell
      title="Create your student account"
      subtitle="Join Quick Shop in less than a minute."
      go={go}
    >
        <form
      onSubmit={(e) => {
        e.preventDefault();
        setFormError(false);
        go("verify");
      }}
      className="form-stack"
    >
          <Field label="Full name" placeholder="Karma Dorji" />
          <Field
      label="College email"
      placeholder="karma@college.edu.bt"
      type="email"
    />
          <Field
      label="Strong password"
      placeholder="At least 8 characters"
      type={showPassword ? "text" : "password"}
    />
          <Field
      label="Confirm password"
      placeholder="Repeat password"
      type={showPassword ? "text" : "password"}
      error={formError ? "Passwords must match" : void 0}
    />
          <label className="check">
            <input
      type="checkbox"
      checked={showPassword}
      onChange={() => setShowPassword(!showPassword)}
    />{" "}
            Show password
          </label>
          <Button type="submit">
            Create account <Icon name="arrow" />
          </Button>
          <p className="form-link">
            Already have an account?{" "}
            <button type="button" onClick={() => go("login")}>
              Login
            </button>
          </p>
        </form>
      </AuthShell>;
  if (page === "verify")
    return <AuthShell
      title="Check your inbox"
      subtitle="We sent a verification link to karma@college.edu.bt"
      go={go}
    >
        <div className="success-mark">
          <Icon name="check" />
        </div>
        <p className="center-copy">
          Your email has been verified successfully. Your Quick Shop account is
          ready.
        </p>
        <Button onClick={() => go("login")}>Continue to login</Button>
      </AuthShell>;
  if (page === "login")
    return <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue shopping."
      go={go}
    >
        <form
      onSubmit={(e) => {
        e.preventDefault();
        if (formError) return;
        go("home");
      }}
      className="form-stack"
    >
          <Field
      label="Email"
      placeholder="you@college.edu.bt"
      type="email"
      error={formError ? "Enter a valid college email" : void 0}
    />
          <Field
      label="Password"
      placeholder="Enter your password"
      type={showPassword ? "text" : "password"}
      error={formError ? "Incorrect password. Try again." : void 0}
    />
          <div className="form-row">
            <label className="check">
              <input type="checkbox" /> Remember me
            </label>
            <button
      type="button"
      className="text-link"
      onClick={() => go("reset")}
    >
              Forgot password?
            </button>
          </div>
          <Button type="submit">Login</Button>
          <button
      type="button"
      className="demo-error"
      onClick={() => setFormError(!formError)}
    >
            Preview validation states
          </button>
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
      </AuthShell>;
  if (page === "reset")
    return <AuthShell
      title="Reset password"
      subtitle="We’ll send a secure reset link to your email."
      go={go}
    >
        <div className="form-stack">
          <Field
      label="College email"
      placeholder="you@college.edu.bt"
      type="email"
    />
          <Button onClick={() => go("login")}>Send reset link</Button>
          <Button variant="ghost" onClick={() => go("login")}>
            Back to login
          </Button>
        </div>
      </AuthShell>;
  if (page === "admin-login")
    return <AuthShell
      title="Admin portal"
      subtitle="Authorized staff access only."
      go={go}
    >
        <form
      className="form-stack"
      onSubmit={(e) => {
        e.preventDefault();
        go("admin-dashboard");
      }}
    >
          <Field label="Email or username" placeholder="admin@quickshop.bt" />
          <Field
      label="Password"
      type={showPassword ? "text" : "password"}
      placeholder="Enter password"
    />
          <label className="check">
            <input
      type="checkbox"
      checked={showPassword}
      onChange={() => setShowPassword(!showPassword)}
    />{" "}
            Show password
          </label>
          <Button type="submit">Login to dashboard</Button>
          <button
      type="button"
      className="text-link"
      onClick={() => go("reset")}
    >
            Forgot password?
          </button>
        </form>
      </AuthShell>;
  if (page.startsWith("admin-")) {
    const adminContent = (() => {
      if (page === "admin-dashboard")
        return <>
            <div className="admin-heading">
              <div>
                <span>OVERVIEW</span>
                <h1>Good morning, Admin</h1>
                <p>Here’s what’s happening at Quick Shop today.</p>
              </div>
              <Button
          onClick={() => {
            setEditingNew(true);
            go("admin-product-form");
          }}
        >
                + Add product
              </Button>
            </div>
            <div className="stat-grid">
              {[
          ["Total products", inventory.length],
          ["Total categories", 7],
          ["Total orders", 148],
          ["Pending orders", 12],
          ["Completed orders", 136],
          ["Inventory items", inventory.reduce((n, p) => n + p.stock, 0)],
          [
            "Low stock items",
            inventory.filter((p) => p.stock < 10).length
          ],
          ["Revenue", "Nu 42,680"]
        ].map(([label, value], i) => <article className="stat-card" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                  <i className={i === 3 || i === 6 ? "warning" : ""}>
                    {i === 7 ? "+12.5% this month" : "Updated today"}
                  </i>
                </article>)}
            </div>
            <div className="dashboard-grid">
              <section className="panel">
                <div className="panel-title">
                  <h2>Recent orders</h2>
                  <button onClick={() => go("admin-orders")}>View all</button>
                </div>
                <OrderTable compact status={adminOrderStatus} />
              </section>
              <section className="panel">
                <div className="panel-title">
                  <h2>Low stock</h2>
                  <button onClick={() => go("admin-inventory")}>Manage</button>
                </div>
                {inventory.filter((p) => p.stock < 8).slice(0, 5).map((p) => <div className="mini-row" key={p.id}>
                      <div>
                        <strong>{p.name}</strong>
                        <span>{p.category}</span>
                      </div>
                      <Badge tone={p.stock === 0 ? "red" : "orange"}>
                        {p.stock} left
                      </Badge>
                    </div>)}
              </section>
            </div>
          </>;
      if (page === "admin-products")
        return <AdminTablePage
          title="Products"
          subtitle={`${inventory.length} products across 7 categories`}
          action={<Button
            onClick={() => {
              setEditingNew(true);
              go("admin-product-form");
            }}
          >
                + Add product
              </Button>}
        >
            <div className="table-tools">
              <Field
          label="Search products"
          placeholder="Search by name or brand"
        />
              <select>
                <option>All categories</option>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="data-table product-admin">
              <div className="table-head">
                <span>Product</span>
                <span>Category</span>
                <span>Price</span>
                <span>Stock</span>
                <span>Actions</span>
              </div>
              {inventory.map((p) => <div className="table-row" key={p.id}>
                  <span className="product-cell">
                    <img src={p.image} alt="" />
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
            go("admin-product-form");
          }}
        >
                      Edit
                    </button>
                    <button onClick={() => setModal(p.name)}>Delete</button>
                  </span>
                </div>)}
            </div>
          </AdminTablePage>;
      if (page === "admin-prices")
        return <AdminTablePage
          title="Price management"
          subtitle="Review and update customer-facing prices."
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
              {inventory.map((p) => <div className="table-row" key={p.id}>
                  <span>
                    <b>{p.name}</b>
                  </span>
                  <span>{p.category}</span>
                  <span>{p.price === null ? "Not set" : `Nu ${p.price}`}</span>
                  <span>{p.unit}</span>
                  <span>
                    <input
          defaultValue={p.price ?? ""}
          placeholder="Set price"
        />
                  </span>
                  <span>
                    <button onClick={() => setToast(`${p.name} price saved`)}>
                      Save
                    </button>
                  </span>
                </div>)}
            </div>
          </AdminTablePage>;
      if (page === "admin-inventory")
        return <AdminTablePage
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
              {inventory.map((p) => <div className="table-row" key={p.id}>
                  <span>
                    <b>{p.name}</b>
                  </span>
                  <span>{p.category}</span>
                  <span>{p.stock}</span>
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
                    <button onClick={() => setToast(`${p.name} stock updated`)}>
                      Update
                    </button>
                  </span>
                </div>)}
            </div>
          </AdminTablePage>;
      if (page === "admin-orders")
        return <AdminTablePage
          title="Orders"
          subtitle="Process and fulfill student orders."
        >
            <OrderTable
          status={adminOrderStatus}
          onStatus={(value) => {
            setAdminOrderStatus(value);
            setToast(`Order QS-2026-0148 updated to ${value}`);
          }}
        />
          </AdminTablePage>;
      if (page === "admin-categories")
        return <AdminTablePage
          title="Categories"
          subtitle="Organize the Quick Shop catalog."
          action={<Button onClick={() => setToast("New category form opened")}>
                + Add category
              </Button>}
        >
            <div className="category-admin">
              {categories.map((c, i) => <article key={c}>
                  <div
          className="category-thumb"
          style={{ backgroundImage: `url("${photos[c]}")` }}
        />
                  <div>
                    <strong>{c}</strong>
                    <span>
                      {inventory.filter((p) => p.category === c).length}{" "}
                      products
                    </span>
                  </div>
                  <button onClick={() => setToast(`${c} ready to edit`)}>
                    Edit
                  </button>
                  <button onClick={() => setModal(c)}>Delete</button>
                </article>)}
            </div>
          </AdminTablePage>;
      return <AdminTablePage
        title={editingNew ? "Add product" : "Edit product"}
        subtitle="Keep product details accurate and customer-ready."
      >
          <form
        className="product-form"
        onSubmit={(e) => {
          e.preventDefault();
          setToast("Product saved successfully");
          go("admin-products");
        }}
      >
            <Field
        label="Product name"
        value={editingNew ? "" : selected.name}
      />
            <Field label="Brand" value={editingNew ? "" : selected.brand} />
            <label className="field">
              <span>Category</span>
              <select
        defaultValue={editingNew ? categories[0] : selected.category}
      >
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <Field
        label="Price (Nu)"
        value={editingNew ? "" : selected.price?.toString()}
        type="number"
      />
            <Field
        label="Unit / size"
        value={editingNew ? "" : selected.unit}
      />
            <Field
        label="Stock quantity"
        value={editingNew ? "" : selected.stock.toString()}
        type="number"
      />
            <Field
        label="Product image"
        placeholder="Upload image or paste URL"
      />
            <label className="field full">
              <span>Description</span>
              <textarea
        defaultValue={editingNew ? "" : `Fresh, quality ${selected.name} selected for the Quick Shop campus community.`}
      />
            </label>
            <div className="form-actions full">
              <Button variant="secondary" onClick={() => go("admin-products")}>
                Cancel
              </Button>
              <Button type="submit">Save product</Button>
            </div>
          </form>
        </AdminTablePage>;
    })();
    return <div className="admin-layout">
        <AdminSidebar page={page} go={go} />
        <main className="admin-main">{adminContent}</main>
        {toast && <div className="toast">{toast}</div>}
        {modal && <Modal
      title="Delete item?"
      text={`Are you sure you want to delete ${modal}? This action cannot be undone.`}
      close={() => setModal(null)}
      confirm={() => {
        setToast(`${modal} deleted`);
        setModal(null);
      }}
    />}
      </div>;
  }
  if (page === "home")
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
                  <strong>120+</strong>
                  <span>Campus essentials</span>
                </div>
                <div>
                  <strong>7</strong>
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
            {categories.map((c) => <button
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
              </button>)}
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
            {inventory.filter((p) => [6, 20, 28, 44, 62, 89, 106, 111].includes(p.id)).map((p) => <ProductCard
        key={p.id}
        product={p}
        open={() => openProduct(p)}
        add={() => add(p)}
      />)}
          </div>
        </section>
        <section className="shell campus-banner">
          <div>
            <span>QUICK SHOP PROMISE</span>
            <h2>Built for your campus rhythm.</h2>
            <p>Order between classes. Pay your way. Track every step.</p>
          </div>
          <Button variant="secondary" onClick={() => go("register")}>
            Create student account
          </Button>
        </section>
      </main>
    );
  if (page === "catalog")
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
          <button className="mobile-filter">Filters</button>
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
              {categories.map((c) => <button
        className={category === c ? "active" : ""}
        key={c}
        onClick={() => setCategory(c)}
      >
                  {c}
                </button>)}
            </div>
            <div>
              <strong>Price range</strong>
              <div className="price-fields">
                <input
        value={minPrice}
        onChange={(e) => setMinPrice(e.target.value)}
        placeholder="Min"
        type="number"
      />
                <input
        value={maxPrice}
        onChange={(e) => setMaxPrice(e.target.value)}
        placeholder="Max"
        type="number"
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
        }}
      >
              Clear filters
            </Button>
          </aside>
          <section className="catalog-results">
            <div className="results-tools">
              <span>Showing {products.length} results</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">Featured</option>
                <option value="low">Price: Low → High</option>
                <option value="high">Price: High → Low</option>
                <option value="az">Name: A → Z</option>
                <option value="za">Name: Z → A</option>
              </select>
            </div>
            {products.length ? <div className="product-grid">
                {products.map((p) => <ProductCard
        key={p.id}
        product={p}
        open={() => openProduct(p)}
        add={() => add(p)}
      />)}
              </div> : <div className="empty-state">
                <h2>No products found</h2>
                <p>Try changing your search or filters.</p>
                <Button
        onClick={() => {
          setSearch("");
          setCategory(null);
        }}
      >
                  Clear search
                </Button>
              </div>}
          </section>
        </div>
      </main>
    );
  if (page === "product")
    return shell(
      <main className="shell product-page">
        <div className="breadcrumbs">
          <button onClick={() => go("catalog")}>Products</button> /{" "}
          {selected.category} / {selected.name}
        </div>
        <section className="product-detail">
          <div className="detail-image">
            <img src={selected.image} alt={selected.name} />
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
              {selected.stock > 0 ? `In stock \xB7 ${selected.stock} available` : "Out of stock"}
            </Badge>
            <p>
              Fresh, reliable and selected for the Quick Shop campus community.
              Conveniently packed and ready for collection or delivery.
            </p>
            <div className="purchase-row">
              <div className="quantity">
                <button
        onClick={() => setDetailQty(Math.max(1, detailQty - 1))}
      >
                  −
                </button>
                <span>{detailQty}</span>
                <button onClick={() => setDetailQty(detailQty + 1)}>+</button>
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
            {inventory.filter(
        (p) => p.category === selected.category && p.id !== selected.id
      ).slice(0, 4).map((p) => <ProductCard
        key={p.id}
        product={p}
        open={() => openProduct(p)}
        add={() => add(p)}
      />)}
          </div>
        </section>
      </main>
    );
  if (page === "cart")
    return shell(
      <main className="shell cart-page">
        <div className="breadcrumbs">
          <button onClick={() => go("home")}>Home</button> / Your cart
        </div>
        <h1>Your cart</h1>
        <div className="cart-layout">
          <section className="cart-items">
            {cartItems.length ? cartItems.map(({ product, qty }) => <article className="cart-item" key={product.id}>
                  <img src={product.image} alt="" />
                  <div className="cart-info">
                    <strong>{product.name}</strong>
                    <span>
                      {product.unit} · Nu {product.price}
                    </span>
                    <button
        onClick={() => setCart((c) => {
          const copy = { ...c };
          delete copy[product.id];
          return copy;
        })}
      >
                      Remove
                    </button>
                  </div>
                  <div className="quantity">
                    <button
        onClick={() => setCart((c) => ({
          ...c,
          [product.id]: Math.max(1, qty - 1)
        }))}
      >
                      −
                    </button>
                    <span>{qty}</span>
                    <button
        onClick={() => setCart((c) => ({ ...c, [product.id]: qty + 1 }))}
      >
                      +
                    </button>
                  </div>
                  <b>Nu {(product.price ?? 0) * qty}</b>
                </article>) : <div className="empty-state">
                <h2>Your cart is empty</h2>
                <p>Add essentials to get started.</p>
                <Button onClick={() => go("catalog")}>Browse products</Button>
              </div>}
          </section>
          <aside className="summary">
            <h2>Order summary</h2>
            <div>
              <span>Subtotal</span>
              <b>Nu {total}</b>
            </div>
            <div>
              <span>Total items</span>
              <b>{cartCount}</b>
            </div>
            <div>
              <span>Campus delivery</span>
              <b>{total >= 500 ? "Free" : "Nu 25"}</b>
            </div>
            <hr />
            <div className="total">
              <span>Total amount</span>
              <b>Nu {total + (total && total < 500 ? 25 : 0)}</b>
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
  if (page === "checkout")
    return shell(
      <main className="shell checkout-page">
        <div className="breadcrumbs">
          <button onClick={() => go("cart")}>Cart</button> / Checkout
        </div>
        <h1>Checkout</h1>
        <div className="checkout-layout">
          <div>
            <section className="checkout-section">
              <span>01</span>
              <h2>Customer details</h2>
              <div className="form-grid">
                <Field label="Full name" value="Karma Dorji" />
                <Field label="Email" value="karma@college.edu.bt" />
                <Field label="Phone" value="+975 17 456 789" />
              </div>
            </section>
            <section className="checkout-section">
              <span>02</span>
              <h2>Delivery details</h2>
              <div className="form-grid">
                <Field label="Address" value="Royal University Campus" />
                <Field label="Building / Hostel" value="Hostel Block B" />
                <Field label="Room" value="B-204" />
                <Field label="Contact number" value="+975 17 456 789" />
              </div>
            </section>
            <section className="checkout-section">
              <span>03</span>
              <h2>Select payment</h2>
              <div className="payment-options">
                <button
        className={payment === "QR Payment" ? "active" : ""}
        onClick={() => setPayment("QR Payment")}
      >
                  <b>QR Payment</b>
                  <small>Scan securely with your banking app</small>
                </button>
                <button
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
            {cartItems.map(({ product, qty }) => <div key={product.id}>
                <span>
                  {product.name} × {qty}
                </span>
                <b>Nu {(product.price ?? 0) * qty}</b>
              </div>)}
            <hr />
            <div className="total">
              <span>Total</span>
              <b>Nu {total + (total && total < 500 ? 25 : 0)}</b>
            </div>
            <Button
        onClick={() => go(payment === "QR Payment" ? "qr" : "direct")}
      >
              Continue to payment
            </Button>
            <small>
              By placing this order you agree to the Quick Shop terms.
            </small>
          </aside>
        </div>
      </main>
    );
  if (page === "qr")
    return shell(
      <main className="shell payment-page">
        <section className="payment-card">
          <div className="payment-head">
            <span>SECURE QR PAYMENT</span>
            <h1>Scan to pay</h1>
            <p>Order QS-2026-0148 · Karma Dorji</p>
          </div>
          <img className="qr" src={qrCode} alt="Quick Shop payment QR code" />
          <div className="amount">
            <span>Total amount</span>
            <strong>Nu {total || 710}</strong>
          </div>
          <ol>
            <li>Open your mobile banking app</li>
            <li>Scan the QR code above</li>
            <li>Confirm the exact amount</li>
          </ol>
          <div className="payment-status">
            <i /> Waiting for payment confirmation
          </div>
          <Button onClick={() => go("success")}>Payment complete</Button>
          <Button variant="ghost" onClick={() => go("checkout")}>
            Cancel / Back
          </Button>
        </section>
      </main>
    );
  if (page === "direct")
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
              <b>Karma Dorji</b>
            </div>
            <div>
              <span>Email</span>
              <b>karma@college.edu.bt</b>
            </div>
          </div>
          <Field
        label="Payment amount (Nu)"
        value={(total || 710).toString()}
        type="number"
      />
          <div className="secure-note">Secure payment · Order QS-2026-0148</div>
          <Button
        onClick={() => {
          go("processing");
          setTimeout(() => setPage("success"), 1300);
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
  if (page === "processing")
    return <main className="processing-page">
        <div className="spinner" />
        <h1>Processing payment</h1>
        <p>Please don’t close this window.</p>
      </main>;
  if (page === "success")
    return shell(
      <main className="shell payment-page">
        <section className="payment-card wide success-card">
          <img src={paymentComplete} alt="Payment completed" />
          <span>PAYMENT CONFIRMED</span>
          <h1>Payment successful</h1>
          <p>Your order is confirmed and the team has been notified.</p>
          <div className="receipt-grid">
            <div>
              <span>Amount paid</span>
              <b>Nu {total || 710}</b>
            </div>
            <div>
              <span>Customer</span>
              <b>Karma Dorji</b>
            </div>
            <div>
              <span>Email</span>
              <b>karma@college.edu.bt</b>
            </div>
            <div>
              <span>Transaction ID</span>
              <b>TXN-9812-5540</b>
            </div>
            <div>
              <span>Order number</span>
              <b>QS-2026-0148</b>
            </div>
          </div>
          <Button onClick={() => go("confirmation")}>
            View order confirmation <Icon name="arrow" />
          </Button>
        </section>
      </main>
    );
  if (page === "confirmation")
    return shell(
      <main className="shell confirmation-page">
        <div className="success-mark">
          <Icon name="check" />
        </div>
        <span>ORDER CONFIRMED</span>
        <h1>Thanks, Karma. We’ve got it.</h1>
        <p>
          Order QS-2026-0148 is confirmed. We’ll keep you updated as it moves.
        </p>
        <section className="confirmation-card">
          <div>
            <span>Order number</span>
            <b>QS-2026-0148</b>
          </div>
          <div>
            <span>Payment method</span>
            <b>{payment}</b>
          </div>
          <div>
            <span>Delivery address</span>
            <b>Hostel Block B, Room B-204</b>
          </div>
          <div>
            <span>Estimated collection</span>
            <b>Today, 4:30–5:00 PM</b>
          </div>
          <div>
            <span>Customer</span>
            <b>Karma Dorji</b>
          </div>
          <div>
            <span>Total</span>
            <b>Nu {total || 710}</b>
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
  if (page === "tracking") {
    const stages = [
      "Order Placed",
      "Payment Confirmed",
      "Preparing",
      "Ready",
      "Out for Delivery",
      "Delivered"
    ];
    const reached = Math.max(2, stages.indexOf(adminOrderStatus));
    return shell(
      <main className="shell tracking-page">
        <div className="tracking-head">
          <div>
            <span>ORDER QS-2026-0148</span>
            <h1>
              {adminOrderStatus === "Delivered" ? "Order received" : "Your order is on the move"}
            </h1>
            <p>Estimated collection: Today, 4:30–5:00 PM</p>
          </div>
          <Badge tone={adminOrderStatus === "Delivered" ? "green" : "orange"}>
            {adminOrderStatus}
          </Badge>
        </div>
        <section className="timeline">
          {stages.map((stage, index) => <div
        className={`timeline-step ${index <= reached ? "complete" : "pending"}`}
        key={stage}
      >
              <div className="timeline-marker">
                {index <= reached ? <Icon name="check" /> : index + 1}
              </div>
              <div>
                <b>{stage}</b>
                <span>
                  {index <= reached ? index === reached ? "Current status" : "Completed" : "Not yet completed"}
                </span>
              </div>
            </div>)}
        </section>
        <div className="tracking-grid">
          <section className="panel">
            <h2>Delivery details</h2>
            <p>
              <b>Karma Dorji</b>
              <br />
              Hostel Block B, Room B-204
              <br />
              +975 17 456 789
            </p>
          </section>
          <section className="panel">
            <h2>Need help?</h2>
            <p>Contact the campus store with your order number.</p>
            <Button
        variant="secondary"
        onClick={() => setToast("Support request sent")}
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
  if (page === "history")
    return shell(
      <main className="shell history-page">
        <div className="catalog-heading">
          <div>
            <span>MY ACCOUNT</span>
            <h1>Order history</h1>
            <p>Track current orders and review previous purchases.</p>
          </div>
          <Button onClick={() => go("catalog")}>Shop again</Button>
        </div>
        {[
        [
          "QS-2026-0148",
          "Today, 2:14 PM",
          adminOrderStatus,
          total || 710,
          payment
        ],
        ["QS-2026-0126", "18 Jan 2026", "Delivered", 485, "QR Payment"],
        ["QS-2025-0981", "12 Dec 2025", "Ready", 320, "Direct Payment"]
      ].map(([id, date, status, amount, method], index) => <article className="order-card" key={String(id)}>
            <div>
              <span>{date}</span>
              <h2>{id}</h2>
              <p>
                {index === 0 ? "Amul Butter, Atta, Ocean Gel Pen" : index === 1 ? "Wai Wai, Coke 600ml, Notebook" : "Rice, Masoor Dal"}
              </p>
            </div>
            <div>
              <span>Total</span>
              <b>Nu {amount}</b>
            </div>
            <div>
              <span>Payment</span>
              <b>{method}</b>
            </div>
            <Badge
        tone={status === "Delivered" ? "green" : status === "Ready" ? "orange" : "red"}
      >
              {status}
            </Badge>
            <div className="order-actions">
              <Button variant="secondary" onClick={() => go("confirmation")}>
                View order
              </Button>
              <Button onClick={() => go("tracking")}>Track order</Button>
            </div>
          </article>)}
      </main>
    );
  return null;
};

export default App;
