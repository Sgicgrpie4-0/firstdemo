import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { DatePicker } from '../../components/forms/DatePicker';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { generateId, calculateNights } from '../../utils/formatters';
import { validateRequired, validateDateRange } from '../../utils/validators';
import { formatDate } from '../../utils/formatters';

export const ReserveRoom: React.FC = () => {
  const { state, dispatch } = useHotel();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    checkIn: '',
    checkOut: '',
    adults: 1,
    children: 0,
    channelId: '',
    roomId: '',
    customerId: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    nationality: '',
  });

  const availableRooms = state.rooms.filter((room) => {
    if (formData.checkIn && formData.checkOut) {
      const hasConflict = state.reservations.some((res) => {
        if (res.roomId !== room.id || res.status === 'canceled') return false;
        const resCheckIn = new Date(res.checkIn);
        const resCheckOut = new Date(res.checkOut);
        const newCheckIn = new Date(formData.checkIn);
        const newCheckOut = new Date(formData.checkOut);
        return (
          (newCheckIn >= resCheckIn && newCheckIn < resCheckOut) ||
          (newCheckOut > resCheckIn && newCheckOut <= resCheckOut) ||
          (newCheckIn <= resCheckIn && newCheckOut >= resCheckOut)
        );
      });
      return !hasConflict && room.status === 'available';
    }
    return room.status === 'available';
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!validateRequired(formData.checkIn)) newErrors.checkIn = 'Check-in date is required';
    if (!validateRequired(formData.checkOut)) newErrors.checkOut = 'Check-out date is required';
    if (formData.checkIn && formData.checkOut && !validateDateRange(formData.checkIn, formData.checkOut)) {
      newErrors.checkOut = 'Check-out must be after check-in';
    }
    if (!validateRequired(formData.channelId)) newErrors.channelId = 'Channel is required';
    if (!validateRequired(formData.roomId)) newErrors.roomId = 'Room is required';
    if (!validateRequired(formData.customerId)) newErrors.customerId = 'Customer is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const room = state.rooms.find((r) => r.id === formData.roomId);
    const roomType = state.roomTypes.find((rt) => rt.id === room?.roomTypeId);
    const nights = calculateNights(formData.checkIn, formData.checkOut);
    const basePrice = roomType?.basePrice || 0;
    const totalAmount = basePrice * nights;

    const reservation = {
      id: generateId(),
      customerId: formData.customerId,
      roomId: formData.roomId,
      checkIn: formData.checkIn,
      checkOut: formData.checkOut,
      adults: formData.adults,
      children: formData.children,
      channelId: formData.channelId,
      status: 'confirmed' as const,
      totalAmount,
      createdAt: new Date().toISOString(),
    };

    dispatch({ type: 'ADD_RESERVATION', payload: reservation });
    alert('Reservation created successfully!');
    navigate('/reservations/history');
  };

  const handleAddCustomer = () => {
    const customer = {
      id: generateId(),
      ...newCustomer,
      status: 'active' as const,
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_CUSTOMER', payload: customer });
    setFormData({ ...formData, customerId: customer.id });
    setShowCustomerModal(false);
    setNewCustomer({ name: '', email: '', phone: '', nationality: '' });
  };

  const roomOptions = availableRooms.map((room) => {
    const roomType = state.roomTypes.find((rt) => rt.id === room.roomTypeId);
    return {
      value: room.id,
      label: `${room.roomNumber} - ${roomType?.name || 'Unknown'}`,
    };
  });

  return (
    <div className="space-y-6">
      <div className="mb-6 pb-4 border-b border-gray-200">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
          Reserve Room
        </h1>
        <p className="text-gray-600 mt-1 font-medium">Create a new room reservation</p>
      </div>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DatePicker
              label="Check-in Date"
              value={formData.checkIn}
              onChange={(e) => {
                setFormData({ ...formData, checkIn: e.target.value });
                setErrors({ ...errors, checkIn: '' });
              }}
              error={errors.checkIn}
              required
            />
            <DatePicker
              label="Check-out Date"
              value={formData.checkOut}
              onChange={(e) => {
                setFormData({ ...formData, checkOut: e.target.value });
                setErrors({ ...errors, checkOut: '' });
              }}
              error={errors.checkOut}
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="number"
              label="Adults"
              value={formData.adults}
              onChange={(e) => setFormData({ ...formData, adults: parseInt(e.target.value) || 1 })}
              min={1}
              required
            />
            <Input
              type="number"
              label="Children"
              value={formData.children}
              onChange={(e) => setFormData({ ...formData, children: parseInt(e.target.value) || 0 })}
              min={0}
            />
          </div>
          <Select
            label="Channel"
            value={formData.channelId}
            onChange={(e) => {
              setFormData({ ...formData, channelId: e.target.value });
              setErrors({ ...errors, channelId: '' });
            }}
            error={errors.channelId}
            options={state.channels.map((c) => ({ value: c.id, label: c.name }))}
            required
          />
          <Select
            label="Room"
            value={formData.roomId}
            onChange={(e) => {
              setFormData({ ...formData, roomId: e.target.value });
              setErrors({ ...errors, roomId: '' });
            }}
            error={errors.roomId}
            options={roomOptions.length > 0 ? roomOptions : [{ value: '', label: 'No available rooms' }]}
            required
          />
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Select
                label="Customer"
                value={formData.customerId}
                onChange={(e) => {
                  setFormData({ ...formData, customerId: e.target.value });
                  setErrors({ ...errors, customerId: '' });
                }}
                error={errors.customerId}
                options={state.customers.map((c) => ({ value: c.id, label: `${c.name} (${c.email})` }))}
                required
              />
            </div>
            <Button type="button" variant="outline" onClick={() => setShowCustomerModal(true)}>
              Add New
            </Button>
          </div>
          <div className="flex gap-4">
            <Button type="submit">Reserve Now</Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/reservations/history')}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>

      <Modal
        isOpen={showCustomerModal}
        onClose={() => setShowCustomerModal(false)}
        title="Add New Customer"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCustomerModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddCustomer}>Add Customer</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Name"
            value={newCustomer.name}
            onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
            required
          />
          <Input
            label="Email"
            type="email"
            value={newCustomer.email}
            onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
            required
          />
          <Input
            label="Phone"
            value={newCustomer.phone}
            onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
            required
          />
          <Input
            label="Nationality"
            value={newCustomer.nationality}
            onChange={(e) => setNewCustomer({ ...newCustomer, nationality: e.target.value })}
            required
          />
        </div>
      </Modal>
    </div>
  );
};

