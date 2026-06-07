import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosConfig';

const NAV_LINKS = {
  EMPLOYEE: [{ to: '/dashboard', label: 'My Requests' }, { to: '/bills/new', label: 'New Bill' }],
  MANAGER: [{ to: '/manager', label: 'Team Approvals' }],
  FINANCE_MANAGER: [{ to: '/finance', label: 'Finance Queue' }],
  ADMIN: [{ to: '/admin', label: 'User Management' }],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await api.post('/auth/logout').catch(() => {});
    logout();
    navigate('/login');
  };

  return (
    <nav style={{ background:'#001529', padding:'0 24px', display:'flex', alignItems:'center', justifyContent:'space-between', height:'56px', position:'sticky', top:0, zIndex:100 }}>
      <div style={{ display:'flex', alignItems:'center', gap:'24px' }}>
        <span style={{ color:'#fff', fontWeight:700, fontSize:'18px' }}>ReimburseApp</span>
        {user && (NAV_LINKS[user.role] || []).map(l => (
          <Link key={l.to} to={l.to} style={{ color:'#a0c4ff', textDecoration:'none', fontSize:'14px' }}>{l.label}</Link>
        ))}
      </div>
      {user && (
        <div style={{ display:'flex', alignItems:'center', gap:'16px' }}>
          <span style={{ color:'#8a9bb0', fontSize:'13px' }}>{user.name} · {user.role}</span>
          <button onClick={handleLogout} style={{ background:'transparent', border:'1px solid #4a5568', color:'#8a9bb0', padding:'4px 14px', borderRadius:'4px', cursor:'pointer', fontSize:'13px' }}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
