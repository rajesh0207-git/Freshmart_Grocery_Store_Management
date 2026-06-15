import React from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, User, Mail, Lock, Shield } from 'lucide-react';

const Register = () => {
  const { register: registerApi } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'CUSTOMER'
    }
  });

  const passwordVal = watch("password");

  const onSubmit = async (data) => {
    try {
      await registerApi(data.username, data.email, data.password, data.role);
      navigate('/login');
    } catch (error) {
      console.error("Registration failed:", error);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        {/* Brand Banner */}
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-lg shadow-primary-200">
            <ShoppingBag className="h-6 w-6" />
          </span>
          <h2 className="mt-6 font-display text-3xl font-extrabold text-slate-900 tracking-tight">
            Create your account
          </h2>
          <p className="mt-2 text-sm text-slate-500 font-medium">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-500 transition-colors">
              Sign in here
            </Link>
          </p>
        </div>

        {/* Register Card */}
        <div className="bg-white px-8 py-10 shadow-xl shadow-slate-100 rounded-3xl border border-slate-100">
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            {/* Username Field */}
            <div>
              <label htmlFor="username" className="block text-sm font-semibold text-slate-700">
                Username
              </label>
              <div className="mt-1.5 relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <User className="h-5 w-5" />
                </span>
                <input
                  id="username"
                  type="text"
                  className={`block w-full rounded-xl border pl-10 pr-3 py-2.5 text-sm outline-none transition-all placeholder:text-slate-400 ${
                    errors.username 
                      ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                      : 'border-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                  }`}
                  placeholder="johndoe"
                  {...register("username", {
                    required: "Username is required",
                    minLength: {
                      value: 2,
                      message: "Username must be at least 2 characters long"
                    }
                  })}
                />
              </div>
              {errors.username && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.username.message}</p>
              )}
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700">
                Email Address
              </label>
              <div className="mt-1.5 relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Mail className="h-5 w-5" />
                </span>
                <input
                  id="email"
                  type="email"
                  className={`block w-full rounded-xl border pl-10 pr-3 py-2.5 text-sm outline-none transition-all placeholder:text-slate-400 ${
                    errors.email 
                      ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                      : 'border-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                  }`}
                  placeholder="name@example.com"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address format"
                    }
                  })}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-slate-700">
                Password
              </label>
              <div className="mt-1.5 relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="h-5 w-5" />
                </span>
                <input
                  id="password"
                  type="password"
                  className={`block w-full rounded-xl border pl-10 pr-3 py-2.5 text-sm outline-none transition-all placeholder:text-slate-400 ${
                    errors.password 
                      ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                      : 'border-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                  }`}
                  placeholder="••••••••"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters long"
                    }
                  })}
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password Field */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-slate-700">
                Confirm Password
              </label>
              <div className="mt-1.5 relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="h-5 w-5" />
                </span>
                <input
                  id="confirmPassword"
                  type="password"
                  className={`block w-full rounded-xl border pl-10 pr-3 py-2.5 text-sm outline-none transition-all placeholder:text-slate-400 ${
                    errors.confirmPassword 
                      ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                      : 'border-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                  }`}
                  placeholder="••••••••"
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (value) => value === passwordVal || "Passwords do not match"
                  })}
                />
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Role Field - Exposed to facilitate testing admin features */}
            <div>
              <label htmlFor="role" className="block text-sm font-semibold text-slate-700">
                Account Role
              </label>
              <div className="mt-1.5 relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Shield className="h-5 w-5" />
                </span>
                <select
                  id="role"
                  className="block w-full rounded-xl border border-slate-200 pl-10 pr-3 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all bg-white"
                  {...register("role")}
                >
                  <option value="CUSTOMER">Customer (Browse & Shop)</option>
                  <option value="ADMIN">Admin (Inventory & Analytics Dashboard)</option>
                </select>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full justify-center rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 hover:shadow-none focus:outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                ) : (
                  'Create Account'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
