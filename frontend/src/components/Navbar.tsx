import { Link, useNavigate } from 'react-router-dom';
import { Ticket, LogOut, Calendar, BookOpen, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="bg-indigo-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/events" className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <Ticket className="w-6 h-6" />
            EventHub
          </Link>

          {user ? (
            <div className="flex items-center gap-6">
              <Link to="/events" className="flex items-center gap-1 text-sm hover:text-indigo-200 transition-colors">
                <Calendar className="w-4 h-4" />
                Events
              </Link>
              <Link to="/my-bookings" className="flex items-center gap-1 text-sm hover:text-indigo-200 transition-colors">
                <BookOpen className="w-4 h-4" />
                My Bookings
              </Link>
              {isAdmin && (
                <Link to="/admin" className="flex items-center gap-1 text-sm hover:text-indigo-200 transition-colors">
                  <Settings className="w-4 h-4" />
                  Admin
                </Link>
              )}
              <div className="flex items-center gap-3 pl-4 border-l border-indigo-500">
                <span className="text-sm text-indigo-200">{user.name}</span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-sm hover:text-red-300 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm hover:text-indigo-200 transition-colors">Login</Link>
              <Link
                to="/register"
                className="text-sm bg-white text-indigo-700 px-4 py-1.5 rounded-full font-medium hover:bg-indigo-100 transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
