'use client';

import { useEffect, useState, useMemo } from 'react';
import { Spinner } from '@heroui/react';
import { FaSearch } from 'react-icons/fa';

// AG Grid Imports
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry, ColDef, themeQuartz } from 'ag-grid-community';

ModuleRegistry.registerModules([AllCommunityModule]);

interface User {
  id: string;
  username: string;
  created_at: string;
  room_number: string | null;
  floor_name: string | null;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const rowsPerPage = 15;

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', password: '' });
  const [errorMsg, setErrorMsg] = useState('');

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      setUsers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const onAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
      if (res.ok) {
        setIsAddOpen(false);
        setNewUser({ username: '', password: '' });
        fetchUsers();
      } else {
        const data = await res.json();
        setErrorMsg(data.message || 'Failed to create user');
      }
    } catch (err) {
      setErrorMsg('An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredUsers = useMemo(() => {
    if (!searchQuery) return users;
    const lowerQuery = searchQuery.toLowerCase();
    return users.filter(user => 
      user.username.toLowerCase().includes(lowerQuery) ||
      (user.room_number && user.room_number.includes(lowerQuery)) ||
      (user.floor_name && user.floor_name.toLowerCase().includes(lowerQuery))
    );
  }, [users, searchQuery]);

  const pages = Math.ceil(filteredUsers.length / rowsPerPage) || 1;

  const paginatedUsers = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    return filteredUsers.slice(start, end);
  }, [page, filteredUsers, rowsPerPage]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  const colDefs = useMemo<ColDef<User>[]>(() => [
    { field: 'username', headerName: 'USERNAME', flex: 1, minWidth: 150 },
    { 
      field: 'room_number', 
      headerName: 'LAST UPDATED LOCATION', 
      flex: 1,
      minWidth: 200,
      valueGetter: (params) => {
        if (!params.data) return '';
        if (params.data.room_number) {
          return `${params.data.floor_name} - Room ${params.data.room_number}`;
        }
        return 'Unknown';
      }
    }
  ], []);

  return (
    <div className="flex flex-col gap-6 h-full pb-10">
      <div className="flex justify-between items-end gap-4">
        <h1 className="text-3xl font-bold">Users</h1>
        <div className="flex gap-4 w-full max-w-md justify-end">
          <div className="relative w-full max-w-xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="text-default-400 text-sm" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsAddOpen(true)}
            className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 whitespace-nowrap"
          >
            Add User
          </button>
        </div>
      </div>

      <div className="w-full flex-1 min-h-[500px]">
        {isLoading ? (
          <div className="w-full h-full flex flex-col gap-3 justify-center items-center py-10 border rounded-xl bg-gray-50/50">
            <Spinner />
            <span className="text-default-500 font-medium text-sm">Loading users data...</span>
          </div>
        ) : (
          <AgGridReact
            theme={themeQuartz}
            rowData={paginatedUsers}
            columnDefs={colDefs}
            domLayout="autoHeight"
            overlayNoRowsTemplate={
              '<span class="ag-overlay-no-rows-center">No users found</span>'
            }
          />
        )}
      </div>

      {!isLoading && filteredUsers.length > 0 && (
        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl border">
          <span className="text-default-500 text-sm font-medium ml-2">
            Showing {((page - 1) * rowsPerPage) + 1} to {Math.min(page * rowsPerPage, filteredUsers.length)} of {filteredUsers.length} users
          </span>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-3 py-1 rounded-md bg-white border text-sm font-medium disabled:opacity-50 hover:bg-gray-50"
            >
              Previous
            </button>
            <div className="flex gap-1">
              {Array.from({ length: pages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium ${
                    page === i + 1 
                      ? 'bg-primary text-white' 
                      : 'bg-white border text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button
              onClick={() => setPage(Math.min(pages, page + 1))}
              disabled={page === pages}
              className="px-3 py-1 rounded-md bg-white border text-sm font-medium disabled:opacity-50 hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">Add New User</h2>
            <form onSubmit={onAddUser}>
              <div className="flex flex-col gap-4 mb-6">
                <div>
                  <label className="text-sm font-medium">Username</label>
                  <input 
                    type="text"
                    required
                    className="w-full px-3 py-2 mt-1 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    value={newUser.username}
                    onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                    placeholder="Enter username" 
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Password</label>
                  <input 
                    type="password"
                    required
                    className="w-full px-3 py-2 mt-1 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    value={newUser.password}
                    onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                    placeholder="Enter password" 
                  />
                </div>
                {errorMsg && (
                  <p className="text-sm text-danger">{errorMsg}</p>
                )}
              </div>
              <div className="flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 font-medium disabled:opacity-50 flex items-center gap-2"
                >
                  {isSubmitting ? <Spinner size="sm" color="current" /> : "Add User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
