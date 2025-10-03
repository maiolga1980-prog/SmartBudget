import { useEffect, useRef } from "react";
import { useLocation } from "wouter";

export function useVersionCheck() {
  const [, setLocation] = useLocation();
  const currentVersionRef = useRef<string | null>(null);

  useEffect(() => {
    const checkVersion = async () => {
      try {
        const response = await fetch('/api/version');
        const data = await response.json();
        const serverVersion = data.version;

        // First time - just store the version
        if (currentVersionRef.current === null) {
          currentVersionRef.current = serverVersion;
          return;
        }

        // If version changed - logout and redirect
        if (currentVersionRef.current !== serverVersion) {
          console.log('🔄 New version detected, logging out...');
          
          // Logout
          await fetch('/api/logout', { method: 'POST' });
          
          // Clear any cached data
          localStorage.clear();
          
          // Redirect to login
          setLocation('/login');
          
          // Reload the page to get the new version
          window.location.reload();
        }
      } catch (error) {
        console.error('Version check failed:', error);
      }
    };

    // Check immediately on mount
    checkVersion();

    // Check every 2 minutes
    const interval = setInterval(checkVersion, 2 * 60 * 1000);

    return () => clearInterval(interval);
  }, [setLocation]);
}
