'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, Button, Skeleton, Modal, TextField, Label, Input, FieldError } from '@heroui/react';
import { useForm } from 'react-hook-form';
import { useParams } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';

interface Room {
  id: string;
  floor_id: string;
  room_number: string;
  created_at: string;
  updated_at: string;
  user_count?: string | number;
}

export default function RoomsPage() {
  const { id: floorId } = useParams() as { id: string };
  const [rooms, setRooms] = useState<Room[]>([]);
  const [floorName, setFloorName] = useState<string>('Loading...');
  const [isLoading, setIsLoading] = useState(true);
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [editRoom, setEditRoom] = useState<Room | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm();

  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch rooms
      const roomsRes = await fetch(`/api/floors/${floorId}/rooms`);
      const roomsData = await roomsRes.json();
      setRooms(roomsData);

      // Fetch specific floor (returns array, we take index 0)
      const floorRes = await fetch(`/api/floors?id=${floorId}`);
      const floorData = await floorRes.json();
      if (floorData && floorData.length > 0) {
        setFloorName(floorData[0].name);
      } else {
        setFloorName('Unknown Floor');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [floorId]);

  const onAddRoom = async (data: any) => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/floors/${floorId}/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setIsAddOpen(false);
        reset();
        fetchData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onEditSubmit = async (data: any) => {
    if (!editRoom) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/rooms/${editRoom.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setIsEditOpen(false);
        setEditRoom(null);
        reset();
        fetchData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditModal = (e: React.MouseEvent, room: Room) => {
    e.stopPropagation();
    setEditRoom(room);
    setValue('room_number', room.room_number);
    setIsEditOpen(true);
  };

  const qrUrl = selectedRoom 
    ? `${typeof window !== 'undefined' ? window.location.origin : ''}/scan?roomId=${selectedRoom.id}`
    : '';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">{floorName} - Rooms</h1>
        <Button variant="primary" onPress={() => setIsAddOpen(true)}>Add Room</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-full border rounded-xl p-4">
                <Skeleton className="h-6 w-1/2 rounded-lg mb-4" />
                <Skeleton className="h-4 w-1/3 rounded-lg" />
              </div>
            ))
          : rooms.map((room) => (
              <div 
                key={room.id} 
                className="w-full bg-white border border-gray-100 rounded-2xl p-5 cursor-pointer hover:border-purple-400 hover:shadow-lg transition-all relative group flex flex-col justify-between h-40" 
                onClick={() => setSelectedRoom(room)}
              >
                <div className="flex justify-between items-start">
                  <div className="bg-purple-50 text-purple-600 p-3 rounded-xl">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12"></path><path d="M14 8h6a2 2 0 0 1 2 2v8"></path><path d="M2 22h20"></path><path d="M18 14h.01"></path></svg>
                  </div>
                  <button 
                    onClick={(e) => openEditModal(e, room)}
                    className="p-2 text-gray-400 hover:text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg hover:bg-purple-50"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                  </button>
                </div>
                
                <div className="mt-4">
                  <h3 className="text-xl font-bold text-gray-800 line-clamp-1">Room {room.room_number}</h3>
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-gray-500 text-xs font-medium tracking-wide uppercase">
                      Created {new Date(room.created_at).toLocaleDateString()}
                    </p>
                    <div className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                      {room.user_count || 0}
                    </div>
                  </div>
                </div>
              </div>
            ))}
      </div>

      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">Add New Room</h2>
            <form onSubmit={handleSubmit(onAddRoom)}>
              <div className="flex flex-col gap-2 mb-6">
                <label className="text-sm font-medium">Room Number</label>
                <input 
                  type="text"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  {...register('room_number', { required: 'Room number is required' })} 
                  placeholder="e.g. 101" 
                />
                {errors.room_number && (
                  <p className="text-sm text-danger">{errors.room_number.message as string}</p>
                )}
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="ghost" onPress={() => { setIsAddOpen(false); reset(); }}>Cancel</Button>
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
            <h2 className="text-xl font-bold mb-4">Edit Room</h2>
            <form onSubmit={handleSubmit(onEditSubmit)}>
              <div className="flex flex-col gap-2 mb-6">
                <label className="text-sm font-medium">Room Number</label>
                <input 
                  type="text"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  {...register('room_number', { required: 'Room number is required' })} 
                  placeholder="e.g. 101" 
                />
                {errors.room_number && (
                  <p className="text-sm text-danger">{errors.room_number.message as string}</p>
                )}
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="ghost" onPress={() => { setIsEditOpen(false); setEditRoom(null); reset(); }}>Cancel</Button>
                <Button variant="primary" type="submit" isPending={isSubmitting}>
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {!!selectedRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setSelectedRoom(null)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Room {selectedRoom?.room_number} Location QR</h2>
            <div className="flex flex-col items-center justify-center py-4">
              <div className="bg-white p-4 rounded-xl border-2 border-gray-100 shadow-sm" id="qr-code-print-area">
                <QRCodeSVG value={qrUrl} size={200} />
              </div>
              <p className="text-sm text-default-500 mt-4 text-center">Scan this code to mark your location as this room.</p>
              
              <div className="w-full mt-6">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Or share this link</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    readOnly 
                    value={qrUrl}
                    className="w-full text-sm bg-gray-50 border rounded-lg px-3 py-2 text-gray-600 focus:outline-none"
                  />
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(qrUrl);
                      alert('Link copied to clipboard!');
                    }}
                    className="px-4 py-2 bg-purple-100 text-purple-700 font-medium rounded-lg hover:bg-purple-200 transition-colors whitespace-nowrap text-sm"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
              <Button variant="ghost" onPress={() => setSelectedRoom(null)}>Close</Button>
              <Button variant="primary" onPress={() => window.print()}>Print</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
