import { useEffect } from 'react';

const SignoutRedirect = () => {
  useEffect(() => {
    // Clear all auth data
    localStorage.clear();
    
    // Force a full page reload to clear all React state
    window.location.replace('/login');
  }, []);

  return (
    <div className="h-screen flex items-center justify-center bg-black text-white">
      <p>Signing out...</p>
    </div>
  );
};

export default SignoutRedirect;