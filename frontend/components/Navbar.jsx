import React from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', backgroundColor: '#0052CC', color: 'white' }}>
      <div>
        <h2>CorretorPro Infinity</h2>
      </div>
      <div>
        {user ? (
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <span>Bem-vindo, {user.name}!</span>
            <button onClick={logout} style={{ padding: '8px 16px', backgroundColor: '#ff6b6b', border: 'none', color: 'white', cursor: 'pointer', borderRadius: '4px' }}>
              Logout
            </button>
          </div>
        ) : null}
      </div>
    </nav>
  );
};

export default Navbar;
