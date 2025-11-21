
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import EyeIcon from '../components/icons/EyeIcon';
import EyeOffIcon from '../components/icons/EyeOffIcon';
import CheckCircleIcon from '../components/icons/CheckCircleIcon';

type Step = 'email' | 'otp' | 'reset' | 'success';

const ForgotPasswordPage: React.FC = () => {
    const [step, setStep] = useState<Step>('email');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleSendCode = (e: React.FormEvent) => {
        e.preventDefault();
        // Mock sending code
        console.log(`Sending OTP to ${email}`);
        setStep('otp');
    };

    const handleVerifyCode = (e: React.FormEvent) => {
        e.preventDefault();
        // Mock OTP verification
        if (otp === '123456') { // Mock OTP
            setError('');
            setStep('reset');
        } else {
            setError('Invalid OTP. Please try again.');
        }
    };
    
    const handleResetPassword = (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        setError('');
        console.log(`Password reset for ${email}`);
        setStep('success');
    };

    const renderStep = () => {
        switch(step) {
            case 'email':
                return (
                    <form onSubmit={handleSendCode}>
                        <h2 className="text-2xl font-bold text-center mb-2">Forgot Password</h2>
                        <p className="text-center text-gray-500 mb-6">Enter your email to receive a reset code.</p>
                        <div className="mb-4">
                            <label className="block mb-1 font-medium" htmlFor="email">Email</label>
                            <input type="email" id="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"/>
                        </div>
                        <button type="submit" className="w-full bg-primary-600 text-white py-3 rounded-md hover:bg-primary-700 font-bold">Send Reset Code</button>
                    </form>
                );
            case 'otp':
                 return (
                    <form onSubmit={handleVerifyCode}>
                        <h2 className="text-2xl font-bold text-center mb-2">Enter Code</h2>
                        <p className="text-center text-gray-500 mb-6">A 6-digit code has been sent to <br/><strong>{email}</strong>.</p>
                        <div className="mb-4">
                            <label className="block mb-1 font-medium" htmlFor="otp">Verification Code</label>
                            <input type="text" id="otp" placeholder="123456" value={otp} onChange={(e) => setOtp(e.target.value)} required className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 text-center text-lg tracking-[0.5em]"/>
                        </div>
                        {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}
                        <button type="submit" className="w-full bg-primary-600 text-white py-3 rounded-md hover:bg-primary-700 font-bold">Verify Code</button>
                    </form>
                );
            case 'reset':
                return (
                    <form onSubmit={handleResetPassword}>
                        <h2 className="text-2xl font-bold text-center mb-2">Set New Password</h2>
                        <p className="text-center text-gray-500 mb-6">Create a new, strong password.</p>
                         <div className="relative mb-4">
                            <label className="block mb-1 font-medium" htmlFor="newPassword">New Password</label>
                            <input type={showPassword ? 'text' : 'password'} id="newPassword" placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600"/>
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-9 text-gray-400">
                                {showPassword ? <EyeOffIcon className="w-5 h-5"/> : <EyeIcon className="w-5 h-5"/>}
                            </button>
                        </div>
                         <div className="mb-4">
                            <label className="block mb-1 font-medium" htmlFor="confirmPassword">Confirm New Password</label>
                            <input type="password" id="confirmPassword" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="w-full p-3 border rounded-md dark:bg-gray-700 dark:border-gray-600"/>
                        </div>
                        {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}
                        <button type="submit" className="w-full bg-primary-600 text-white py-3 rounded-md hover:bg-primary-700 font-bold">Reset Password</button>
                    </form>
                );
            case 'success':
                return (
                    <div className="text-center">
                        <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4"/>
                        <h2 className="text-2xl font-bold mb-2">Password Reset!</h2>
                        <p className="text-gray-500 mb-6">Your password has been successfully reset. You can now log in with your new password.</p>
                        <Link to="/login" className="w-full inline-block bg-primary-600 text-white py-3 rounded-md hover:bg-primary-700 font-bold">Back to Login</Link>
                    </div>
                );
        }
    };
    
    return (
        <div className="flex items-center justify-center min-h-[70vh] bg-gray-50 dark:bg-gray-900 px-4 py-12">
            <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                {renderStep()}
                 {step !== 'success' && (
                     <p className="text-center mt-6 text-sm">
                        Remember your password?
                        <Link to="/login" className="text-primary-500 font-semibold ml-1 hover:underline">
                            Login
                        </Link>
                    </p>
                 )}
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
