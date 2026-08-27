import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../../services';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import toast from 'react-hot-toast';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetToken, setResetToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.forgotPassword(email);
      setSent(true);
      if (data.data?.resetToken) setResetToken(data.data.resetToken);
      toast.success('Reset instructions sent');
    } catch {
      toast.error('Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-lumina-bg flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <Link to="/" className="font-serif text-2xl font-bold text-lumina-green tracking-widest block mb-8 text-center">LUMINA</Link>
        <div className="bg-white rounded-xl p-8 shadow-sm">
          <h1 className="text-xl font-bold mb-2">Forgot Password</h1>
          {sent ? (
            <div>
              <p className="text-sm text-lumina-muted mb-4">If an account exists, you'll receive reset instructions.</p>
              {resetToken && (
                <p className="text-xs bg-lumina-mint p-3 rounded mb-4">
                  Dev mode token: <Link to={`/reset-password?token=${resetToken}`} className="text-lumina-green underline">{resetToken.slice(0, 16)}...</Link>
                </p>
              )}
              <Link to="/login"><Button className="w-full">Back to Login</Button></Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Button type="submit" className="w-full" loading={loading}>Send Reset Link</Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
