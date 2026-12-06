import React from 'react';
import Logo from './Logo';

function Footer({ go }) {
  return <footer>
      <div className="shell footer-grid">
        <div>
          <Logo onClick={() => go("home")} />
          <p>Your campus essentials, ready when you are.</p>
        </div>
        <div>
          <strong>Shop</strong>
          <button onClick={() => go("catalog")}>All products</button>
          <button onClick={() => go("history")}>Order history</button>
          <button onClick={() => go("profile")}>My profile</button>
        </div>
        <div>
          <strong>Support</strong>
          <button onClick={() => go("tracking")}>Track order</button>
          <button onClick={() => go("login")}>Student login</button>
        </div>
        <div>
          <strong>Staff</strong>
          <button onClick={() => go("admin-login")}>Admin portal</button>
        </div>
      </div>
      <div className="shell footer-bottom">
        © 2026 Quick Shop · College convenience store
      </div>
    </footer>;
}

export default Footer;
