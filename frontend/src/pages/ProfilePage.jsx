import React, { useState } from 'react';
import { UserIcon, MailIcon, KeyIcon, SaveIcon, EyeIcon, EyeOffIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import useForm, { validationRules } from '../hooks/useForm';

const ProfilePage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Profile form
  const profileForm = useForm(
    {
      full_name: user?.full_name || '',
      email: user?.email || '',
      username: user?.username || '',
    },
    {
      full_name: [validationRules.required, validationRules.minLength(2)],
      email: [validationRules.required, validationRules.email],
      username: [validationRules.required, validationRules.minLength(3)],
    }
  );

  // Password form
  const passwordForm = useForm(
    {
      current_password: '',
      new_password: '',
      confirm_password: '',
    },
    {
      current_password: [validationRules.required],
      new_password: [validationRules.required, validationRules.minLength(6)],
      confirm_password: [
        validationRules.required,
        (value, values) => validationRules.passwordMatch(value, { password: values.new_password })
      ],
    }
  );

  const showMessage = (msg, type = 'success') => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(''), 5000);
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    
    if (!profileForm.validateForm()) {
      return;
    }

    try {
      setLoading(true);
      await authAPI.updateProfile(profileForm.values);
      showMessage('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      showMessage(error.response?.data?.detail || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    if (!passwordForm.validateForm()) {
      return;
    }

    try {
      setLoading(true);
      await authAPI.changePassword({
        current_password: passwordForm.values.current_password,
        new_password: passwordForm.values.new_password,
      });
      
      passwordForm.reset();
      showMessage('Password changed successfully!');
    } catch (error) {
      console.error('Error changing password:', error);
      showMessage(error.response?.data?.detail || 'Failed to change password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
        <p className="text-gray-600 mt-1">
          Manage your account information and security settings
        </p>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`p-4 rounded-lg ${
          messageType === 'error' 
            ? 'bg-red-50 text-red-800 border border-red-200' 
            : 'bg-green-50 text-green-800 border border-green-200'
        }`}>
          <div className="flex items-center justify-between">
            <span>{message}</span>
            <button
              onClick={() => setMessage('')}
              className="text-gray-500 hover:text-gray-700"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Overview */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="text-center">
              <div className="mx-auto h-24 w-24 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                <UserIcon className="h-12 w-12 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">{user?.full_name}</h3>
              <p className="text-gray-500">@{user?.username}</p>
              <p className="text-gray-500 text-sm mt-1">{user?.email}</p>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-500">
                  <p>Member since</p>
                  <p className="font-medium text-gray-900">
                    {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : 'Unknown'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Forms */}
        <div className="lg:col-span-2 space-y-8">
          {/* Profile Information */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center mb-6">
              <UserIcon className="h-5 w-5 text-gray-400 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900">Profile Information</h2>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <Input
                label="Full Name"
                name="full_name"
                type="text"
                value={profileForm.values.full_name}
                onChange={profileForm.handleChange}
                onBlur={profileForm.handleBlur}
                error={profileForm.errors.full_name}
                placeholder="Enter your full name"
              />

              <Input
                label="Email Address"
                name="email"
                type="email"
                value={profileForm.values.email}
                onChange={profileForm.handleChange}
                onBlur={profileForm.handleBlur}
                error={profileForm.errors.email}
                placeholder="Enter your email address"
              />

              <Input
                label="Username"
                name="username"
                type="text"
                value={profileForm.values.username}
                onChange={profileForm.handleChange}
                onBlur={profileForm.handleBlur}
                error={profileForm.errors.username}
                placeholder="Enter your username"
              />

              <div className="flex justify-end pt-4">
                <Button
                  type="submit"
                  variant="primary"
                  loading={loading}
                  icon={SaveIcon}
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </div>

          {/* Change Password */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center mb-6">
              <KeyIcon className="h-5 w-5 text-gray-400 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900">Change Password</h2>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="relative">
                <Input
                  label="Current Password"
                  name="current_password"
                  type={showCurrentPassword ? "text" : "password"}
                  value={passwordForm.values.current_password}
                  onChange={passwordForm.handleChange}
                  onBlur={passwordForm.handleBlur}
                  error={passwordForm.errors.current_password}
                  placeholder="Enter your current password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? (
                    <EyeOffIcon className="h-5 w-5" />
                  ) : (
                    <EyeIcon className="h-5 w-5" />
                  )}
                </button>
              </div>

              <div className="relative">
                <Input
                  label="New Password"
                  name="new_password"
                  type={showNewPassword ? "text" : "password"}
                  value={passwordForm.values.new_password}
                  onChange={passwordForm.handleChange}
                  onBlur={passwordForm.handleBlur}
                  error={passwordForm.errors.new_password}
                  placeholder="Enter your new password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOffIcon className="h-5 w-5" />
                  ) : (
                    <EyeIcon className="h-5 w-5" />
                  )}
                </button>
              </div>

              <div className="relative">
                <Input
                  label="Confirm New Password"
                  name="confirm_password"
                  type={showConfirmPassword ? "text" : "password"}
                  value={passwordForm.values.confirm_password}
                  onChange={passwordForm.handleChange}
                  onBlur={passwordForm.handleBlur}
                  error={passwordForm.errors.confirm_password}
                  placeholder="Confirm your new password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOffIcon className="h-5 w-5" />
                  ) : (
                    <EyeIcon className="h-5 w-5" />
                  )}
                </button>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="text-sm text-yellow-800">
                  <strong>Password Requirements:</strong>
                  <ul className="mt-2 list-disc list-inside space-y-1">
                    <li>At least 6 characters long</li>
                    <li>Must be different from your current password</li>
                  </ul>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  type="submit"
                  variant="primary"
                  loading={loading}
                  icon={KeyIcon}
                >
                  Change Password
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;