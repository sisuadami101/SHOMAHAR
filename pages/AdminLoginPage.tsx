import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import EyeIcon from '../components/icons/EyeIcon';
import EyeOffIcon from '../components/icons/EyeOffIcon';

const AdminLoginPage: React.FC = () => {
    const [email, setEmail] = useState('admin@shomahar.com');
    const [password, setPassword] = useState('admin');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const auth = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from?.pathname || '/admin';

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const loggedInUser = auth.login(email, password);
        if (loggedInUser && loggedInUser.role === 'admin') {
            navigate(from, { replace: true });
        } else {
            setError('Invalid credentials or not an authorized admin.');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
            <div className="w-full max-w-sm p-8 space-y-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                <div className="text-center">
                    <Link to="/" className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                        SOMAHAR
                    </Link>
                    <h1 className="text-2xl font-bold mt-4">Admin Panel Login</h1>
                    <p className="text-gray-500">Please sign in to continue</p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block mb-1 font-medium" htmlFor="email">Email Address</label>
                        <input 
                            type="email" 
                            id="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                    </div>
                    <div className="relative">
                        <label className="block mb-1 font-medium" htmlFor="password">Password</label>
                        <input 
                            type={showPassword ? 'text' : 'password'}
                            id="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                         <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-9 text-gray-400">
                            {showPassword ? <EyeOffIcon className="w-5 h-5"/> : <EyeIcon className="w-5 h-5"/>}
                        </button>
                    </div>

                    {error && <p className="text-red-500 text-sm text-center animate-shake">{error}</p>}

                    <button type="submit" className="w-full bg-primary-600 text-white py-3 rounded-md hover:bg-primary-700 transition font-bold text-lg">
                        Login
                    </button>
                </form>
                <div className="text-center text-sm">
                    <Link to="/" className="text-primary-500 hover:underline">
                        &larr; Back to Storefront
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default AdminLoginPage;
