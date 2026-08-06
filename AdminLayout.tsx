import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Trophy, 
  Users, 
  UserCircle, 
  Calendar, 
  Image as ImageIcon, 
  Radio, 
  Settings, 
  LogOut,
  Menu,
  ShieldAlert,
  ChevronRight,
  Bell,
  CreditCard
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Image from '../Image';
import { logAction } from '../../lib/audit';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { userProfile, logout, hasPermission } = useAuth();

  const NAV_ITEMS = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard, permission: 'dashboard' },
    { name: 'Tournaments', path: '/admin/tournaments', icon: Trophy, permission: 'tournaments' },
    { name: 'Cash Payments', path: '/admin/cash-payments', icon: CreditCard, permission: 'tournaments' },
    { name: 'Teams', path: '/admin/teams', icon: Users, permission: 'teams' },
    { name: 'Players', path: '/admin/players', icon: UserCircle, permission: 'players' },
    { name: 'Fixtures', path: '/admin/fixtures', icon: Calendar, permission: 'fixtures' },
    { name: 'Gallery', path: '/admin/gallery', icon: ImageIcon, permission: 'gallery' },
    { name: 'Live Stream', path: '/admin/live-stream', icon: Radio, permission: 'live' },
    { name: 'Users & Roles', path: '/admin/users', icon: ShieldAlert, permission: 'users' },
    { name: 'Settings', path: '/admin/settings', icon: Settings, permission: 'settings' },
  ];

  const handleLogout = async () => {
    try {
      if (userProfile) await logAction(userProfile, 'User Logout');
      await logout();
    } catch (error) {
      console.error('Logout error', error);
    }
  };

  const isActive = (path: string) => {
    if (path === '/admin') {
      return location.pathname === '/admin' || location.pathname === '/admin/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans overflow-hidden">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-50 w-72 bg-blue-950 text-white flex flex-col transform transition-transform duration-300 ease-in-out shadow-2xl lg:translate-x-0 lg:static lg:inset-auto
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="h-20 flex items-center justify-center border-b border-blue-900/50 px-6 bg-blue-950/80 backdrop-blur-md shrink-0">
          <Link to="/admin" className="text-2xl font-black uppercase tracking-wider text-white flex items-center group">
            <span className="bg-amber-500 text-blue-950 px-2 py-1 rounded-sm mr-2 group-hover:bg-white transition-colors">RSFL</span> 
            <span className="text-gray-300 group-hover:text-amber-500 transition-colors">Admin</span>
          </Link>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1.5">
          {NAV_ITEMS.filter(item => hasPermission(item.permission)).map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-4 py-3 text-sm font-bold uppercase tracking-wider rounded-sm transition-all group ${
                  active 
                    ? 'bg-amber-500 text-blue-950 shadow-md' 
                    : 'text-gray-400 hover:bg-blue-900/50 hover:text-white'
                }`}
              >
                <Icon className={`mr-4 h-5 w-5 ${active ? 'text-blue-950' : 'text-gray-500 group-hover:text-amber-500 transition-colors'}`} />
                <span className="flex-1">{item.name}</span>
                {active && <ChevronRight className="h-4 w-4 opacity-70" />}
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-blue-900/50 bg-blue-950/80 shrink-0">
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center px-4 py-3 text-sm font-bold uppercase tracking-wider rounded-sm text-red-400 border border-red-900/50 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all shadow-sm"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Sticky Top Navbar */}
        <header className="sticky top-0 bg-white h-20 border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-30 shadow-sm shrink-0">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 mr-4 rounded-md text-gray-500 hover:bg-gray-100 hover:text-blue-950 focus:outline-none transition-colors"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-xl font-black text-blue-950 uppercase tracking-widest hidden sm:block">
              {NAV_ITEMS.find(item => isActive(item.path))?.name || 'Dashboard'}
            </h1>
          </div>
          
          <div className="flex items-center space-x-6">
            <button className="text-gray-400 hover:text-amber-500 transition-colors relative">
              <Bell className="h-6 w-6" />
              <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
            </button>
            
            <div className="h-8 w-px bg-gray-200"></div>

            <Link to="/admin/profile" className="flex items-center space-x-3 group cursor-pointer hover:bg-gray-50 py-2 px-3 rounded-sm transition-colors">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-black text-blue-950 uppercase tracking-wider group-hover:text-amber-600 transition-colors">{userProfile?.name || 'Admin User'}</div>
                <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">{userProfile?.role || 'Admin'}</div>
              </div>
              <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center border-2 border-amber-500 overflow-hidden shadow-sm group-hover:shadow-md transition-shadow">
                {userProfile?.photo ? (
                  <img src={userProfile.photo} alt={userProfile.name} className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <UserCircle className="h-6 w-6 text-blue-900" />
                )}
              </div>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 p-4 sm:p-6 lg:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
