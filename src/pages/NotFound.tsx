import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 to-red-900 text-white">
      <div className="text-center p-8 bg-gray-900/50 backdrop-blur-md rounded-2xl border border-purple-500/30 shadow-2xl">
        <h1 className="text-6xl font-extrabold mb-4 bg-gradient-to-r from-purple-400 to-red-400 bg-clip-text text-transparent">404</h1>
        <p className="text-2xl font-medium mb-6 text-gray-300">Oops! This page vanished</p>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          The route <span className="text-purple-400 font-mono">"{location.pathname}"</span> doesn't exist or has been moved.
        </p>
        <a 
          href="/" 
          className="inline-block px-8 py-3 bg-gradient-to-r from-purple-600 to-red-600 hover:from-purple-700 hover:to-red-700 text-white font-bold rounded-lg transition-all transform hover:scale-105 shadow-lg"
        >
          Return Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
