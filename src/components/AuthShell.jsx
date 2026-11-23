import React from 'react';
// import logo from '../assets/monotonic-logo.png';
import Logo from './Logo';

function AuthShell({
  title,
  subtitle,
  children,
  go
}) {
  return <main className="auth-page">
      <section className="auth-brand">
        <Logo onClick={() => go("home")} />
        <h1>Everything you need, between classes.</h1>
        <p>Fast, convenient shopping built for campus life.</p>
      </section>
      <section className="auth-card">
        <div className="auth-logo">
          <Logo onClick={() => go("home")} />
        </div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
        {children}
      </section>
    </main>;
}

export default AuthShell;
