import React from 'react';
import { categories } from '../data';
import Icon from './Icon';
import Logo from './Logo';

function Header({
  go,
  cartCount,
  search,
  setSearch,
  selectCategory,
  user,
  onLogout
}) {
  return (
    <header>
      <div className="announcement">
        Free campus delivery on orders over Nu 500{" "}
        <span>Shop smart. Study better.</span>
      </div>
      <div className="header-main shell">
        <Logo onClick={() => go("home")} />
        <div className="search-wrap">
          <Icon name="search" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && go("catalog")}
            placeholder="Search products, brands and categories"
            aria-label="Search products"
          />
        </div>
        <button
          className="icon-button"
          onClick={() => go("cart")}
          aria-label="Cart"
        >
          <Icon name="cart" />
          {cartCount > 0 && <b>{cartCount}</b>}
        </button>
        <button
          className="icon-button"
          onClick={() => {
            if (user) {
              go("profile");
            } else {
              go("login");
            }
          }}
          aria-label={user ? `Account (${user.name})` : "Login / Account"}
          title={user ? `${user.name} — Open profile` : "Sign in"}
        >
          {user?.profilePicture ? (
            <img
              src={user.profilePicture}
              alt={user.name}
              className="header-avatar"
            />
          ) : (
            <Icon name="user" />
          )}
        </button>
        {!user ? (
          <button
            className="header-login-btn"
            onClick={() => go("login")}
          >
            Login
          </button>
        ) : (
          <div className="auth-user-bar">
            <button onClick={() => go("profile")} className="auth-profile-link">
              Hi, {user.name.split(' ')[0]}
            </button>
            <button onClick={() => go("profile")}>Profile</button>
            <button onClick={onLogout} aria-label="Sign out">Logout</button>
          </div>
        )}
      </div>
      <nav className="nav shell" aria-label="Category navigation">
        <button
          onClick={() => {
            selectCategory(null);
            go("home");
          }}
        >
          Home
        </button>
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => {
              selectCategory(category);
              go("catalog");
            }}
          >
            {category.replace(" & Instant", "")}
          </button>
        ))}
        {user && user.role === 'admin' && (
          <button
            style={{ fontWeight: 600, color: '#e65100' }}
            onClick={() => go("admin-dashboard")}
          >
            Admin Panel
          </button>
        )}
      </nav>
    </header>
  );
}

export default Header;
