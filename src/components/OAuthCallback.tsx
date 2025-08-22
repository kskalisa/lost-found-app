// src/components/OAuthCallback.tsx
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const OAuthCallback = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // If user is set (meaning OAuth was successful), redirect to home
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh' 
    }}>
      <div>Completing OAuth login...</div>
    </div>
  );
};

export default OAuthCallback;