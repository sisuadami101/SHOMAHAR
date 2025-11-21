
import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import EyeIcon from '../components/icons/EyeIcon';
import EyeOffIcon from '../components/icons/EyeOffIcon';

const PasswordStrengthMeter: React.FC<{ strength: number, feedback: string }> = ({ strength, feedback }) => {
    const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'];
    const strengthText = ['Weak', 'Medium', 'Good', 'Strong'];

    return (
        <div className="mt-2">
            <div className="flex w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className={`w-1/4 h-full ${i < strength ? strengthColors[strength - 1] : ''} transition-all`}></div>
                ))}
            </div>
            <p className={`text-xs mt-1 text-right ${strength > 2 ? 'text-green-500' : 'text-gray-500'}`}>
                {feedback}
            </p>
        </div>
    );
};


const LoginPage: React.FC = () => {
    const [isLogin, setIsLogin] = useState(true);
    const { login, register } = useAuth();
    const navigate = useNavigate();
    
    // Form state
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);
    const [passwordFeedback, setPasswordFeedback] = useState('');

    useEffect(() => {
        const savedEmail = localStorage.getItem('rememberedEmail');
        if (savedEmail) {
            setEmail(savedEmail);
            setRememberMe(true);
        }
    }, []);

    const checkPasswordStrength = (pass: string) => {
        let score = 0;
        let feedback = '';
        if (pass.length > 7) score++;
        if (pass.match(/[a-z]/)) score++;
        if (pass.match(/[A-Z]/)) score++;
        if (pass.match(/[0-9]/)) score++;
        // if (pass.match(/[^a-zA-Z0-9]/)) score++; // Special char check

        setPasswordStrength(score);
        if (score < 2) feedback = 'Weak';
        else if (score === 2) feedback = 'Medium';
        else if (score === 3) feedback = 'Good';
        else if (score === 4) feedback = 'Strong';
        setPasswordFeedback(feedback);
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newPassword = e.target.value;
        setPassword(newPassword);
        checkPasswordStrength(newPassword);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        
        if (isLogin) {
            const loggedInUser = login(email, password);
            if (loggedInUser) {
                 if (rememberMe) {
                    localStorage.setItem('rememberedEmail', email);
                } else {
                    localStorage.removeItem('rememberedEmail');
                }
                if (loggedInUser.role === 'admin') {
                    navigate('/admin');
                } else {
                    navigate('/dashboard');
                }
            } else {
                setError('Invalid email or password.');
            }
        } else {
            // Handle Registration
            if (!name || !email || !password) {
                setError('Please fill in all fields.');
                return;
            }
            if (password !== confirmPassword) {
                setError('Passwords do not match.');
                return;
            }
            if (passwordStrength < 2) {
                setError('Password is too weak.');
                return;
            }

            const result = register(name, email, password);
            if (result.success) {
                setSuccess(result.message);
                setIsLogin(true);
                setPassword('');
                setConfirmPassword('');
                setName('');
            } else {
                setError(result.message);
            }
        }
    };
    
    const resetForm = () => {
        setError('');
        setSuccess('');
        setEmail('');
        setPassword('');
        setName('');
        setConfirmPassword('');
    };

    return (
        <div className="flex items-center justify-center min-h-[70vh] bg-gray-50 dark:bg-gray-900 px-4 py-12">
            <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 transform transition-all duration-500">
                <h2 className="text-3xl font-bold text-center mb-2">{isLogin ? 'Welcome Back!' : 'Create Account'}</h2>
                <p className="text-center text-gray-500 mb-6">{isLogin ? 'Login to continue to SOMAHAR' : 'Get started with your free account'}</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <div className="relative">
                            <label className="block mb-1 font-medium" htmlFor="name">Full Name</label>
                            <input type="text" id="name" placeholder="Siam Ahmed" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"/>
                        </div>
                    )}
                    <div>
                        <label className="block mb-1 font-medium" htmlFor="email">Email or Phone</label>
                        <input type="text" id="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"/>
                    </div>
                     <div className="relative">
                        <label className="block mb-1 font-medium" htmlFor="password">Password</label>
                        <input type={showPassword ? 'text' : 'password'} id="password" placeholder="••••••••" value={password} onChange={handlePasswordChange} className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"/>
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-10 text-gray-400">
                            {showPassword ? <EyeOffIcon className="w-5 h-5"/> : <EyeIcon className="w-5 h-5"/>}
                        </button>
                         {!isLogin && <PasswordStrengthMeter strength={passwordStrength} feedback={passwordFeedback} />}
                    </div>
                     {!isLogin && (
                         <div className="relative">
                            <label className="block mb-1 font-medium" htmlFor="confirmPassword">Confirm Password</label>
                            <input type={showConfirmPassword ? 'text' : 'password'} id="confirmPassword" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"/>
                             <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-10 text-gray-400">
                                {showConfirmPassword ? <EyeOffIcon className="w-5 h-5"/> : <EyeIcon className="w-5 h-5"/>}
                            </button>
                        </div>
                    )}

                    {isLogin && (
                        <div className="flex justify-between items-center text-sm">
                            <label className="flex items-center space-x-2">
                                <input type="checkbox" checked={rememberMe} onChange={() => setRememberMe(!rememberMe)} className="rounded text-primary-600 focus:ring-primary-500" />
                                <span>Remember me</span>
                            </label>
                            <Link to="/forgot-password" className="text-primary-500 hover:underline">Forgot password?</Link>
                        </div>
                    )}

                    {error && <p className="text-red-500 text-sm text-center animate-shake">{error}</p>}
                    {success && <p className="text-green-500 text-sm text-center">{success}</p>}

                    <button type="submit" className="w-full bg-primary-600 text-white py-3 rounded-md hover:bg-primary-700 transition font-bold text-lg">
                        {isLogin ? 'Login' : 'Sign Up'}
                    </button>
                </form>

                <div className="text-center mt-6 text-sm">
                    {isLogin ? "Don't have an account?" : "Already have an account?"}
                    <button onClick={() => { setIsLogin(!isLogin); resetForm(); }} className="text-primary-500 font-semibold ml-1 hover:underline">
                        {isLogin ? 'Sign Up' : 'Login'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
