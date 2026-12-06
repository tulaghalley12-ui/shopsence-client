import React, { useEffect, useMemo, useState } from 'react';
import { categories, photos } from '../data';
import {
  CAMPUS_ADDRESS,
  HOSTEL_BLOCKS,
  getRoomsForBlock,
  normalizeBuilding,
  normalizeRoom
} from '../constants/delivery';
import Button from './Button';
import Field from './Field';
import Badge from './Badge';

const ORDER_STAGES = [
  'Order Placed',
  'Payment Confirmed',
  'Preparing',
  'Ready',
  'Out for Delivery',
  'Delivered'
];

const TABS = [
  { id: 'overview', label: 'Profile & Bio' },
  { id: 'contact', label: 'Contact & Hostel' },
  { id: 'security', label: 'Login & Security' },
  { id: 'orders', label: 'Orders & Tracking' },
  { id: 'billing', label: 'Billing & Payments' },
  { id: 'wishlist', label: 'Wish List & Cart' },
  { id: 'preferences', label: 'Shopping Preferences' }
];

function resizeImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof Image === 'undefined') {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 256;
          const scale = Math.min(1, maxDim / Math.max(img.width || maxDim, img.height || maxDim));
          const width = Math.max(1, Math.round((img.width || maxDim) * scale));
          const height = Math.max(1, Math.round((img.height || maxDim) * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(result);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } catch {
          resolve(result);
        }
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

function ProfilePage({
  user,
  inventory,
  cart,
  setCart,
  cartItems,
  subtotal,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  orders,
  ordersLoading,
  onRefreshOrders,
  onSaveProfile,
  onChangePassword,
  onLogout,
  onOpenProduct,
  onViewOrder,
  onTrackOrder,
  go,
  showToast
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  // Profile & Bio state
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profilePicture, setProfilePicture] = useState(user?.profilePicture || '');
  const [picUrlInput, setPicUrlInput] = useState(
    user?.profilePicture && /^https?:\/\//i.test(user.profilePicture) ? user.profilePicture : ''
  );

  // Contact & Hostel state
  const [phone, setPhone] = useState(user?.phone || '');
  const [secondaryPhone, setSecondaryPhone] = useState(user?.secondaryPhone || '');
  const [street, setStreet] = useState(user?.address?.street || CAMPUS_ADDRESS);
  const [building, setBuilding] = useState(normalizeBuilding(user?.address?.building) || 'Block A');
  const [room, setRoom] = useState(() => {
    const normB = normalizeBuilding(user?.address?.building) || 'Block A';
    const normR = normalizeRoom(user?.address?.room);
    const validRooms = getRoomsForBlock(normB);
    return validRooms.includes(normR) ? normR : validRooms[0];
  });

  // Billing & Payments state
  const [preferredPaymentMethod, setPreferredPaymentMethod] = useState(
    user?.billing?.preferredPaymentMethod || 'QR Payment'
  );
  const [bankName, setBankName] = useState(user?.billing?.bankName || '');
  const [accountLabel, setAccountLabel] = useState(user?.billing?.accountLabel || '');
  const [billingAddress, setBillingAddress] = useState(
    user?.billing?.billingAddress || CAMPUS_ADDRESS
  );

  // Shopping Preferences state
  const [favoriteCategories, setFavoriteCategories] = useState(
    Array.isArray(user?.preferences?.favoriteCategories) ? user.preferences.favoriteCategories : []
  );
  const [deliveryPreference, setDeliveryPreference] = useState(
    user?.preferences?.deliveryPreference || 'Hostel Room Delivery'
  );
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(
    user?.preferences?.preferredTimeSlot || 'Anytime'
  );
  const [orderNotifications, setOrderNotifications] = useState(
    user?.preferences?.orderNotifications ?? true
  );
  const [prefNotes, setPrefNotes] = useState(user?.preferences?.notes || '');

  // Security state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [securityMsg, setSecurityMsg] = useState('');
  const [securityError, setSecurityError] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Tracking state inside Orders & Tracking tab
  const [selectedOrderNumber, setSelectedOrderNumber] = useState('');
  const [trackingQuery, setTrackingQuery] = useState('');

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setBio(user.bio || '');
    setProfilePicture(user.profilePicture || '');
    setPicUrlInput(
      user.profilePicture && /^https?:\/\//i.test(user.profilePicture) ? user.profilePicture : ''
    );
    setPhone(user.phone || '');
    setSecondaryPhone(user.secondaryPhone || '');
    setStreet(user.address?.street || CAMPUS_ADDRESS);
    const normB = normalizeBuilding(user.address?.building) || 'Block A';
    setBuilding(normB);
    const validRooms = getRoomsForBlock(normB);
    const normR = normalizeRoom(user.address?.room);
    setRoom(validRooms.includes(normR) ? normR : validRooms[0]);
    setPreferredPaymentMethod(user.billing?.preferredPaymentMethod || 'QR Payment');
    setBankName(user.billing?.bankName || '');
    setAccountLabel(user.billing?.accountLabel || '');
    setBillingAddress(user.billing?.billingAddress || CAMPUS_ADDRESS);
    setFavoriteCategories(
      Array.isArray(user.preferences?.favoriteCategories) ? user.preferences.favoriteCategories : []
    );
    setDeliveryPreference(user.preferences?.deliveryPreference || 'Hostel Room Delivery');
    setPreferredTimeSlot(user.preferences?.preferredTimeSlot || 'Anytime');
    setOrderNotifications(user.preferences?.orderNotifications ?? true);
    setPrefNotes(user.preferences?.notes || '');
  }, [user]);

  useEffect(() => {
    if (orders.length > 0 && !selectedOrderNumber) {
      setSelectedOrderNumber(orders[0].orderNumber);
    }
  }, [orders, selectedOrderNumber]);

  const roomOptions = useMemo(() => getRoomsForBlock(building), [building]);

  const wishlistProducts = useMemo(
    () => inventory.filter((item) => wishlistIds.includes(item.id)),
    [inventory, wishlistIds]
  );

  const recommendedProducts = useMemo(() => {
    const pool = favoriteCategories.length
      ? inventory.filter((item) => favoriteCategories.includes(item.category) && item.stock > 0)
      : inventory.filter((item) => item.stock > 0);
    return pool.slice(0, 4);
  }, [inventory, favoriteCategories]);

  const trackedOrder = useMemo(() => {
    if (trackingQuery.trim()) {
      const q = trackingQuery.trim().toLowerCase();
      const found = orders.find((o) => o.orderNumber?.toLowerCase() === q);
      if (found) return found;
    }
    return orders.find((o) => o.orderNumber === selectedOrderNumber) || orders[0] || null;
  }, [orders, selectedOrderNumber, trackingQuery]);

  if (!user) {
    return (
      <main className="shell profile-page">
        <div className="empty-state">
          <h2>Sign in to view your profile</h2>
          <p>
            Manage your profile picture, bio, hostel block &amp; room, wish list, payment preferences, and order tracking.
          </p>
          <div className="confirmation-actions">
            <Button onClick={() => go('login')}>Login</Button>
            <Button variant="secondary" onClick={() => go('register')}>
              Create student account
            </Button>
          </div>
        </div>
      </main>
    );
  }

  const handleBuildingChange = (nextBuilding) => {
    setBuilding(nextBuilding);
    const nextRooms = getRoomsForBlock(nextBuilding);
    if (!nextRooms.includes(room)) {
      setRoom(nextRooms[0]);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSaveError('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }
    try {
      setSaveError('');
      setSaveMessage('');
      setSaving(true);
      const dataUrl = await resizeImageFile(file);
      setProfilePicture(dataUrl);
      setPicUrlInput('');
      await onSaveProfile({ profilePicture: dataUrl });
      setSaveMessage('Profile picture saved to your account.');
    } catch (err) {
      setSaveError(err.message || 'Could not save profile picture.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSection = async (e, payload, message) => {
    if (e) e.preventDefault();
    setSaveError('');
    setSaveMessage('');
    try {
      setSaving(true);
      await onSaveProfile(payload);
      setSaveMessage(message);
    } catch (err) {
      setSaveError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setSecurityError('');
    setSecurityMsg('');
    if (!currentPassword) {
      setSecurityError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setSecurityError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setSecurityError('New passwords do not match.');
      return;
    }

    try {
      setPasswordLoading(true);
      const res = await onChangePassword({ currentPassword, newPassword });
      setSecurityMsg(res.message || 'Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setSecurityError(err.message || 'Could not change password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const toggleCategoryPref = (cat) => {
    setFavoriteCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const initials = (user.name || 'QS')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const totalSpent = orders.reduce((sum, o) => sum + (o.total || 0), 0);

  return (
    <main className="shell profile-page">
      <div className="breadcrumbs">
        <button onClick={() => go('home')}>Home</button> / My profile
      </div>

      <section className="profile-hero-card">
        <div className="profile-avatar-lg">
          {profilePicture ? (
            <img src={profilePicture} alt={user.name} />
          ) : (
            <span>{initials}</span>
          )}
        </div>
        <div className="profile-hero-meta">
          <span className="eyebrow">{user.role === 'admin' ? 'CAMPUS ADMIN' : 'STUDENT ACCOUNT'}</span>
          <h1>{user.name}</h1>
          <p>{bio || 'Add a short bio to personalize your Quick Shop campus profile.'}</p>
          <div className="profile-meta-pills">
            <span>{user.email}</span>
            <span>{phone ? phone : 'No phone added'}</span>
            <span>
              {building ? `${building}, ${room}` : 'Hostel not set'}
            </span>
          </div>
        </div>
        <div className="profile-quick-stats">
          <div>
            <strong>{orders.length}</strong>
            <span>Orders</span>
          </div>
          <div>
            <strong>{wishlistProducts.length}</strong>
            <span>Wish list</span>
          </div>
          <div>
            <strong>{cartItems.reduce((sum, item) => sum + item.qty, 0)}</strong>
            <span>In cart</span>
          </div>
        </div>
      </section>

      <div className="profile-layout">
        <aside className="profile-sidebar" aria-label="Profile sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={activeTab === tab.id ? 'active' : ''}
              onClick={() => {
                setActiveTab(tab.id);
                setSaveMessage('');
                setSaveError('');
              }}
            >
              {tab.label}
            </button>
          ))}
        </aside>

        <section className="profile-content">
          {saveError && <div className="form-alert-error" role="alert">{saveError}</div>}
          {saveMessage && <div className="form-alert-success" role="status">{saveMessage}</div>}

          {activeTab === 'overview' && (
            <form
              className="profile-panel form-stack"
              onSubmit={(e) =>
                handleSaveSection(
                  e,
                  {
                    name: name.trim(),
                    bio,
                    profilePicture
                  },
                  'Profile picture, name, and bio saved.'
                )
              }
            >
              <div className="profile-panel-head">
                <div>
                  <h2>Profile picture &amp; bio</h2>
                  <p>Customize how your campus profile looks across Quick Shop.</p>
                </div>
              </div>

              <div className="avatar-editor">
                <div className="profile-avatar-md">
                  {profilePicture ? (
                    <img src={profilePicture} alt={name || user.name} />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
                <div className="avatar-controls">
                  <label className="upload-pill">
                    Upload profile picture
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                    />
                  </label>
                  {profilePicture && (
                    <button
                      type="button"
                      className="text-link"
                      disabled={saving}
                      onClick={async () => {
                        try {
                          setSaving(true);
                          setSaveError('');
                          setProfilePicture('');
                          setPicUrlInput('');
                          await onSaveProfile({ profilePicture: '' });
                          setSaveMessage('Profile picture removed.');
                        } catch (err) {
                          setSaveError(err.message || 'Could not remove profile picture.');
                        } finally {
                          setSaving(false);
                        }
                      }}
                    >
                      Remove photo
                    </button>
                  )}
                  <small>Supports PNG, JPG, WEBP. Automatically resized for fast saving.</small>
                </div>
              </div>

              <div className="form-grid">
                <Field
                  label="Full name"
                  value={name}
                  onChange={setName}
                  placeholder="Enter your full name"
                />
                <Field
                  label="Or paste profile picture URL"
                  value={picUrlInput}
                  onChange={(val) => {
                    setPicUrlInput(val);
                    if (val.trim()) setProfilePicture(val.trim());
                  }}
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>

              <label className="field">
                <span>Bio ({bio.length}/500)</span>
                <textarea
                  value={bio}
                  maxLength={500}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell the campus store a bit about yourself (e.g. B.Sc. IT Year 2, prefer evening hostel deliveries)."
                />
              </label>

              <div className="form-actions">
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save profile'}
                </Button>
              </div>
            </form>
          )}

          {activeTab === 'contact' && (
            <form
              className="profile-panel form-stack"
              onSubmit={(e) =>
                handleSaveSection(
                  e,
                  {
                    phone,
                    secondaryPhone,
                    address: {
                      street,
                      building,
                      room
                    }
                  },
                  'Contact information and hostel details saved.'
                )
              }
            >
              <div className="profile-panel-head">
                <div>
                  <h2>Contact information &amp; hostel details</h2>
                  <p>Used to pre-fill checkout delivery details accurately.</p>
                </div>
              </div>

              <div className="form-grid">
                <Field
                  label="Email address"
                  value={user.email}
                  type="email"
                  placeholder="Email"
                  readOnly
                  disabled
                />
                <Field
                  label="Phone number"
                  type="tel"
                  value={phone}
                  onChange={setPhone}
                  placeholder="Type your phone number (e.g. +975 17 ...)"
                />
                <Field
                  label="Alternate / emergency phone (optional)"
                  type="tel"
                  value={secondaryPhone}
                  onChange={setSecondaryPhone}
                  placeholder="Optional backup number"
                />
                <Field
                  label="Campus / Address"
                  value={street}
                  onChange={setStreet}
                  placeholder={CAMPUS_ADDRESS}
                />
                <label className="field">
                  <span>Hostel Block</span>
                  <select
                    aria-label="Hostel Block"
                    value={building}
                    onChange={(e) => handleBuildingChange(e.target.value)}
                  >
                    {HOSTEL_BLOCKS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Room Number</span>
                  <select
                    aria-label="Room Number"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                  >
                    {roomOptions.map((r) => (
                      <option key={r} value={r}>
                        {r.includes(' - ') ? `(${r})` : r}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="form-actions">
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save contact & hostel'}
                </Button>
              </div>
            </form>
          )}

          {activeTab === 'security' && (
            <div className="profile-panel form-stack">
              <div className="profile-panel-head">
                <div>
                  <h2>Login &amp; security</h2>
                  <p>Manage your password, account access, and active session.</p>
                </div>
                <Badge tone="green">Verified session</Badge>
              </div>

              <div className="security-summary">
                <div>
                  <span>Signed-in email</span>
                  <b>{user.email}</b>
                </div>
                <div>
                  <span>Account role</span>
                  <b>{user.role === 'admin' ? 'Administrator' : 'Student Customer'}</b>
                </div>
                <div>
                  <span>Member since</span>
                  <b>
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })
                      : 'Active'}
                  </b>
                </div>
              </div>

              <form className="form-stack" onSubmit={handlePasswordSubmit}>
                <h3>Change password</h3>
                {securityError && <div className="form-alert-error" role="alert">{securityError}</div>}
                {securityMsg && <div className="form-alert-success" role="status">{securityMsg}</div>}
                <div className="form-grid">
                  <Field
                    label="Current password"
                    type="password"
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    placeholder="Enter current password"
                  />
                  <Field
                    label="New password"
                    type="password"
                    value={newPassword}
                    onChange={setNewPassword}
                    placeholder="At least 8 characters"
                  />
                  <Field
                    label="Confirm new password"
                    type="password"
                    value={confirmNewPassword}
                    onChange={setConfirmNewPassword}
                    placeholder="Repeat new password"
                  />
                </div>
                <div className="form-actions">
                  <Button type="button" variant="secondary" onClick={onLogout}>
                    Sign out of account
                  </Button>
                  <Button type="submit" disabled={passwordLoading}>
                    {passwordLoading ? 'Updating...' : 'Update password'}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="profile-panel form-stack">
              <div className="profile-panel-head">
                <div>
                  <h2>Order history &amp; tracking</h2>
                  <p>Review your past orders and track live preparation and delivery status.</p>
                </div>
                <Button variant="secondary" onClick={onRefreshOrders}>
                  Refresh
                </Button>
              </div>

              <div className="tracking-lookup">
                <Field
                  label="Track by order number"
                  value={trackingQuery}
                  onChange={setTrackingQuery}
                  placeholder="e.g. QS-2026-0148"
                />
                {orders.length > 0 && (
                  <label className="field">
                    <span>Select an order to track</span>
                    <select
                      value={trackedOrder?.orderNumber || ''}
                      onChange={(e) => {
                        setTrackingQuery('');
                        setSelectedOrderNumber(e.target.value);
                      }}
                    >
                      {orders.map((ord) => (
                        <option key={ord.orderNumber} value={ord.orderNumber}>
                          {ord.orderNumber} — {ord.orderStatus} (Nu {ord.total})
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              {trackedOrder && (
                <div className="profile-tracker-box">
                  <div className="tracking-head">
                    <div>
                      <span>LIVE TRACKING · {trackedOrder.orderNumber}</span>
                      <h3>{trackedOrder.orderStatus}</h3>
                    </div>
                    <Badge tone={trackedOrder.orderStatus === 'Delivered' ? 'green' : 'orange'}>
                      {trackedOrder.orderStatus}
                    </Badge>
                  </div>
                  <div className="profile-stage-list">
                    {ORDER_STAGES.map((stage, idx) => {
                      const reached = Math.max(0, ORDER_STAGES.indexOf(trackedOrder.orderStatus));
                      const done = idx <= reached;
                      return (
                        <div key={stage} className={`profile-stage ${done ? 'complete' : 'pending'}`}>
                          <span className="profile-stage-dot">{done ? '✓' : idx + 1}</span>
                          <small>{stage}</small>
                        </div>
                      );
                    })}
                  </div>
                  <div className="order-actions">
                    <Button variant="secondary" onClick={() => onViewOrder(trackedOrder)}>
                      View receipt
                    </Button>
                    <Button onClick={() => onTrackOrder(trackedOrder)}>
                      Open full tracker
                    </Button>
                  </div>
                </div>
              )}

              {ordersLoading ? (
                <div className="empty-state" role="status">
                  <div className="spinner" />
                  <p>Loading your orders...</p>
                </div>
              ) : orders.length > 0 ? (
                <div className="profile-order-list">
                  {orders.map((ord) => {
                    const dateStr = ord.createdAt
                      ? new Date(ord.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })
                      : 'Today';
                    const itemsSummary = Array.isArray(ord.items)
                      ? ord.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')
                      : 'Campus essentials';
                    return (
                      <article className="order-card" key={ord.orderNumber || ord._id}>
                        <div>
                          <span>{dateStr}</span>
                          <h2>{ord.orderNumber}</h2>
                          <p>{itemsSummary}</p>
                        </div>
                        <div>
                          <span>Total</span>
                          <b>Nu {ord.total}</b>
                        </div>
                        <div>
                          <span>Payment</span>
                          <b>{ord.paymentMethod}</b>
                        </div>
                        <Badge tone={ord.orderStatus === 'Delivered' ? 'green' : 'orange'}>
                          {ord.orderStatus}
                        </Badge>
                        <div className="order-actions">
                          <Button variant="secondary" onClick={() => onViewOrder(ord)}>
                            View
                          </Button>
                          <Button
                            onClick={() => {
                              setTrackingQuery('');
                              setSelectedOrderNumber(ord.orderNumber);
                              onTrackOrder(ord);
                            }}
                          >
                            Track
                          </Button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state">
                  <h2>No orders yet</h2>
                  <p>Once you place an order, you can view and track every step here.</p>
                  <Button onClick={() => go('catalog')}>Browse catalog</Button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'billing' && (
            <form
              className="profile-panel form-stack"
              onSubmit={(e) =>
                handleSaveSection(
                  e,
                  {
                    billing: {
                      preferredPaymentMethod,
                      bankName,
                      accountLabel,
                      billingAddress
                    }
                  },
                  'Billing and payment preferences saved.'
                )
              }
            >
              <div className="profile-panel-head">
                <div>
                  <h2>Billing &amp; payments</h2>
                  <p>Save your preferred checkout payment method and view spending summary.</p>
                </div>
              </div>

              <div className="security-summary">
                <div>
                  <span>Total spent</span>
                  <b>Nu {totalSpent.toLocaleString()}</b>
                </div>
                <div>
                  <span>Default payment</span>
                  <b>{preferredPaymentMethod}</b>
                </div>
                <div>
                  <span>Total transactions</span>
                  <b>{orders.length}</b>
                </div>
              </div>

              <div className="payment-options">
                <button
                  type="button"
                  className={preferredPaymentMethod === 'QR Payment' ? 'active' : ''}
                  onClick={() => setPreferredPaymentMethod('QR Payment')}
                >
                  <b>QR Payment</b>
                  <small>Scan securely with mBoB, mPay, B-Wallet or T-Pay</small>
                </button>
                <button
                  type="button"
                  className={preferredPaymentMethod === 'Direct Payment' ? 'active' : ''}
                  onClick={() => setPreferredPaymentMethod('Direct Payment')}
                >
                  <b>Direct Payment</b>
                  <small>Pay online with pre-filled student billing details</small>
                </button>
              </div>

              <div className="form-grid">
                <label className="field">
                  <span>Preferred banking app / wallet</span>
                  <select value={bankName} onChange={(e) => setBankName(e.target.value)}>
                    <option value="">Select bank / wallet</option>
                    <option value="Bank of Bhutan (mBoB)">Bank of Bhutan (mBoB)</option>
                    <option value="Bhutan National Bank (mPay)">Bhutan National Bank (mPay)</option>
                    <option value="T-Bank (T-Pay)">T-Bank (T-Pay)</option>
                    <option value="Druk PNB (MyPNB)">Druk PNB (MyPNB)</option>
                    <option value="BDBL (epay)">BDBL (epay)</option>
                  </select>
                </label>
                <Field
                  label="Payment account label / nickname"
                  value={accountLabel}
                  onChange={setAccountLabel}
                  placeholder="e.g. Student Savings Account"
                />
              </div>

              <Field
                label="Billing campus address"
                value={billingAddress}
                onChange={setBillingAddress}
                placeholder={CAMPUS_ADDRESS}
              />

              <div className="form-actions">
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save payment settings'}
                </Button>
              </div>
            </form>
          )}

          {activeTab === 'wishlist' && (
            <div className="profile-panel form-stack">
              <div className="profile-panel-head">
                <div>
                  <h2>Wish list &amp; quick cart</h2>
                  <p>Save your favourite essentials and add them straight to your cart.</p>
                </div>
                {wishlistProducts.length > 0 && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      let addedCount = 0;
                      wishlistProducts.forEach((p) => {
                        if (p.stock > 0 && p.price !== null) {
                          onAddToCart(p, 1);
                          addedCount += 1;
                        }
                      });
                      if (addedCount > 0) {
                        showToast(`Added ${addedCount} wish list item(s) to cart`);
                      }
                    }}
                  >
                    Add all to cart
                  </Button>
                )}
              </div>

              {wishlistProducts.length > 0 ? (
                <div className="wishlist-grid">
                  {wishlistProducts.map((item) => (
                    <article className="wishlist-item" key={item.id}>
                      <img
                        src={item.image || photos[item.category]}
                        alt={item.name}
                        onClick={() => onOpenProduct(item)}
                      />
                      <div className="wishlist-info">
                        <strong onClick={() => onOpenProduct(item)}>{item.name}</strong>
                        <span>
                          {item.brand} · {item.unit} · {item.price === null ? 'Pending' : `Nu ${item.price}`}
                        </span>
                        <Badge tone={item.stock > 0 ? 'green' : 'red'}>
                          {item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}
                        </Badge>
                      </div>
                      <div className="wishlist-actions">
                        <Button
                          onClick={() => onAddToCart(item, 1)}
                          disabled={item.stock === 0 || item.price === null}
                        >
                          Add to cart
                        </Button>
                        <button
                          type="button"
                          className="text-link"
                          onClick={() => onToggleWishlist(item)}
                        >
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <h2>Your wish list is empty</h2>
                  <p>Tap the heart icon on any product in the catalog to save it here.</p>
                  <Button onClick={() => go('catalog')}>Explore products</Button>
                </div>
              )}

              <hr className="profile-divider" />

              <div className="profile-panel-head">
                <div>
                  <h3>Your shopping cart</h3>
                  <p>
                    {cartItems.length > 0
                      ? `${cartItems.reduce((n, i) => n + i.qty, 0)} item(s) · Subtotal Nu ${subtotal}`
                      : 'No items in your cart yet.'}
                  </p>
                </div>
                <div className="order-actions">
                  <Button variant="secondary" onClick={() => go('cart')}>
                    Open cart
                  </Button>
                  <Button onClick={() => go('checkout')} disabled={cartItems.length === 0}>
                    Checkout
                  </Button>
                </div>
              </div>

              {cartItems.length > 0 && (
                <div className="profile-cart-preview">
                  {cartItems.map(({ product, qty }) => (
                    <div className="mini-row" key={product.id}>
                      <div>
                        <strong>{product.name}</strong>
                        <span>
                          Nu {product.price} × {qty} = Nu {(product.price ?? 0) * qty}
                        </span>
                      </div>
                      <div className="quantity">
                        <button
                          type="button"
                          onClick={() =>
                            setCart((c) => {
                              if (qty <= 1) {
                                const next = { ...c };
                                delete next[product.id];
                                return next;
                              }
                              return { ...c, [product.id]: qty - 1 };
                            })
                          }
                          aria-label={`Decrease ${product.name} quantity`}
                        >
                          −
                        </button>
                        <span>{qty}</span>
                        <button
                          type="button"
                          disabled={qty >= product.stock}
                          onClick={() =>
                            setCart((c) => ({ ...c, [product.id]: Math.min(product.stock, qty + 1) }))
                          }
                          aria-label={`Increase ${product.name} quantity`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'preferences' && (
            <form
              className="profile-panel form-stack"
              onSubmit={(e) =>
                handleSaveSection(
                  e,
                  {
                    preferences: {
                      favoriteCategories,
                      deliveryPreference,
                      preferredTimeSlot,
                      orderNotifications,
                      notes: prefNotes
                    }
                  },
                  'Shopping preferences saved.'
                )
              }
            >
              <div className="profile-panel-head">
                <div>
                  <h2>Shopping preferences</h2>
                  <p>Pick your favourite categories and delivery preferences for faster campus ordering.</p>
                </div>
              </div>

              <div>
                <span className="pref-label">Favourite categories</span>
                <div className="category-pills">
                  {categories.map((cat) => {
                    const selected = favoriteCategories.includes(cat);
                    return (
                      <button
                        type="button"
                        key={cat}
                        className={`category-pill ${selected ? 'active' : ''}`}
                        onClick={() => toggleCategoryPref(cat)}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-grid">
                <label className="field">
                  <span>Delivery mode</span>
                  <select
                    value={deliveryPreference}
                    onChange={(e) => setDeliveryPreference(e.target.value)}
                  >
                    <option value="Hostel Room Delivery">Hostel Room Delivery</option>
                    <option value="Campus Store Pickup">Campus Store Pickup</option>
                  </select>
                </label>
                <label className="field">
                  <span>Preferred delivery window</span>
                  <select
                    value={preferredTimeSlot}
                    onChange={(e) => setPreferredTimeSlot(e.target.value)}
                  >
                    <option value="Anytime">Anytime</option>
                    <option value="Morning (8 AM - 12 PM)">Morning (8 AM - 12 PM)</option>
                    <option value="Afternoon (12 PM - 5 PM)">Afternoon (12 PM - 5 PM)</option>
                    <option value="Evening (5 PM - 9 PM)">Evening (5 PM - 9 PM)</option>
                  </select>
                </label>
              </div>

              <label className="check">
                <input
                  type="checkbox"
                  checked={orderNotifications}
                  onChange={(e) => setOrderNotifications(e.target.checked)}
                />
                Notify me when order status changes
              </label>

              <label className="field">
                <span>Delivery &amp; shopping notes</span>
                <textarea
                  value={prefNotes}
                  maxLength={300}
                  onChange={(e) => setPrefNotes(e.target.value)}
                  placeholder="e.g. Call on arrival, leave at hostel warden desk if unavailable"
                />
              </label>

              <div className="form-actions">
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save preferences'}
                </Button>
              </div>

              <hr className="profile-divider" />

              <div className="profile-panel-head">
                <div>
                  <h3>Recommended for you</h3>
                  <p>Based on your shopping preferences — add directly to your cart.</p>
                </div>
              </div>
              <div className="wishlist-grid">
                {recommendedProducts.map((item) => (
                  <article className="wishlist-item" key={item.id}>
                    <img
                      src={item.image || photos[item.category]}
                      alt={item.name}
                      onClick={() => onOpenProduct(item)}
                    />
                    <div className="wishlist-info">
                      <strong onClick={() => onOpenProduct(item)}>{item.name}</strong>
                      <span>
                        {item.category} · Nu {item.price}
                      </span>
                    </div>
                    <div className="wishlist-actions">
                      <Button
                        onClick={() => onAddToCart(item, 1)}
                        disabled={item.stock === 0 || item.price === null}
                      >
                        Add to cart
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}

export default ProfilePage;
