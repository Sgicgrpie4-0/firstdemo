import React from 'react';
import { useHotel } from '../../context/HotelContext';
import { Card } from '../../components/ui/Card';
import { formatCurrency } from '../../utils/formatters';
import { PieChart } from '../../components/charts/PieChart';
import { BarChart } from '../../components/charts/BarChart';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';

export const Dashboard: React.FC = () => {
  const { state } = useHotel();
  const navigate = useNavigate();

  const totalReservations = state.reservations.length;
  const todayReservations = state.reservations.filter((r) => {
    const today = new Date().toISOString().split('T')[0];
    return r.checkIn === today;
  }).length;
  const upcomingReservations = state.reservations.filter((r) => {
    const today = new Date().toISOString().split('T')[0];
    return r.checkIn > today && r.status === 'confirmed';
  }).length;
  const canceledReservations = state.reservations.filter((r) => r.status === 'canceled').length;

  const totalRevenue = state.bills
    .filter((b) => b.status === 'paid')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const unpaidBills = state.bills.filter((b) => b.status === 'unpaid').length;

  const reservationStatusData = [
    { name: 'Confirmed', value: state.reservations.filter((r) => r.status === 'confirmed').length, color: '#3b82f6' },
    { name: 'Checked-in', value: state.reservations.filter((r) => r.status === 'checked-in').length, color: '#10b981' },
    { name: 'Checked-out', value: state.reservations.filter((r) => r.status === 'checked-out').length, color: '#6b7280' },
    { name: 'Canceled', value: canceledReservations, color: '#ef4444' },
  ];

  const channelData = state.channels.map((channel) => ({
    name: channel.name,
    Reservations: state.reservations.filter((r) => r.channelId === channel.id).length,
  }));

  const availableRooms = state.rooms.filter((r) => r.status === 'available').length;
  const occupiedRooms = state.rooms.filter((r) => r.status === 'occupied').length;
  const maintenanceRooms = state.rooms.filter((r) => r.status === 'maintenance').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-gray-600 mt-1 font-medium">Welcome to your hotel management dashboard</p>
        </div>
        <Button onClick={() => navigate('/reservations/reserve')}>Reserve Room</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-stagger">
        <Card className="bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-primary-700 uppercase tracking-wide">Total Reservations</p>
              <p className="text-3xl font-bold text-primary-900 mt-2">{totalReservations}</p>
            </div>
            <div className="p-4 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl shadow-lg hover-scale transition-transform duration-300">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-100 border-green-200 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-green-700 uppercase tracking-wide">Today's Check-ins</p>
              <p className="text-3xl font-bold text-green-900 mt-2">{todayReservations}</p>
            </div>
            <div className="p-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl shadow-lg hover-scale transition-transform duration-300">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-amber-100 border-yellow-200 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-yellow-700 uppercase tracking-wide">Upcoming</p>
              <p className="text-3xl font-bold text-yellow-900 mt-2">{upcomingReservations}</p>
            </div>
            <div className="p-4 bg-gradient-to-r from-yellow-500 to-amber-600 rounded-xl shadow-lg hover-scale transition-transform duration-300">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-indigo-100 border-purple-200 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-purple-700 uppercase tracking-wide">Total Revenue</p>
              <p className="text-3xl font-bold text-purple-900 mt-2">{formatCurrency(totalRevenue)}</p>
            </div>
            <div className="p-4 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-xl shadow-lg hover-scale transition-transform duration-300">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-stagger">
        <Card title="Reservation Status" className="hover-lift">
          <PieChart data={reservationStatusData} />
        </Card>
        <Card title="Reservations by Channel" className="hover-lift">
          <BarChart data={channelData} dataKeys={['Reservations']} />
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Available Rooms</p>
              <p className="text-4xl font-bold text-green-600 mt-2">{availableRooms}</p>
              <p className="text-xs text-gray-500 mt-1">Ready for guests</p>
            </div>
          </div>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Occupied Rooms</p>
              <p className="text-4xl font-bold text-blue-600 mt-2">{occupiedRooms}</p>
              <p className="text-xs text-gray-500 mt-1">Currently in use</p>
            </div>
          </div>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Under Maintenance</p>
              <p className="text-4xl font-bold text-red-600 mt-2">{maintenanceRooms}</p>
              <p className="text-xs text-gray-500 mt-1">Not available</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="bg-gradient-to-r from-orange-50 to-red-50 border-orange-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-orange-700 uppercase tracking-wide">Unpaid Bills</p>
            <p className="text-3xl font-bold text-orange-900 mt-2">{unpaidBills}</p>
            <p className="text-xs text-gray-600 mt-1">Requires attention</p>
          </div>
          <Button variant="outline" onClick={() => navigate('/invoicing/bill')}>
            View Bills
          </Button>
        </div>
      </Card>
    </div>
  );
};

