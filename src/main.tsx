import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App.tsx';
import './index.css';
import './debugEnv'; 
import { GoogleOAuthProvider } from '@react-oauth/google';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
      <GoogleOAuthProvider clientId="989369604175-9ufheekbfsqsle8uajd2ibjg5qvnt6rv.apps.googleusercontent.com">
          <App />
      </GoogleOAuthProvider>
  </StrictMode>
);