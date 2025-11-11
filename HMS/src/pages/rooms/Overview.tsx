import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Card } from '../../components/ui/Card';
import { Select } from '../../components/ui/Select';
import { formatDate } from '../../utils/formatters';

export const RoomsOverview: React.FC = () => {
  const { state } = useHotel();
  const [selectedRoomType, setSelectedRoomType] = useState<string>('all');

  const filteredRooms = selectedRoomType === 'all'
    ? state.rooms
    : state.rooms.filter((r) => r.roomTypeId === selectedRoomType);

  const events = state.reservations
    .filter((res) => {
      if (selectedRoomType === 'all') return true;
      const room = state.rooms.find((r) => r.id === res.roomId);
      return room?.roomTypeId === selectedRoomType;
    })
    .map((res) => {
      const room = state.rooms.find((r) => r.id === res.roomId);
      const customer = state.customers.find((c) => c.id === res.customerId);
      const statusColors = {
        confirmed: '#3b82f6',
        'checked-in': '#10b981',
        'checked-out': '#6b7280',
        canceled: '#ef4444',
      };
      return {
        title: `${room?.roomNumber || 'Unknown'} - ${customer?.name || 'Unknown'}`,
        start: res.checkIn,
        end: res.checkOut,
        backgroundColor: statusColors[res.status],
        borderColor: statusColors[res.status],
        extendedProps: {
          reservation: res,
        },
      };
    });

  return (
    <div className="space-y-6">
      <div className="mb-6 pb-4 border-b border-gray-200">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
          Room Occupancy Calendar
        </h1>
        <p className="text-gray-600 mt-1 font-medium">Visualize room availability and bookings</p>
      </div>
      <Card>
        <div className="mb-4">
          <Select
            label="Filter by Room Type"
            value={selectedRoomType}
            onChange={(e) => setSelectedRoomType(e.target.value)}
            options={[
              { value: 'all', label: 'All Room Types' },
              ...state.roomTypes.map((rt) => ({ value: rt.id, label: rt.name })),
            ]}
          />
        </div>
        <div className="mt-4">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            events={events}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            height="auto"
          />
        </div>
        <div className="mt-4 flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-sm">Confirmed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-sm">Checked-in</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-500 rounded"></div>
            <span className="text-sm">Checked-out</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm">Canceled</span>
          </div>
        </div>
      </Card>
    </div>
  );
};

