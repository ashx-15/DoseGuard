import React, { useState } from 'react';

const bgImage =
  'https://images.unsplash.com/photo-1576765607926-3a0a4fcef9e1?auto=format&fit=crop&w=1470&q=80'; // Medical background image

export default function AuthPage({ onLogin, onSignUp }: { onLogin: (user: any) => void; onSignUp: (user: any) => void }) {
  const [isLoginMode, setIsLoginMode] = useState(true);
  // ✅ Added 'name' to the state
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Basic validation
    if (!formData.email || !formData.password || (!isLoginMode && (!formData.confirmPassword || !formData.name))) {
      setError('Please fill in all required fields.');
      return;
    }

    if (!isLoginMode && formData.password !== formData.confirmPassword) {
      setError('Passwords do not match!');
      return;
    }

    // ✅ THE MAGIC BACKPACK: Save the user data to localStorage before passing it up
    if (isLoginMode) {
      // Clever trick: If logging in, just use the first part of the email as the name (e.g. mohan@gmail -> mohan)
      const inferredName = formData.email.split('@')[0];
      localStorage.setItem("currentUser", JSON.stringify({ name: inferredName, email: formData.email }));
      onLogin(formData);
    } else {
      // If signing up, save the actual name they typed
      localStorage.setItem("currentUser", JSON.stringify({ name: formData.name, email: formData.email }));
      onSignUp(formData);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: `url(${bgImage})` }}
      aria-label="Medical login and sign up background"
    >
      <div className="bg-white bg-opacity-90 rounded-lg p-8 shadow-xl w-full max-w-md">
        <h1 className="text-3xl font-bold text-blue-800 text-center mb-6">DoseGuard</h1>

        <h2 className="text-2xl font-extrabold text-blue-800 mb-6 text-center">
          {isLoginMode ? 'Sign In' : 'Create Account'}
        </h2>

        {error && (
          <div role="alert" className="mb-4 text-red-600 font-semibold text-center bg-red-50 p-2 rounded">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          
          {/* ✅ ONLY SHOW NAME FIELD DURING SIGN UP */}
          {!isLoginMode && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isLoginMode ? 'current-password' : 'new-password'}
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="********"
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {!isLoginMode && (
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="********"
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 mt-4 bg-blue-700 text-white font-bold rounded-md hover:bg-blue-800 transition-colors focus:ring-4 focus:ring-blue-300 focus:outline-none"
          >
            {isLoginMode ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-700">
          {isLoginMode ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button
            type="button"
            onClick={() => {
              setError('');
              setIsLoginMode(!isLoginMode);
              setFormData({ name: '', email: '', password: '', confirmPassword: '' });
            }}
            className="text-blue-700 font-semibold hover:underline focus:outline-none"
          >
            {isLoginMode ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}