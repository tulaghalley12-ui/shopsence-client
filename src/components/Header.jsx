import React from 'react';
import { categories } from '../data';
import Icon from './Icon';
import Logo from './Logo';

function Header({
  go,
  cartCount,
  search,
  setSearch,
  selectCategory
}) {
  return <header>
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
    onClick={() => go("history")}
    aria-label="Account"
  >
          <Icon name="user" />
        </button>
      </div>
      <nav className="nav shell">
        <button
    onClick={() => {
      selectCategory(null);
      go("home");
    }}
  >
          Home
        </button>
        {categories.map((category) => <button
    key={category}
    onClick={() => {
      selectCategory(category);
      go("catalog");
    }}
  >
            {category.replace(" & Instant", "")}
          </button>)}
      </nav>
    </header>;
}

export default Header;
