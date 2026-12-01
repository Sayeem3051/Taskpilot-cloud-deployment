import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { UserIcon, LockIcon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import useForm, { validationRules } from '../../hooks/useForm';
import Input from '../ui/Input';
import Button from '../ui/Button';

const LoginForm = () => {
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    validateForm,
  } = useForm(
    { username: '', password: '' },
    {
      username: [validationRules.required],
      password: [validationRules.required],
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const result = await login(values);
    if (result.success) {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="auth-form">
      <div className="auth-form-heading">
        <h2>Sign in</h2>
        <p>Access your projects and tasks</p>
      </div>

      {error && (
        <div className="auth-error" role="alert">
          <h3>Sign-in failed</h3>
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="auth-fields">
        <Input
          label="Email or username"
          name="username"
          type="text"
          value={values.username}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.username}
          icon={UserIcon}
          placeholder="Enter your email or username"
          autoComplete="username"
        />

        <Input
          label="Password"
          name="password"
          type="password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
          icon={LockIcon}
          placeholder="Your password"
          showPasswordToggle
          autoComplete="current-password"
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          className="w-full"
        >
          Sign in
        </Button>
      </form>

      <div className="auth-switch">
        <p>
          Don't have an account?{' '}
          <Link to="/auth/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;