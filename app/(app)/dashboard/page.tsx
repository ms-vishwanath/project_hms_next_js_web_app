'use client';

import { useAuthStore } from '@/store/useAuthStore';
import { useEffect, useState } from 'react';
import { FaUsers, FaLayerGroup, FaDoorOpen } from 'react-icons/fa';
import { Spinner } from '@heroui/react';

interface Stats {
  users: number;
  floors: number;
  rooms: number;
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/stats');
        const data = await res.json();
        setStats(data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="flex flex-col gap-8 h-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Dashboard</h1>
          <p className="text-lg text-gray-500 mt-2">
            Welcome back, <span className="font-semibold text-primary">{user?.username}</span>!
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="w-full flex flex-col gap-4 justify-center items-center py-20">
          <Spinner size="lg" />
          <p className="text-default-500 font-medium">Loading dashboard stats...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Users Stat */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-6 hover:shadow-md transition-shadow">
            <div className="bg-blue-100 text-blue-600 p-4 rounded-xl flex-shrink-0">
              <FaUsers size={32} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">{stats?.users || 0}</h3>
            </div>
          </div>

          {/* Floors Stat */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-6 hover:shadow-md transition-shadow">
            <div className="bg-green-100 text-green-600 p-4 rounded-xl flex-shrink-0">
              <FaLayerGroup size={32} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Floors</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">{stats?.floors || 0}</h3>
            </div>
          </div>

          {/* Rooms Stat */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-6 hover:shadow-md transition-shadow">
            <div className="bg-purple-100 text-purple-600 p-4 rounded-xl flex-shrink-0">
              <FaDoorOpen size={32} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Rooms</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">{stats?.rooms || 0}</h3>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
