import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserIcon, MailIcon, LockIcon, UserCheckIcon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import useForm, { validationRules } from '../../hooks/useForm';
import Input from '../ui/Input';
import Button from '../ui/Button';

const RegisterForm = () => {
  const { register, loading, error } = useAuth();
  const navigate = useNavigate();

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    validateForm,
  } = useForm(
    { 
      full_name: '', 
      email: '', 
      username: '', 
      password: '', 
      confirmPassword: '' 
    },
    {
      full_name: [validationRules.required, validationRules.minLength(2)],
      email: [validationRules.required, validationRules.email],
      username: [
        validationRules.required, 
        validationRules.minLength(3), 
        validationRules.username
      ],
      password: [validationRules.required, validationRules.minLength(6)],
      confirmPassword: [validationRules.required, validationRules.passwordMatch],
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Remove confirmPassword from the data sent to API
    const { confirmPassword, ...registerData } = values;
    
    const result = await register(registerData);
    if (result.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="auth-form">
      <div className="auth-form-heading">
        <h2>Create an account</h2>
        <p>Organize your projects and tasks</p>
      </div>

      {error && (
        <div className="auth-error" role="alert">
          <h3>Registration failed</h3>
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="auth-fields">
        <Input
          label="Full Name"
          name="full_name"
          type="text"
          value={values.full_name}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.full_name}
          icon={UserCheckIcon}
          placeholder="Your full name"
          autoComplete="name"
        />

        <Input
          label="Email Address"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.email}
          icon={MailIcon}
          placeholder="name@example.com"
          autoComplete="email"
        />

        <Input
          label="Username"
          name="username"
          type="text"
          value={values.username}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.username}
          icon={UserIcon}
          placeholder="Choose a username"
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
          placeholder="Create a password"
          showPasswordToggle
          autoComplete="new-password"
        />

        <Input
          label="Confirm Password"
          name="confirmPassword"
          type="password"
          value={values.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.confirmPassword}
          icon={LockIcon}
          placeholder="Confirm your password"
          showPasswordToggle
          autoComplete="new-password"
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          className="w-full"
        >
          Create Account
        </Button>
      </form>

      <div className="auth-switch">
        <p>
          Already have an account?{' '}
          <Link to="/auth/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterForm;