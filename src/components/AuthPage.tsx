import React, { useState, useEffect } from 'react';
import { Loader2, Mail, Lock, User, AlertCircle, X, ChevronRight, Laptop } from 'lucide-react';
import { auth, googleProvider, isFirebaseConfigured } from '@/lib/firebase';
import { signInWithPopup } from 'firebase/auth';

interface AuthPageProps {
  onSuccess: (user: { name: string; email: string }) => void;
}

const RobotFace = ({ isHovering }: { isHovering: boolean }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      setMousePos({ x, y });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const eyeOffsetX = mousePos.x * 20; 
  const eyeOffsetY = mousePos.y * 20;
  const faceOffsetX = mousePos.x * 12;
  const faceOffsetY = mousePos.y * 12;
  const headOffsetX = mousePos.x * 6;
  const headOffsetY = mousePos.y * 6;
  const bodyOffsetX = mousePos.x * 3;
  const bodyOffsetY = mousePos.y * 3;

  const Eye = () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4.5" strokeLinecap="round" className="drop-shadow-[0_0_12px_rgba(255,255,255,1)]">
      <path d="M 3 15 Q 12 1 21 15" />
    </svg>
  );

  const Smile = () => (
    <svg width="44" height="22" viewBox="0 0 32 16" fill="none" stroke="white" strokeWidth="4.5" strokeLinecap="round" className="drop-shadow-[0_0_12px_rgba(255,255,255,1)]">
      <path d="M 4 2 Q 16 22 28 2" />
    </svg>
  );

  return (
    <div className="relative w-full h-full min-h-[620px] flex items-center justify-center bg-transparent overflow-hidden" style={{ perspective: '1000px' }}>
      
      <div className="relative flex flex-col items-center justify-center">
        
        {/* Head */}
        <div 
          className="relative w-56 h-48 bg-[radial-gradient(ellipse_at_top_left,#4a4c52,#0a0a0c)] rounded-[5.5rem] shadow-[-10px_15px_30px_rgba(0,0,0,0.8),inset_5px_10px_20px_rgba(255,255,255,0.2),inset_-5px_-10px_20px_rgba(0,0,0,0.9)] flex flex-col items-center justify-center z-20 transition-transform duration-75 ease-out"
          style={{ transform: `translate(${headOffsetX}px, ${headOffsetY}px) rotateY(${mousePos.x * 15}deg) rotateX(${-mousePos.y * 15}deg)` }}
        >
          {/* Top highlight */}
          <div className="absolute top-2 right-10 w-24 h-6 bg-white/10 rounded-[100%] blur-[4px] rotate-12 pointer-events-none" />

          {/* Left Ear */}
          <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-5 h-20 bg-[radial-gradient(ellipse_at_left,#3a3c42,#0a0a0c)] rounded-l-[1rem] shadow-[-5px_10px_15px_rgba(0,0,0,0.8),inset_2px_5px_5px_rgba(255,255,255,0.2)] flex items-center justify-center -z-10">
            <div className="w-1.5 h-12 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,1)]" />
          </div>
          {/* Right Ear */}
          <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-5 h-20 bg-[radial-gradient(ellipse_at_right,#3a3c42,#0a0a0c)] rounded-r-[1rem] shadow-[5px_10px_15px_rgba(0,0,0,0.8),inset_-2px_5px_5px_rgba(255,255,255,0.2)] flex items-center justify-center -z-10">
            <div className="w-1.5 h-12 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,1)]" />
          </div>

          {/* Inner Face Screen */}
          <div 
            className="w-44 h-36 bg-[#030303] rounded-[4rem] shadow-[inset_0_10px_25px_rgba(0,0,0,1)] flex flex-col items-center justify-center relative overflow-hidden transition-transform duration-75 ease-out"
            style={{ transform: `translate(${faceOffsetX - headOffsetX}px, ${faceOffsetY - headOffsetY}px)` }}
          >
            {/* Top highlight only, no harsh dome reflection */}
            <div className="absolute top-1 left-6 w-16 h-6 bg-white/[0.05] rounded-[100%] blur-[3px] rotate-[-10deg] pointer-events-none z-20" />

            {isHovering ? (
              <div className="absolute inset-0 flex items-center bg-[#030303] overflow-hidden rounded-[4rem] z-10">
                <style>
                  {`
                    @keyframes scanline {
                      0% { transform: translateX(0%); }
                      100% { transform: translateX(-50%); }
                    }
                    .animate-scanline {
                      animation: scanline 4s linear infinite;
                    }
                  `}
                </style>
                <div className="flex w-[200%] animate-scanline">
                  <div className="flex w-1/2 justify-around items-center px-2">
                    <span className="text-white/90 font-mono text-[11px] tracking-[0.2em] whitespace-nowrap drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]">
                      ⚡ ULTRA-FAST AI PROCESSING &nbsp;//&nbsp; 🎨 IMAGE GENERATION &nbsp;//&nbsp; 🎬 VIDEO STUDIO &nbsp;//&nbsp; 🔒 SECURE &amp; PRIVATE &nbsp;//&nbsp; 💡 CREATIVE ASSISTANT &nbsp;//&nbsp;
                    </span>
                  </div>
                  <div className="flex w-1/2 justify-around items-center px-2">
                    <span className="text-white/90 font-mono text-[11px] tracking-[0.2em] whitespace-nowrap drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]">
                      ⚡ ULTRA-FAST AI PROCESSING &nbsp;//&nbsp; 🎨 IMAGE GENERATION &nbsp;//&nbsp; 🎬 VIDEO STUDIO &nbsp;//&nbsp; 🔒 SECURE &amp; PRIVATE &nbsp;//&nbsp; 💡 CREATIVE ASSISTANT &nbsp;//&nbsp;
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div 
                className="flex flex-col items-center gap-1 transition-transform duration-75 ease-out z-10"
                style={{ transform: `translate(${eyeOffsetX - faceOffsetX}px, ${eyeOffsetY - faceOffsetY}px)` }}
              >
                {/* Eyes */}
                <div className="flex gap-5">
                  <Eye />
                  <Eye />
                </div>
                {/* Smile */}
                <div className="mt-2">
                  <Smile />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Body Container */}
        <div className="relative -mt-4 flex flex-col items-center z-10">
          
          {/* Torso */}
          <div className="w-[10rem] h-44 bg-[radial-gradient(ellipse_at_top_left,#4a4c52,#050505)] rounded-[4rem] rounded-b-[5rem] shadow-[-10px_20px_30px_rgba(0,0,0,0.8),inset_5px_10px_20px_rgba(255,255,255,0.15),inset_-5px_-10px_30px_rgba(0,0,0,0.9)] relative flex flex-col justify-center items-center z-10 overflow-hidden">
            {/* Chest Glow Circle */}
            <div className="absolute right-6 top-10 w-12 h-12 border-[5px] border-white rounded-full shadow-[0_0_20px_rgba(255,255,255,1),inset_0_0_15px_rgba(255,255,255,0.5)] drop-shadow-[0_0_10px_rgba(255,255,255,0.8)] opacity-95" />
            
            {/* Belly shadow to give spherical volume */}
            <div className="absolute bottom-[-20px] w-[120%] h-16 bg-black/60 rounded-t-[100%] blur-[10px]" />
          </div>

          {/* Left Arm */}
          <div className="absolute -left-7 top-8 flex flex-col items-center origin-top rotate-[20deg] -z-10">
            {/* Shoulder */}
            <div className="w-10 h-10 bg-[radial-gradient(ellipse_at_top_left,#4a4c52,#050505)] rounded-[1.5rem] shadow-[-5px_10px_15px_rgba(0,0,0,0.6),inset_2px_4px_10px_rgba(255,255,255,0.2)]" /> 
            {/* Upper arm */}
            <div className="w-3 h-10 bg-[#050505] shadow-inner -mt-3" /> 
            {/* Forearm Cuff */}
            <div className="w-10 h-14 bg-[radial-gradient(ellipse_at_top_left,#4a4c52,#050505)] rounded-[1rem] -mt-2 shadow-[-5px_10px_15px_rgba(0,0,0,0.6),inset_2px_4px_10px_rgba(255,255,255,0.2)]" /> 
            {/* Fingers */}
            <div className="flex gap-0.5 mt-1 opacity-90 rotate-[-10deg]">
              <div className="w-2 h-6 bg-[linear-gradient(to_bottom,#2a2c35,#050505)] rounded-full" />
              <div className="w-2 h-7 bg-[linear-gradient(to_bottom,#2a2c35,#050505)] rounded-full" />
              <div className="w-2 h-6 bg-[linear-gradient(to_bottom,#2a2c35,#050505)] rounded-full" />
            </div>
          </div>

          {/* Right Arm */}
          <div className="absolute -right-7 top-8 flex flex-col items-center origin-top -rotate-[20deg] -z-10">
            {/* Shoulder */}
            <div className="w-10 h-10 bg-[radial-gradient(ellipse_at_top_right,#4a4c52,#050505)] rounded-[1.5rem] shadow-[5px_10px_15px_rgba(0,0,0,0.6),inset_-2px_4px_10px_rgba(255,255,255,0.2)]" />
            <div className="w-3 h-10 bg-[#050505] shadow-inner -mt-3" />
            {/* Forearm Cuff */}
            <div className="w-10 h-14 bg-[radial-gradient(ellipse_at_top_right,#4a4c52,#050505)] rounded-[1rem] -mt-2 shadow-[5px_10px_15px_rgba(0,0,0,0.6),inset_-2px_4px_10px_rgba(255,255,255,0.2)]" />
            {/* Fingers */}
            <div className="flex gap-0.5 mt-1 opacity-90 rotate-[10deg]">
              <div className="w-2 h-6 bg-[linear-gradient(to_bottom,#2a2c35,#050505)] rounded-full" />
              <div className="w-2 h-7 bg-[linear-gradient(to_bottom,#2a2c35,#050505)] rounded-full" />
              <div className="w-2 h-6 bg-[linear-gradient(to_bottom,#2a2c35,#050505)] rounded-full" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default function AuthPage({ onSuccess }: AuthPageProps) {
  const [isHoveringForm, setIsHoveringForm] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // States for Sandbox Google Account Chooser popup
  const [showChooser, setShowChooser] = useState(false);
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [newGoogleName, setNewGoogleName] = useState('');
  const [newGoogleEmail, setNewGoogleEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
    const payload = isLogin
      ? { email, password }
      : { name, email, password };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong.');
      }

      setMessage(data.message);

      setTimeout(() => {
        if (isLogin) {
          onSuccess(data.user);
        } else {
          onSuccess({ name: payload.name || name, email });
        }
      }, 800);

    } catch (err: any) {
      setError(err.message || 'Failed to authenticate. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Google Authentication Router (Real Firebase or Sandbox Chooser Popup)
  const handleGoogleLogin = async () => {
    setError('');
    setMessage('');

    if (isFirebaseConfigured) {
      setIsLoading(true);
      try {
        // 1. Authenticate with real Firebase OAuth Sign-In Popup
        const result = await signInWithPopup(auth, googleProvider);
        const fbUser = result.user;

        if (!fbUser.email) {
          throw new Error('Google Account is missing an email address.');
        }

        const payload = {
          name: fbUser.displayName || 'Google User',
          email: fbUser.email,
          googleId: fbUser.uid
        };

        // Save Google profile to the local JSON database backend
        const response = await fetch('/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error);

        setMessage('Successfully logged in with Google!');
        setTimeout(() => {
          onSuccess(data.user);
        }, 800);

      } catch (err: any) {
        console.error('Google Auth Error:', err);
        setError(err.message || 'Google authentication failed.');
      } finally {
        setIsLoading(false);
      }
    } else {
      // 2. Open the gorgeous custom Google Accounts Chooser popup (Sandbox Mode)
      setShowChooser(true);
    }
  };

  // Process chosen/added account in the Sandbox mode
  const handleSelectSandboxAccount = async (chosenName: string, chosenEmail: string) => {
    setShowChooser(false);
    setIsLoading(true);
    setError('');
    setMessage('Connecting to Google Sandbox...');

    try {
      const payload = {
        name: chosenName,
        email: chosenEmail,
        googleId: `google-mock-${Date.now()}`
      };

      const response = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save Google account.');
      }

      setMessage('Sandbox Google Login successful!');
      setTimeout(() => {
        onSuccess(data.user);
      }, 800);

    } catch (err: any) {
      setError(err.message || 'Sandbox connection failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-screen min-h-dvh flex items-center justify-center bg-[#1e1f29] relative overflow-x-hidden overflow-y-auto font-sans px-4 py-6">
      {/* Abstract Glowing Gradients background */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-blue-600/10 blur-[100px] top-[-100px] left-[-100px]" />
      <div className="absolute w-[500px] h-[500px] rounded-full bg-[#10a37f]/10 blur-[100px] bottom-[-100px] right-[-100px]" />

      <div className="relative z-10 grid w-full max-w-6xl items-center gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="hidden min-h-[620px] flex-col items-center justify-center lg:flex relative">
          <div className="relative w-full h-full min-h-[500px] flex items-center justify-center">
            <RobotFace isHovering={isHoveringForm} />
          </div>
        </div>

        {/* Main card */}
        <div 
          className="w-full max-w-md justify-self-center bg-[#2d2f3f]/65 backdrop-blur-xl border border-gray-700/80 p-5 sm:p-8 rounded-2xl shadow-2xl flex flex-col items-center"
          onMouseEnter={() => setIsHoveringForm(true)}
          onMouseLeave={() => setIsHoveringForm(false)}
        >

          {/* Title branding */}
          <div className="flex flex-col items-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-black flex items-center justify-center shadow-lg shadow-cyan-950/40 mb-3 overflow-hidden border border-cyan-300/20">
              <img src="/aman-logo.svg" alt="Aman AI logo" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight text-center">Welcome to Aman AI</h1>
            <p className="text-gray-400 text-xs mt-1">
              {isLogin ? 'Log in to continue your conversations' : 'Create an account to start your journey'}
            </p>
          </div>

          {/* Dynamic Errors / Info Alert banner */}
          {error && (
            <div className="w-full bg-red-500/15 border border-red-500/30 text-red-300 px-4 py-3 rounded-lg text-xs flex items-center gap-2 mb-4 select-none animate-shake">
              <AlertCircle size={14} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div className="w-full bg-green-500/15 border border-green-500/30 text-green-300 px-4 py-3 rounded-lg text-xs flex items-center gap-2 mb-4 select-none">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>{message}</span>
            </div>
          )}

          {/* Credentials Form */}
          <form onSubmit={handleSubmit} className="w-full space-y-4">
            {!isLogin && (
              <div className="relative">
                <label className="text-xs font-semibold text-gray-400 uppercase select-none block mb-1">Full Name</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-gray-500"><User size={16} /></span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aman medatwal"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#1e202b] border border-gray-700/80 rounded-xl px-10 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-gray-600"
                  />
                </div>
              </div>
            )}

            <div className="relative">
              <label className="text-xs font-semibold text-gray-400 uppercase select-none block mb-1">Email Address</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-gray-500"><Mail size={16} /></span>
                <input
                  type="email"
                  required
                  placeholder="aman@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1e202b] border border-gray-700/80 rounded-xl px-10 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-gray-600"
                />
              </div>
            </div>

            <div className="relative">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-gray-400 uppercase select-none">Password</label>
                {isLogin && <a href="#" className="text-xs text-blue-400 hover:underline">Forgot?</a>}
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-gray-500"><Lock size={16} /></span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#1e202b] border border-gray-700/80 rounded-xl px-10 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-gray-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-650 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl py-2.5 text-sm font-semibold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : (isLogin ? 'Log In' : 'Sign Up')}
            </button>
          </form>

          {/* Divider */}
          <div className="w-full flex items-center gap-3 my-5 select-none">
            <div className="flex-1 h-[1px] bg-gray-700" />
            <span className="text-gray-500 text-xs font-semibold uppercase">Or continue with</span>
            <div className="flex-1 h-[1px] bg-gray-700" />
          </div>

          {/* Google Authentication Button */}
          <button
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="w-full bg-[#1e202b] hover:bg-gray-800 border border-gray-700/80 rounded-xl py-2.5 text-sm text-gray-200 font-semibold flex items-center justify-center gap-2.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                {/* Google G logo SVG */}
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-5.136 4.114A5.59 5.59 0 0 1 8.4 12.928a5.59 5.59 0 0 1 5.59-5.586c2.203 0 4.12 1.285 5.048 3.143l3.614-2.828C20.61 4.542 16.636 2.4 12 2.4c-5.304 0-9.6 4.296-9.6 9.6s4.296 9.6 9.6 9.6c4.92 0 9.12-3.486 9.548-8.229h-9.308Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M2.4 12c0-1.815.503-3.514 1.386-4.966l-3.614 2.828C.06 10.97 0 11.48 0 12c0 .52.06 1.03.172 1.526l3.614-2.828A5.534 5.534 0 0 1 2.4 12Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 21.6c3.21 0 6.012-1.258 7.91-3.286l-3.614-2.828c-1.12.78-2.54 1.258-4.296 1.258-3.078 0-5.59-2.514-5.59-5.586a5.59 5.59 0 0 1 5.59-5.586c1.756 0 3.176.478 4.296 1.258l3.614-2.828C18.012 3.857 15.21 2.6 12 2.6c-5.304 0-9.6 4.296-9.6 9.6s4.296 9.6 9.6 9.6Z"
                  />
                  <path
                    fill="#4285F4"
                    d="M21.548 13.371C21.9 12.83 22 12.228 22 12c0-.52-.06-1.03-.172-1.526H12v4.114h5.548c-.244.97-.836 1.776-1.61 2.37l3.61 2.829c2.046-1.886 2.0-6.416 2.0-6.416Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </>
            )}
          </button>

          {/* Toggle link */}
          <div className="mt-6 text-sm text-gray-400 select-none">
            {isLogin ? "New to Aman AI? " : "Already have an account? "}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setMessage('');
              }}
              disabled={isLoading}
              className="text-blue-400 font-semibold hover:underline bg-transparent border-none cursor-pointer disabled:opacity-50"
            >
              {isLogin ? 'Create Account' : 'Log In'}
            </button>
          </div>

        </div>
      </div>

      {/* ========================================== */}
      {/* GOOGLE ACCOUNTS CHOOSER MODAL (SANDBOX MODE) */}
      {/* ========================================== */}
      {showChooser && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">

          {/* OS Window Container simulating Chrome Google Accounts dialog */}
          <div className="w-full max-w-sm bg-[#1b1c1e] rounded-xl border border-gray-700 overflow-hidden shadow-2xl flex flex-col font-sans text-gray-200">

            {/* Mock Windows/macOS title bar */}
            <div className="flex justify-between items-center bg-[#252629] px-4 py-2 border-b border-gray-800 select-none">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#EA4335] opacity-80" />
                <span className="text-[11px] text-gray-400 font-medium truncate">Sign in – Google accounts – Google Chrome</span>
              </div>
              <button
                onClick={() => {
                  setShowChooser(false);
                  setIsAddingAccount(false);
                }}
                className="text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            {/* Google Identity Brand Header */}
            <div className="p-6 pb-4 flex flex-col items-center border-b border-gray-800 bg-[#1b1c1e]">
              {/* Google Brand Logo */}
              <div className="flex items-center gap-1.5 mb-5 select-none">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span className="text-gray-400 font-semibold text-sm">Sign in with Google</span>
              </div>

              {/* Title Header matches prompt layout exactly */}
              <div className="w-full text-center">
                <h2 className="text-xl text-white font-normal">Choose an account</h2>
                <p className="text-sm text-blue-400 mt-1 select-none">
                  to continue to <span className="font-semibold text-gray-200">Aman AI</span>
                </p>
              </div>
            </div>

            {/* Content Options List */}
            <div className="p-4 bg-[#1b1c1e] flex-1 overflow-y-auto max-h-[220px]">
              {!isAddingAccount ? (
                <div className="space-y-1">

                  {/* Account List Item 1: Aman Medatwal (Exact match to uploaded prompt image!) */}
                  <button
                    onClick={() => handleSelectSandboxAccount('Aman Medatwal', 'aman.medatwal@jigrotech.com')}
                    className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-800 transition-colors group text-left cursor-pointer border border-transparent hover:border-gray-700/60"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      {/* Circle Letter "A" Avatar */}
                      <div className="w-9 h-9 rounded-full bg-[#1A73E8] flex items-center justify-center font-semibold text-white text-base select-none flex-shrink-0">
                        A
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-sm font-semibold text-white tracking-tight leading-tight">Aman Medatwal</span>
                        <span className="text-xs text-gray-400 truncate mt-0.5">aman.medatwal@jigrotech.com</span>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>

                  <div className="h-[1px] bg-gray-800 my-1" />

                  {/* Option 2: Use another account (Interactive Sandbox expansion!) */}
                  <button
                    onClick={() => setIsAddingAccount(true)}
                    className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-800 transition-colors group text-left cursor-pointer border border-transparent hover:border-gray-700/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400 flex-shrink-0">
                        <User size={16} />
                      </div>
                      <span className="text-sm font-medium text-gray-300">Use another account</span>
                    </div>
                    <ChevronRight size={16} className="text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>

                </div>
              ) : (
                /* Dynamic Sandbox Account Creation Form */
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newGoogleName.trim() && newGoogleEmail.trim()) {
                      handleSelectSandboxAccount(newGoogleName.trim(), newGoogleEmail.trim());
                    }
                  }}
                  className="space-y-3 p-1 animate-fadeIn"
                >
                  <div>
                    <label className="text-[10px] font-semibold text-gray-400 uppercase select-none block mb-1">Google Profile Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rahul Sharma"
                      value={newGoogleName}
                      onChange={(e) => setNewGoogleName(e.target.value)}
                      className="w-full bg-[#121314] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-gray-400 uppercase select-none block mb-1">Google Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="rahul@gmail.com"
                      value={newGoogleEmail}
                      onChange={(e) => setNewGoogleEmail(e.target.value)}
                      className="w-full bg-[#121314] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingAccount(false)}
                      className="flex-1 bg-transparent hover:bg-gray-800 border border-gray-700 text-gray-300 rounded-lg py-1.5 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-1.5 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Sign In
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Google Terms / Policies bottom notes (Exact match to prompt!) */}
            <div className="p-5 bg-[#1b1c1e] text-[11px] text-gray-500 leading-normal border-t border-gray-800 select-none">
              Before using this app, you can review Aman AI's <a href="#" className="text-blue-400 hover:underline">Privacy Policy</a> and <a href="#" className="text-blue-400 hover:underline">Terms of Service</a>.
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
