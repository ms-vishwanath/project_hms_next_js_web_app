'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, Button, Skeleton, Modal, TextField, Label, Input, FieldError } from '@heroui/react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

interface Floor {
  id: string;
  name: string;
  created_at: string;
}

export default function FloorsPage() {
  const [floors, setFloors] = useState<Floor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [editFloor, setEditFloor] = useState<Floor | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const router = useRouter();

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm();

  const fetchFloors = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/floors');
      const data = await res.json();
      setFloors(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFloors();
  }, []);

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/floors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setIsOpen(false);
        reset();
        fetchFloors();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onEditSubmit = async (data: any) => {
    if (!editFloor) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/floors/${editFloor.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setIsEditOpen(false);
        setEditFloor(null);
        reset();
        fetchFloors();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditModal = (e: React.MouseEvent, floor: Floor) => {
    e.stopPropagation();
    setEditFloor(floor);
    setValue('name', floor.name);
    setIsEditOpen(true);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Floors</h1>
        <Button variant="primary" onPress={() => setIsOpen(true)}>Add Floor</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-full border rounded-xl p-4">
                <Skeleton className="h-6 w-1/2 rounded-lg mb-4" />
                <Skeleton className="h-4 w-1/3 rounded-lg" />
              </div>
            ))
          : floors.map((floor) => (
              <div 
                key={floor.id} 
                className="w-full bg-white border border-gray-100 rounded-2xl p-5 cursor-pointer hover:border-blue-400 hover:shadow-lg transition-all relative group flex flex-col justify-between h-40" 
                onClick={() => router.push(`/floors/${floor.id}`)}
              >
                <div className="flex justify-between items-start">
                  <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><path d="M9 22v-4h6v4"></path><path d="M8 6h.01"></path><path d="M16 6h.01"></path><path d="M12 6h.01"></path><path d="M12 10h.01"></path><path d="M12 14h.01"></path><path d="M16 10h.01"></path><path d="M16 14h.01"></path><path d="M8 10h.01"></path><path d="M8 14h.01"></path></svg>
                  </div>
                  <button 
                    onClick={(e) => openEditModal(e, floor)}
                    className="p-2 text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg hover:bg-blue-50"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                  </button>
                </div>
                
                <div className="mt-4">
                  <h3 className="text-xl font-bold text-gray-800 line-clamp-1">{floor.name}</h3>
                  <p className="text-gray-500 text-xs mt-1 font-medium tracking-wide uppercase">
                    Created {new Date(floor.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">Add New Floor</h2>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="flex flex-col gap-2 mb-6">
                <label className="text-sm font-medium">Floor Name</label>
                <input 
                  type="text"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  {...register('name', { required: 'Name is required' })} 
                  placeholder="e.g. 1st Floor" 
                />
                {errors.name && (
                  <p className="text-sm text-danger">{errors.name.message as string}</p>
                )}
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="ghost" onPress={() => { setIsOpen(false); reset(); }}>Cancel</Button>
                <Button variant="primary" type="submit" isPending={isSubmitting}>
                  Add
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">Edit Floor</h2>
            <form onSubmit={handleSubmit(onEditSubmit)}>
              <div className="flex flex-col gap-2 mb-6">
                <label className="text-sm font-medium">Floor Name</label>
                <input 
                  type="text"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  {...register('name', { required: 'Name is required' })} 
                  placeholder="e.g. 1st Floor" 
                />
                {errors.name && (
                  <p className="text-sm text-danger">{errors.name.message as string}</p>
                )}
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="ghost" onPress={() => { setIsEditOpen(false); setEditFloor(null); reset(); }}>Cancel</Button>
                <Button variant="primary" type="submit" isPending={isSubmitting}>
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
