import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { generateId } from '../../utils/formatters';
import { Room } from '../../types/entities';

export const AllRooms: React.FC = () => {
  const { state, dispatch } = useHotel();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [formData, setFormData] = useState({
    roomNumber: '',
    roomTypeId: '',
    areaId: '',
    status: 'available' as const,
    amenities: [] as string[],
    floor: '',
  });

  const filteredRooms = state.rooms.filter((room) => {
    const matchesSearch = !searchTerm || room.roomNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || room.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    setFormData({
      roomNumber: room.roomNumber,
      roomTypeId: room.roomTypeId,
      areaId: room.areaId || '',
      status: room.status,
      amenities: room.amenities,
      floor: room.floor?.toString() || '',
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingRoom(null);
    setFormData({
      roomNumber: '',
      roomTypeId: '',
      areaId: '',
      status: 'available',
      amenities: [],
      floor: '',
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingRoom) {
      dispatch({
        type: 'UPDATE_ROOM',
        payload: {
          ...editingRoom,
          ...formData,
          floor: formData.floor ? parseInt(formData.floor) : undefined,
        },
      });
    } else {
      dispatch({
        type: 'ADD_ROOM',
        payload: {
          id: generateId(),
          ...formData,
          floor: formData.floor ? parseInt(formData.floor) : undefined,
        },
      });
    }
    setShowModal(false);
  };

  const handleDelete = (room: Room) => {
    if (window.confirm(`Are you sure you want to delete room ${room.roomNumber}?`)) {
      dispatch({ type: 'DELETE_ROOM', payload: room.id });
    }
  };

  const toggleAmenity = (amenityId: string) => {
    if (formData.amenities.includes(amenityId)) {
      setFormData({ ...formData, amenities: formData.amenities.filter((id) => id !== amenityId) });
    } else {
      setFormData({ ...formData, amenities: [...formData.amenities, amenityId] });
    }
  };

  const columns = [
    { key: 'roomNumber', header: 'Room No.' },
    {
      key: 'type',
      header: 'Type',
      render: (room: Room) => {
        const roomType = state.roomTypes.find((rt) => rt.id === room.roomTypeId);
        return roomType?.name || 'Unknown';
      },
    },
    {
      key: 'area',
      header: 'Area',
      render: (room: Room) => {
        const area = state.roomAreas.find((a) => a.id === room.areaId);
        return area?.name || '-';
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (room: Room) => {
        const statusColors = {
          available: 'bg-green-100 text-green-800',
          occupied: 'bg-blue-100 text-blue-800',
          maintenance: 'bg-red-100 text-red-800',
          cleaned: 'bg-gray-100 text-gray-800',
          'to-clean': 'bg-yellow-100 text-yellow-800',
        };
        return (
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColors[room.status]}`}>
            {room.status.charAt(0).toUpperCase() + room.status.slice(1).replace('-', ' ')}
          </span>
        );
      },
    },
    {
      key: 'amenities',
      header: 'Amenities',
      render: (room: Room) => {
        const amenityNames = room.amenities
          .map((id) => state.amenities.find((a) => a.id === id)?.name)
          .filter(Boolean)
          .join(', ');
        return amenityNames || '-';
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (room: Room) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => handleEdit(room)}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(room)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
            All Rooms
          </h1>
          <p className="text-gray-600 mt-1 font-medium">Manage all hotel rooms and their details</p>
        </div>
        <Button onClick={handleAdd}>Add Room</Button>
      </div>
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <Input
            placeholder="Search by room number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'available', label: 'Available' },
              { value: 'occupied', label: 'Occupied' },
              { value: 'maintenance', label: 'Maintenance' },
              { value: 'cleaned', label: 'Cleaned' },
              { value: 'to-clean', label: 'To Clean' },
            ]}
          />
        </div>
        <Table columns={columns} data={filteredRooms} />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingRoom ? 'Edit Room' : 'Add Room'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Room Number"
            value={formData.roomNumber}
            onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
            required
          />
          <Select
            label="Room Type"
            value={formData.roomTypeId}
            onChange={(e) => setFormData({ ...formData, roomTypeId: e.target.value })}
            options={state.roomTypes.map((rt) => ({ value: rt.id, label: rt.name }))}
            required
          />
          <Select
            label="Area"
            value={formData.areaId}
            onChange={(e) => setFormData({ ...formData, areaId: e.target.value })}
            options={[{ value: '', label: 'None' }, ...state.roomAreas.map((a) => ({ value: a.id, label: a.name }))]}
          />
          <Input
            label="Floor"
            type="number"
            value={formData.floor}
            onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
          />
          <Select
            label="Status"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as Room['status'] })}
            options={[
              { value: 'available', label: 'Available' },
              { value: 'occupied', label: 'Occupied' },
              { value: 'maintenance', label: 'Maintenance' },
              { value: 'cleaned', label: 'Cleaned' },
              { value: 'to-clean', label: 'To Clean' },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
            <div className="grid grid-cols-2 gap-2">
              {state.amenities.map((amenity) => (
                <label key={amenity.id} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.amenities.includes(amenity.id)}
                    onChange={() => toggleAmenity(amenity.id)}
                    className="mr-2"
                  />
                  {amenity.name}
                </label>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

