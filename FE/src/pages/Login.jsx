import { useState } from 'react';
import { authApi } from '../api';
import toast from 'react-hot-toast';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.login({ username, password });
      localStorage.setItem('sg_token', res.data.token);
      toast.success('Welcome back, Admin!');
      onLogin();
    } catch (err) {
      toast.error(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh',
      background: 'radial-gradient(circle at 50% 50%, #1e2233 0%, #0f121b 100%)'
    }}>
      <div className="card" style={{ width: 400, padding: 32, textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>🛍️</div>
        <h2 style={{ marginBottom: 8 }}>SmartGadget Admin</h2>
        <p style={{ color: 'var(--text-dim)', marginBottom: 24, fontSize: 13 }}>Sign in to access the marketplace dashboard</p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ textAlign: 'left' }}>
            <label>Username</label>
            <input 
              required 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              placeholder="Enter admin username" 
            />
          </div>
          <div className="form-group" style={{ textAlign: 'left' }}>
            <label>Password</label>
            <input 
              required 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="Enter password" 
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: 8, padding: 12 }}>
            {loading ? 'Authenticating...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
