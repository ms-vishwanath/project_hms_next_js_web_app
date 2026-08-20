'use client';

import { Link, Button } from '@heroui/react';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { FaHome, FaLayerGroup, FaUsers, FaBars, FaTimes } from 'react-icons/fa';

export function TopNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const menuItems = [
    { label: 'Dashboard', href: '/dashboard', icon: <FaHome size={18} /> },
    { label: 'Floors', href: '/floors', icon: <FaLayerGroup size={18} /> },
    { label: 'Users', href: '/users', icon: <FaUsers size={18} /> },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left: Brand */}
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2 text-xl font-bold text-black">
            <span className="bg-black text-white px-2 py-1 rounded-md text-sm tracking-widest">HMS</span>
          </Link>
          
          {/* Desktop Nav */}
          <nav className="hidden sm:flex items-center gap-6">
            {menuItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                    isActive ? 'text-primary' : 'text-gray-500 hover:text-black'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:block">
            <Button variant="danger-soft" size="sm" onPress={handleLogout}>
              Logout
            </Button>
          </div>
          
          {/* Mobile Menu Toggle */}
          <button
            className="sm:hidden p-2 text-gray-500 hover:text-black transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {isMenuOpen && (
        <div className="sm:hidden border-t border-gray-200 bg-white">
          <nav className="flex flex-col space-y-2 px-4 py-4">
            {menuItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onPress={() => setIsMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                    isActive ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2 mt-2 border-t border-gray-100">
              <Button variant="danger-soft" className="w-full justify-start" onPress={handleLogout}>
                Logout
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
