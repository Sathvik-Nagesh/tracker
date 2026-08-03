import React, { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
export function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [skillGoal, setSkillGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();
  
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Create user profile document
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          displayName,
          skillGoal,
          createdAt: serverTimestamp(),
        });
      }
      navigate('/');
    } catch (err: any) {
      let msg = 'Authentication failed.';
      if (err.code === 'auth/email-already-in-use') msg = 'This email is already registered. Please login.';
      else if (err.code === 'auth/weak-password') msg = 'Password must be at least 6 characters.';
      else if (err.code === 'auth/invalid-email') msg = 'Invalid email format.';
      else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') msg = 'Invalid email or password.';
      else msg = err.message; // fallback
      
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh]">
      <div className="w-full max-w-sm p-6 brutalist-border bg-surface brutalist-shadow">
        <h1 className="text-3xl font-display mb-6 text-center uppercase tracking-wider">
          {isLogin ? 'Terminal Login' : 'Initialize User'}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-xs uppercase font-bold text-gray-400 mb-1">Display Name</label>
                <input 
                  type="text"
                  required
                  className="w-full bg-bg border-2 border-border p-3 text-text focus:outline-none focus:border-green-neon transition-colors"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs uppercase font-bold text-gray-400 mb-1">Skill Goal (Optional)</label>
                <input 
                  type="text"
                  className="w-full bg-bg border-2 border-border p-3 text-text focus:outline-none focus:border-green-neon transition-colors"
                  placeholder="e.g. Learn React"
                  value={skillGoal}
                  onChange={(e) => setSkillGoal(e.target.value)}
                />
              </div>
            </>
          )}
          
          <div>
            <label className="block text-xs uppercase font-bold text-gray-400 mb-1">Email</label>
            <input 
              type="email"
              required
              className="w-full bg-bg border-2 border-border p-3 text-text focus:outline-none focus:border-green-neon transition-colors mono-digits"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          
          <div>
            <label className="block text-xs uppercase font-bold text-gray-400 mb-1">Password</label>
            <input 
              type="password"
              required
              className="w-full bg-bg border-2 border-border p-3 text-text focus:outline-none focus:border-green-neon transition-colors"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-green-neon text-bg font-display text-xl uppercase p-4 brutalist-border mt-4 hover:bg-opacity-90 active:scale-95 transition-transform"
          >
            {loading ? 'Processing...' : (isLogin ? 'Access' : 'Register')}
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <button onClick={() => setIsLogin(!isLogin)} className="text-gray-400 hover:text-green-neon underline transition-colors">
            {isLogin ? 'Create new account' : 'Already have an account?'}
          </button>
        </div>
        
        {!isLogin && (
          <p className="mt-4 text-xs text-gray-500 text-center">
            * By registering, you consent that your habit logs will be visible to everyone in this private group.
          </p>
        )}
      </div>
    </div>
  );
}
