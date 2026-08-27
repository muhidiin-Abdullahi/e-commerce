import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const user = await login(form);
      toast.success('Welcome back!');
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-12 bg-lumina-bg">
        <Link to="/" className="font-serif text-2xl font-bold text-lumina-green tracking-widest mb-12">
          LUMINA
        </Link>

        <div className="max-w-md">
          <h1 className="text-3xl font-bold text-lumina-dark mb-2">Welcome Back</h1>
          <p className="text-sm text-lumina-muted mb-8">
            Sign in to access your curated selections and fast checkout.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide">Password</label>
                <Link to="/forgot-password" className="text-xs text-lumina-green hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-100 border border-lumina-border rounded-lg text-sm outline-none focus:border-lumina-green pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-gray-300"
              />
              <span className="text-sm">Remember Me</span>
            </label>

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              Sign In
            </Button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-lumina-bg px-4 text-xs text-gray-400">Or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center justify-center gap-2 py-2.5 border border-lumina-border rounded-lg text-sm hover:bg-white transition-colors">
              <span className="text-base">G</span> Google
            </button>
            <button className="flex items-center justify-center gap-2 py-2.5 border border-lumina-border rounded-lg text-sm hover:bg-white transition-colors">
              <span></span> Apple
            </button>
          </div>

          <p className="text-sm text-center mt-8 text-lumina-muted">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-lumina-green hover:underline">
              Create an Account
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:block flex-1 bg-[#8B9A8B]" />
    </div>
  );
};

export default LoginPage;
