import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Card } from '../../components/ui/Card';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { Reservation } from '../../types/entities';

export const RoomsOverview: React.FC = () => {
  const { state } = useHotel();
  const [selectedRoomType, setSelectedRoomType] = useState<string>('all');
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);

  const filteredRooms = selectedRoomType === 'all'
    ? state.rooms
    : state.rooms.filter((r) => r.roomTypeId === selectedRoomType);

  // Generate events: check-in dates and booked dates
  const events = state.reservations
    .filter((res) => {
      if (selectedRoomType === 'all') return true;
      const room = state.rooms.find((r) => r.id === res.roomId);
      return room?.roomTypeId === selectedRoomType;
    })
    .flatMap((res) => {
      const room = state.rooms.find((r) => r.id === res.roomId);
      const statusColors = {
        confirmed: '#3b82f6',
        'checked-in': '#10b981',
        'checked-out': '#6b7280',
        canceled: '#ef4444',
      };
      
      // Add check-in date event (colored)
      return {
        title: room?.roomNumber || 'Unknown',
        start: res.checkIn,
        allDay: true,
        backgroundColor: statusColors[res.status],
        borderColor: statusColors[res.status],
        textColor: '#ffffff',
        display: 'block',
        extendedProps: {
          reservation: res,
          isCheckIn: true,
        },
      };
    });

  const totalRooms = filteredRooms.length;
  const occupiedRooms = state.reservations.filter((res) => {
    if (selectedRoomType === 'all') {
      return res.status === 'checked-in';
    }
    const room = state.rooms.find((r) => r.id === res.roomId);
    return room?.roomTypeId === selectedRoomType && res.status === 'checked-in';
  }).length;
  const availableRooms = totalRooms - occupiedRooms;
  const todayReservations = state.reservations.filter((res) => {
    const today = new Date().toISOString().split('T')[0];
    if (selectedRoomType === 'all') {
      return res.checkIn === today;
    }
    const room = state.rooms.find((r) => r.id === res.roomId);
    return room?.roomTypeId === selectedRoomType && res.checkIn === today;
  }).length;

  // Get all booked dates (excluding check-in dates)
  const bookedDates = new Set<string>();
  state.reservations
    .filter((res) => {
      if (selectedRoomType === 'all') return true;
      const room = state.rooms.find((r) => r.id === res.roomId);
      return room?.roomTypeId === selectedRoomType;
    })
    .forEach((res) => {
      const checkInDate = new Date(res.checkIn);
      const checkOutDate = new Date(res.checkOut);
      const currentDate = new Date(checkInDate);
      currentDate.setDate(currentDate.getDate() + 1); // Start from day after check-in
      
      while (currentDate < checkOutDate) {
        bookedDates.add(currentDate.toISOString().split('T')[0]);
        currentDate.setDate(currentDate.getDate() + 1);
      }
    });

  const handleEventClick = (clickInfo: any) => {
    const reservation = clickInfo.event.extendedProps.reservation as Reservation;
    const isCheckIn = clickInfo.event.extendedProps.isCheckIn;
    // Only show details for check-in events, not booked dates
    if (reservation && isCheckIn) {
      setSelectedReservation(reservation);
      setShowDetailsModal(true);
    }
  };

  const handleDayCellClassNames = (dayCellInfo: any) => {
    const dateStr = dayCellInfo.date.toISOString().split('T')[0];
    if (bookedDates.has(dateStr)) {
      return ['booked-date-crossed'];
    }
    return [];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
            Room Occupancy Calendar
          </h1>
          <p className="text-gray-600 mt-1">Visualize room availability and bookings</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-stagger">
        <Card className="bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200 hover-lift">
          <p className="text-sm font-semibold text-primary-700 uppercase tracking-wide">Total Rooms</p>
          <p className="text-4xl font-bold text-primary-900 mt-2">{totalRooms}</p>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover-lift">
          <p className="text-sm font-semibold text-green-700 uppercase tracking-wide">Available</p>
          <p className="text-4xl font-bold text-green-900 mt-2">{availableRooms}</p>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover-lift">
          <p className="text-sm font-semibold text-blue-700 uppercase tracking-wide">Occupied</p>
          <p className="text-4xl font-bold text-blue-900 mt-2">{occupiedRooms}</p>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover-lift">
          <p className="text-sm font-semibold text-purple-700 uppercase tracking-wide">Check-ins Today</p>
          <p className="text-4xl font-bold text-purple-900 mt-2">{todayReservations}</p>
        </Card>
      </div>

      <Card className="hover-lift premium-calendar-card">
        <div className="mb-6">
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
        <div className="mb-6 fc-custom fc-premium">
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
            eventDisplay="block"
            dayMaxEvents={true}
            moreLinkClick="popover"
            eventClick={handleEventClick}
            dayCellClassNames={handleDayCellClassNames}
          />
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          <span className="text-sm text-gray-700">Confirmed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span className="text-sm text-gray-700">Checked-in</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
          <span className="text-sm text-gray-700">Checked-out</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <span className="text-sm text-gray-700">Canceled</span>
        </div>
      </div>

      <Card className="hover-lift premium-calendar-card">
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          <span className="w-1 h-6 bg-gradient-to-b from-primary-500 to-primary-600 rounded-full mr-3"></span>
          All Rooms
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredRooms.map((room) => {
            const roomType = state.roomTypes.find((rt) => rt.id === room.roomTypeId);
            const currentReservation = state.reservations.find(
              (res) => res.roomId === room.id && res.status === 'checked-in'
            );
            const customer = currentReservation
              ? state.customers.find((c) => c.id === currentReservation.customerId)
              : null;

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
                className={`${config.bg} ${config.border} border-2 rounded-xl p-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer premium-room-card`}
                onClick={() => {
                  if (currentReservation) {
                    setSelectedReservation(currentReservation);
                    setShowDetailsModal(true);
                  }
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">{room.roomNumber}</h4>
                    <p className="text-sm text-gray-600 mt-1">{roomType?.name || 'N/A'}</p>
                  </div>
                  <div className={`${config.badge} w-3 h-3 rounded-full shadow-sm`}></div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</span>
                    <span className={`text-xs font-bold ${config.text} px-2 py-1 rounded-full ${config.bg}`}>
                      {config.label}
                    </span>
                  </div>
                  
                  {room.floor && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Floor</span>
                      <span className="text-sm font-medium text-gray-700">{room.floor}</span>
                    </div>
                  )}

                  {customer && currentReservation && (
                    <div className="pt-2 border-t border-gray-200">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Guest</p>
                      <p className="text-sm font-medium text-gray-900 truncate">{customer.name}</p>
                      <p className="text-xs text-gray-600 mt-1">
                        {formatDate(currentReservation.checkIn)} - {formatDate(currentReservation.checkOut)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {selectedReservation && (
        <Modal
          isOpen={showDetailsModal}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedReservation(null);
          }}
          title="Reservation Details"
          footer={
            <Button onClick={() => {
              setShowDetailsModal(false);
              setSelectedReservation(null);
            }}>
              Close
            </Button>
          }
        >
          {(() => {
            const customer = state.customers.find((c) => c.id === selectedReservation.customerId);
            const room = state.rooms.find((r) => r.id === selectedReservation.roomId);
            const roomType = room ? state.roomTypes.find((rt) => rt.id === room.roomTypeId) : null;
            const channel = state.channels.find((ch) => ch.id === selectedReservation.channelId);
            // Compute customer type
            const customerReservations = state.reservations.filter(
              (r) => r.customerId === selectedReservation.customerId && r.status !== 'canceled'
            );
            const visitCount = customerReservations.length;
            const customerBills = state.bills.filter((b) =>
              customerReservations.some((r) => r.id === b.reservationId)
            );
            const hasExtras = customerBills.some((b) => {
              const relatedRes = customerReservations.find((r) => r.id === b.reservationId);
              if (!relatedRes) return false;
              // VIP if billed base (amount before tax) exceeds reservation totalAmount
              // or if there are multiple line items indicating extras
              const extrasByAmount = b.amount > relatedRes.totalAmount;
              const extrasByLines = Array.isArray(b.lineItems) && b.lineItems.length > 1;
              return extrasByAmount || extrasByLines;
            });
            const customerType: 'VIP' | 'Regular' | 'New' = hasExtras ? 'VIP' : visitCount > 1 ? 'Regular' : 'New';
            const typeStyles: Record<string, string> = {
              VIP: 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900',
              Regular: 'bg-green-100 text-green-800',
              New: 'bg-blue-100 text-blue-800',
            };
            const statusColors = {
              confirmed: 'bg-blue-100 text-blue-800',
              'checked-in': 'bg-green-100 text-green-800',
              'checked-out': 'bg-gray-100 text-gray-800',
              canceled: 'bg-red-100 text-red-800',
            };

            return (
              <div className="space-y-6">
                {/* Customer Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                    Customer Information
                  </h3>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${typeStyles[customerType]}`}>
                      <span>{customerType === 'VIP' ? 'VIP' : customerType}</span>
                      {customerType !== 'New' && (
                        <span className="opacity-80">• {visitCount} visit{visitCount > 1 ? 's' : ''}</span>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Name</p>
                      <p className="text-base text-gray-900 mt-1">{customer?.name || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Email</p>
                      <p className="text-base text-gray-900 mt-1">{customer?.email || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Phone</p>
                      <p className="text-base text-gray-900 mt-1">{customer?.phone || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Nationality</p>
                      <p className="text-base text-gray-900 mt-1">{customer?.nationality || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {/* Reservation Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                    Reservation Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Room Number</p>
                      <p className="text-base text-gray-900 mt-1">{room?.roomNumber || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Room Type</p>
                      <p className="text-base text-gray-900 mt-1">{roomType?.name || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Check-in Date</p>
                      <p className="text-base text-gray-900 mt-1">{formatDate(selectedReservation.checkIn)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Check-out Date</p>
                      <p className="text-base text-gray-900 mt-1">{formatDate(selectedReservation.checkOut)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Adults</p>
                      <p className="text-base text-gray-900 mt-1">{selectedReservation.adults}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Children</p>
                      <p className="text-base text-gray-900 mt-1">{selectedReservation.children}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Status</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-1 ${statusColors[selectedReservation.status]}`}>
                        {selectedReservation.status.charAt(0).toUpperCase() + selectedReservation.status.slice(1).replace('-', ' ')}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Channel</p>
                      <p className="text-base text-gray-900 mt-1">{channel?.name || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Total Amount</p>
                      <p className="text-base font-semibold text-gray-900 mt-1">{formatCurrency(selectedReservation.totalAmount)}</p>
                    </div>
                    {selectedReservation.notes && (
                      <div className="md:col-span-2">
                        <p className="text-sm font-medium text-gray-500">Notes</p>
                        <p className="text-base text-gray-900 mt-1">{selectedReservation.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}
    </div>
  );
};

