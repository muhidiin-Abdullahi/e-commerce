import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, Heart, MapPin, Settings, LogOut, Pencil, ArrowRight, ChevronRight
} from 'lucide-react';
import { orderAPI, wishlistAPI, authAPI } from '../services';
import { useAuth } from '../context/AuthContext';
import { formatPrice, formatDate, getStatusColor, cn } from '../utils/helpers';
import { PageLoader } from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import toast from 'react-hot-toast';

const sidebarItems = [
  { label: 'Overview', path: '/profile', icon: LayoutDashboard },
  { label: 'Orders', path: '/orders', icon: ShoppingBag },
  { label: 'Wishlist', path: '/wishlist', icon: Heart },
  { label: 'Addresses', path: '/profile/addresses', icon: MapPin },
  { label: 'Settings', path: '/profile/settings', icon: Settings },
];

const ProfilePage = () => {
  const { user, logout, updateUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const isOverview = location.pathname === '/profile';
  const isSettings = location.pathname === '/profile/settings';
  const isAddresses = location.pathname === '/profile/addresses';

  useEffect(() => {
    if (user) {
      setProfileForm({ firstName: user.firstName, lastName: user.lastName, phone: user.phone || '' });
    }
  }, [user]);

  useEffect(() => {
    if (isOverview) {
      Promise.all([
        orderAPI.getAll({ limit: 3 }),
        wishlistAPI.get(),
      ])
        .then(([ordersRes, wishlistRes]) => {
          setOrders(ordersRes.data.data.orders);
          setWishlist(wishlistRes.data.data.wishlist?.items?.slice(0, 3) || []);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [isOverview]);

  const primaryAddress = user?.addresses?.find((a) => a.isPrimary);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await authAPI.updateProfile(profileForm);
      updateUser(data.data.user);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      await authAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password changed');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-56 shrink-0">
            <nav className="bg-lumina-mint rounded-xl p-3 space-y-1">
              {sidebarItems.map(({ label, path, icon: Icon }) => (
                <Link
                  key={path}
                  to={path}
                  className={cn(
                    'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    location.pathname === path
                      ? 'bg-lumina-green text-white'
                      : 'text-lumina-dark hover:bg-white/60'
                  )}
                >
                  <Icon size={18} />
                  {label}
                </Link>
              ))}
              <button
                onClick={() => { logout(); navigate('/login'); }}
                className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-lumina-dark hover:bg-white/60 w-full"
              >
                <LogOut size={18} /> Logout
              </button>
            </nav>
          </aside>

          {/* Content */}
          <div className="flex-1">
            {isOverview && (
              <>
                <div className="mb-8">
                  <h1 className="text-2xl font-bold">Welcome back, {user?.firstName}</h1>
                  <p className="text-sm text-lumina-muted mt-1">Here's a quick overview of your account.</p>
                </div>

                {loading ? <PageLoader /> : (
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-3 gap-6">
                      {/* Recent Orders */}
                      <div className="md:col-span-2 border border-lumina-border rounded-xl p-5">
                        <div className="flex justify-between items-center mb-4">
                          <h2 className="font-semibold">Recent Orders</h2>
                          <Link to="/orders" className="text-sm text-lumina-green hover:underline">View All</Link>
                        </div>
                        {orders.length === 0 ? (
                          <p className="text-sm text-lumina-muted">No orders yet.</p>
                        ) : (
                          <div className="space-y-4">
                            {orders.map((order) => (
                              <Link key={order._id} to={`/orders/${order._id}`} className="flex items-center gap-4 hover:bg-gray-50 p-2 rounded-lg -mx-2">
                                <img src={order.items[0]?.image} alt="" className="w-12 h-12 object-cover rounded" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium">#{order.orderNumber}</p>
                                  <p className="text-xs text-lumina-muted">{formatDate(order.createdAt)}</p>
                                </div>
                                <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(order.orderStatus)}`}>
                                  {order.orderStatus}
                                </span>
                                <span className="text-sm font-medium">{formatPrice(order.total)}</span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Primary Address */}
                      <div className="border border-lumina-border rounded-xl p-5">
                        <div className="flex justify-between items-center mb-4">
                          <h2 className="font-semibold">Primary Address</h2>
                          <Link to="/profile/addresses"><Pencil size={14} className="text-lumina-muted hover:text-lumina-green" /></Link>
                        </div>
                        {primaryAddress ? (
                          <div className="text-sm text-lumina-muted leading-relaxed">
                            <p className="font-medium text-lumina-dark">{primaryAddress.firstName} {primaryAddress.lastName}</p>
                            <p>{primaryAddress.street}{primaryAddress.apartment ? `, ${primaryAddress.apartment}` : ''}</p>
                            <p>{primaryAddress.city}, {primaryAddress.state} {primaryAddress.postalCode}</p>
                            <p>{primaryAddress.country}</p>
                            {primaryAddress.phone && <p className="mt-2">{primaryAddress.phone}</p>}
                          </div>
                        ) : (
                          <p className="text-sm text-lumina-muted">No address saved.</p>
                        )}
                      </div>
                    </div>

                    {/* Wishlist preview */}
                    <div className="border border-lumina-border rounded-xl p-5">
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="font-semibold">Wishlist</h2>
                        <Link to="/wishlist" className="text-sm text-lumina-green hover:underline">
                          View All ({wishlist.length})
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {wishlist.map((item) => (
                          <Link key={item._id} to={`/products/${item.product?.slug}`} className="group">
                            <div className="aspect-square bg-lumina-beige rounded overflow-hidden mb-2 relative">
                              <img src={item.product?.images?.[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                            </div>
                            <p className="text-sm font-medium line-clamp-1">{item.product?.name}</p>
                            <p className="text-sm text-lumina-muted">{formatPrice(item.product?.price)}</p>
                          </Link>
                        ))}
                        <Link to="/wishlist" className="aspect-square bg-lumina-mint rounded flex flex-col items-center justify-center text-lumina-green hover:bg-lumina-green/10 transition-colors">
                          <ArrowRight size={24} />
                          <span className="text-xs mt-2">View More</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {isSettings && (
              <div className="max-w-lg space-y-8">
                <h1 className="text-2xl font-bold">Account Settings</h1>
                <form onSubmit={handleUpdateProfile} className="space-y-4 border border-lumina-border rounded-xl p-6">
                  <h2 className="font-semibold">Personal Information</h2>
                  <Input label="First Name" value={profileForm.firstName} onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })} />
                  <Input label="Last Name" value={profileForm.lastName} onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })} />
                  <Input label="Phone" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
                  <Button type="submit">Save Changes</Button>
                </form>
                <form onSubmit={handleChangePassword} className="space-y-4 border border-lumina-border rounded-xl p-6">
                  <h2 className="font-semibold">Change Password</h2>
                  <Input label="Current Password" type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} />
                  <Input label="New Password" type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} />
                  <Input label="Confirm Password" type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} />
                  <Button type="submit">Update Password</Button>
                </form>
              </div>
            )}

            {isAddresses && (
              <div>
                <h1 className="text-2xl font-bold mb-6">Saved Addresses</h1>
                <div className="grid sm:grid-cols-2 gap-4">
                  {user?.addresses?.map((addr) => (
                    <div key={addr._id} className="border border-lumina-border rounded-xl p-5">
                      {addr.isPrimary && <span className="text-xs bg-lumina-green text-white px-2 py-0.5 rounded mb-2 inline-block">Primary</span>}
                      <p className="font-medium">{addr.firstName} {addr.lastName}</p>
                      <p className="text-sm text-lumina-muted mt-1">{addr.street}</p>
                      <p className="text-sm text-lumina-muted">{addr.city}, {addr.state} {addr.postalCode}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
