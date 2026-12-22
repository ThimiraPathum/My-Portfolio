import { errorMessage } from '../../api/errors';
import { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiArrowLeft, FiShield } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { forgotPassword } from '../../api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address.');
      return;
    }
    
    setLoading(true);
    try {
      await forgotPassword(email);
      toast.success('If that address belongs to an admin, a reset link is on its way.');
      navigate('/admin/login');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 sm:px-6" style={{ background: 'var(--bg-primary)' }}>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-lg mb-4"
            style={{ background: 'var(--tint-strong)', border: '1px solid var(--border)' }}>
            <FiShield style={{ color: 'var(--accent-secondary)' }} size={24} />
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Reset Password</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Enter email to receive reset link</p>
        </div>

        <div className="rounded-lg border border-line bg-card p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="forgot-email" className="block text-sm font-semibold mb-1.5">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2" size={15} style={{ color: 'var(--text-secondary)' }} />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="field pl-10"
                  autoFocus
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? 'Sending link...' : 'Send Reset Link'}
            </button>
          </form>

          <div className="mt-6 pt-4 text-center" style={{ borderTop: '1px solid var(--border)' }}>
            <NavLink to="/admin/login" className="inline-flex items-center gap-2 text-sm transition-colors" style={{ color: 'var(--accent-primary)' }}>
              <FiArrowLeft size={14} /> Back to Login
            </NavLink>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
