import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { Reservation } from '../../types/entities';

export const ReservationsHistory: React.FC = () => {
  const { state, dispatch } = useHotel();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');

  const filteredReservations = state.reservations.filter((res) => {
    const customer = state.customers.find((c) => c.id === res.customerId);
    const matchesSearch =
      !searchTerm ||
      res.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer?.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || res.status === statusFilter;
    const matchesChannel = channelFilter === 'all' || res.channelId === channelFilter;
    return matchesSearch && matchesStatus && matchesChannel;
  });

  const handleCancel = (reservation: Reservation) => {
    if (window.confirm('Are you sure you want to cancel this reservation?')) {
      dispatch({
        type: 'UPDATE_RESERVATION',
        payload: { ...reservation, status: 'canceled' },
      });
    }
  };

  const columns = [
    {
      key: 'id',
      header: 'Reservation ID',
      render: (res: Reservation) => <span className="font-mono text-sm">{res.id.slice(0, 8)}</span>,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (res: Reservation) => {
        const customer = state.customers.find((c) => c.id === res.customerId);
        return customer ? `${customer.name} (${customer.email})` : 'Unknown';
      },
    },
    {
      key: 'room',
      header: 'Room',
      render: (res: Reservation) => {
        const room = state.rooms.find((r) => r.id === res.roomId);
        const roomType = state.roomTypes.find((rt) => rt.id === room?.roomTypeId);
        return room ? `${room.roomNumber} - ${roomType?.name || 'Unknown'}` : 'Unknown';
      },
    },
    {
      key: 'checkIn',
      header: 'Check-in',
      render: (res: Reservation) => formatDate(res.checkIn),
    },
    {
      key: 'checkOut',
      header: 'Check-out',
      render: (res: Reservation) => formatDate(res.checkOut),
    },
    {
      key: 'status',
      header: 'Status',
      render: (res: Reservation) => {
        const statusColors = {
          confirmed: 'bg-blue-100 text-blue-800',
          'checked-in': 'bg-green-100 text-green-800',
          'checked-out': 'bg-gray-100 text-gray-800',
          canceled: 'bg-red-100 text-red-800',
        };
        return (
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColors[res.status]}`}>
            {res.status.charAt(0).toUpperCase() + res.status.slice(1).replace('-', ' ')}
          </span>
        );
      },
    },
    {
      key: 'channel',
      header: 'Channel',
      render: (res: Reservation) => {
        const channel = state.channels.find((c) => c.id === res.channelId);
        return channel?.name || 'Unknown';
      },
    },
    {
      key: 'totalAmount',
      header: 'Amount',
      render: (res: Reservation) => formatCurrency(res.totalAmount),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (res: Reservation) => (
        <div className="flex gap-2">
          {res.status !== 'canceled' && res.status !== 'checked-out' && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => handleCancel(res)}
            >
              Cancel
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="mb-6 pb-4 border-b border-gray-200">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
          Reservation History
        </h1>
        <p className="text-gray-600 mt-1 font-medium">View all past and current reservations</p>
      </div>
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <Input
            placeholder="Search by ID, name, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'confirmed', label: 'Confirmed' },
              { value: 'checked-in', label: 'Checked-in' },
              { value: 'checked-out', label: 'Checked-out' },
              { value: 'canceled', label: 'Canceled' },
            ]}
          />
          <Select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Channels' },
              ...state.channels.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
        </div>
        <Table columns={columns} data={filteredReservations} />
      </Card>
    </div>
  );
};

