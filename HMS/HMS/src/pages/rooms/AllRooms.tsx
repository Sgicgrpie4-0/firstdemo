import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { generateId, formatCurrency } from '../../utils/formatters';
import { Room } from '../../types/entities';
import {
  Wifi,
  Wind,
  Tv,
  Coffee,
  Shield,
  Home,
  Waves,
  ChefHat,
  Briefcase,
  Droplets,
  Scissors,
  Image as ImageIcon,
  Edit,
  Trash2,
  Plus,
} from 'lucide-react';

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

  // Amenity icon mapping
  const getAmenityIcon = (amenityName: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      'WiFi': <Wifi className="w-4 h-4" />,
      'AC': <Wind className="w-4 h-4" />,
      'TV': <Tv className="w-4 h-4" />,
      'Minibar': <Coffee className="w-4 h-4" />,
      'Safe': <Shield className="w-4 h-4" />,
      'Balcony': <Home className="w-4 h-4" />,
      'Jacuzzi': <Waves className="w-4 h-4" />,
      'Kitchenette': <ChefHat className="w-4 h-4" />,
      'Work Desk': <Briefcase className="w-4 h-4" />,
      'Coffee Maker': <Coffee className="w-4 h-4" />,
      'Hair Dryer': <Droplets className="w-4 h-4" />,
      'Iron & Board': <Scissors className="w-4 h-4" />,
    };
    return iconMap[amenityName] || <ImageIcon className="w-4 h-4" />;
  };

  // Get room image URL (placeholder for now)
  const getRoomImage = (room: Room) => {
    // You can replace this with actual image URLs from your data
        const roomType = state.roomTypes.find((rt) => rt.id === room.roomTypeId);
    const imageMap: Record<string, string> = {
      'Standard': 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop',
      'Deluxe': 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&h=300&fit=crop',
      'Suite': 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400&h=300&fit=crop',
      'Presidential': 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop',
      'Family': 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=400&h=300&fit=crop',
    };
    return imageMap[roomType?.name || 'Standard'] || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop';
  };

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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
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
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredRooms.map((room) => {
            const roomType = state.roomTypes.find((rt) => rt.id === room.roomTypeId);
            const area = state.roomAreas.find((a) => a.id === room.areaId);
            const roomAmenities = room.amenities
              .map((id) => state.amenities.find((a) => a.id === id))
              .filter(Boolean);

            const statusConfig: Record<string, {
              bg: string;
              border: string;
              text: string;
              badge: string;
              label: string;
            }> = {
              available: {
                bg: 'bg-gradient-to-br from-green-50 to-green-100',
                border: 'border-green-200',
                text: 'text-green-700',
                badge: 'bg-green-500',
                label: 'Available',
              },
              occupied: {
                bg: 'bg-gradient-to-br from-blue-50 to-blue-100',
                border: 'border-blue-200',
                text: 'text-blue-700',
                badge: 'bg-blue-500',
                label: 'Occupied',
              },
              maintenance: {
                bg: 'bg-gradient-to-br from-yellow-50 to-yellow-100',
                border: 'border-yellow-200',
                text: 'text-yellow-700',
                badge: 'bg-yellow-500',
                label: 'Maintenance',
              },
              cleaned: {
                bg: 'bg-gradient-to-br from-emerald-50 to-emerald-100',
                border: 'border-emerald-200',
                text: 'text-emerald-700',
                badge: 'bg-emerald-500',
                label: 'Cleaned',
              },
              'to-clean': {
                bg: 'bg-gradient-to-br from-orange-50 to-orange-100',
                border: 'border-orange-200',
                text: 'text-orange-700',
                badge: 'bg-orange-500',
                label: 'To Clean',
              },
            };

            const config = statusConfig[room.status] || statusConfig.available;

            return (
              <div
                key={room.id}
                className={`${config.bg} ${config.border} border-2 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2 premium-room-grid-card`}
              >
                {/* Room Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={getRoomImage(room)}
                    alt={`Room ${room.roomNumber}`}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop';
                    }}
                  />
                  {/* Status Badge */}
                  <div className="absolute top-3 right-3">
                    <div className={`${config.badge} w-3 h-3 rounded-full shadow-lg`}></div>
                  </div>
                  {/* Room Number - Top Left Corner */}
                  <div className="absolute top-3 left-3">
                    <div className="bg-white/95 backdrop-blur-sm rounded-lg px-3 py-1.5 shadow-lg border border-white/20">
                      <h3 className="text-lg font-bold text-gray-900">{room.roomNumber}</h3>
                    </div>
                  </div>
                  {/* Room Type - Bottom Left Corner (Small) */}
                  <div className="absolute bottom-3 left-3">
                    <div className="bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1">
                      <p className="text-xs font-semibold text-white">{roomType?.name || 'Unknown'}</p>
                    </div>
                  </div>
                </div>

                {/* Room Details */}
                <div className="p-4 space-y-3">
                  {/* Price Section - Prominent Display */}
                  {roomType?.basePrice && (
                    <div className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg p-3 border border-primary-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold text-primary-700 uppercase tracking-wide">Base Price</p>
                          <p className="text-2xl font-bold text-primary-900 mt-1">{formatCurrency(roomType.basePrice)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-primary-600">per night</p>
                          {roomType.capacity && (
                            <p className="text-xs text-primary-600 mt-1">Up to {roomType.capacity} guests</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</span>
                    <span className={`text-xs font-bold ${config.text} px-2 py-1 rounded-full ${config.bg}`}>
                      {config.label}
                    </span>
                  </div>

                  {area && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Area</span>
                      <span className="text-sm font-medium text-gray-700">{area.name}</span>
                    </div>
                  )}

                  {room.floor && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Floor</span>
                      <span className="text-sm font-medium text-gray-700">{room.floor}</span>
                    </div>
                  )}

                  {/* Amenities */}
                  {roomAmenities.length > 0 && (
                    <div>
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-2">
                        Amenities
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {roomAmenities.map((amenity) => (
                          <div
                            key={amenity.id}
                            className="flex items-center gap-1 bg-white/60 backdrop-blur-sm rounded-lg px-2 py-1.5 border border-gray-200"
                            title={amenity.name}
                          >
                            <span className="text-gray-700">{getAmenityIcon(amenity.name)}</span>
                            <span className="text-xs font-medium text-gray-700">{amenity.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-2 border-t border-gray-200">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(room)}
                      className="flex-1 flex items-center justify-center gap-1"
                    >
                      <Edit className="w-3 h-3" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDelete(room)}
                      className="flex items-center justify-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredRooms.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No rooms found</p>
          </div>
        )}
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

