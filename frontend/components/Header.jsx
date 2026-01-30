import React from 'react';

function Header() {
  return (
    <header style={{
      backgroundColor: '#1e3a8a',
      color: 'white',
      padding: '1rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <h1>CorretorPro Infinity</h1>
      <nav>
        <a href="/" style={{ color: 'white', marginRight: '1rem', textDecoration: 'none' }}>Home</a>
        <a href="/dashboard" style={{ color: 'white', marginRight: '1rem', textDecoration: 'none' }}>Dashboard</a>
        <a href="/login" style={{ color: 'white', textDecoration: 'none' }}>Login</a>
      </nav>
    </header>
  );
}

export default Header;
