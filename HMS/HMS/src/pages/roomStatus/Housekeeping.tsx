import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Card } from '../../components/ui/Card';
import { Select } from '../../components/ui/Select';
import { formatDate, generateId } from '../../utils/formatters';
import { HousekeepingRoom, HousekeepingStatus } from '../../types/entities';

export const Housekeeping: React.FC = () => {
  const { state, dispatch } = useHotel();
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredRooms = state.housekeeping.filter((h) => {
    if (statusFilter === 'all') return true;
    return h.status === statusFilter;
  });

  const handleTaskToggle = (roomId: string, taskId: string) => {
    const housekeeping = state.housekeeping.find((h) => h.roomId === roomId);
    if (!housekeeping) return;

    const updatedTasks = housekeeping.tasks.map((task) =>
      task.id === taskId
        ? { ...task, completed: !task.completed, completedAt: !task.completed ? new Date().toISOString() : undefined }
        : task
    );

    const allCompleted = updatedTasks.every((t) => t.completed);
    const newStatus: HousekeepingStatus = allCompleted ? 'cleaned' : 'to-clean';

    dispatch({
      type: 'UPDATE_HOUSEKEEPING',
      payload: {
        ...housekeeping,
        status: newStatus,
        tasks: updatedTasks,
        lastCleaned: allCompleted ? new Date().toISOString() : housekeeping.lastCleaned,
      },
    });
  };

  const handleStatusChange = (roomId: string, newStatus: HousekeepingStatus) => {
    const housekeeping = state.housekeeping.find((h) => h.roomId === roomId);
    if (!housekeeping) return;

    dispatch({
      type: 'UPDATE_HOUSEKEEPING',
      payload: { ...housekeeping, status: newStatus },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
            Housekeeping
          </h1>
          <p className="text-gray-600 mt-1 font-medium">Track room cleaning and maintenance status</p>
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: 'all', label: 'All Statuses' },
            { value: 'cleaned', label: 'Cleaned' },
            { value: 'to-clean', label: 'To Clean' },
            { value: 'maintenance', label: 'Maintenance' },
          ]}
          className="w-48"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRooms.map((housekeeping) => {
          const room = state.rooms.find((r) => r.id === housekeeping.roomId);
          const roomType = state.roomTypes.find((rt) => rt.id === room?.roomTypeId);
          return (
            <Card key={housekeeping.roomId} title={`Room ${housekeeping.roomNumber} - ${roomType?.name || 'Unknown'}`}>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Select
                    value={housekeeping.status}
                    onChange={(e) => handleStatusChange(housekeeping.roomId, e.target.value as HousekeepingStatus)}
                    options={[
                      { value: 'cleaned', label: 'Cleaned' },
                      { value: 'to-clean', label: 'To Clean' },
                      { value: 'maintenance', label: 'Maintenance' },
                    ]}
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">Tasks:</h4>
                  {housekeeping.tasks.map((task) => (
                    <label key={task.id} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => handleTaskToggle(housekeeping.roomId, task.id)}
                        className="mr-2"
                      />
                      <span className={task.completed ? 'line-through text-gray-500' : ''}>{task.task}</span>
                    </label>
                  ))}
                </div>
                {housekeeping.lastCleaned && (
                  <p className="text-xs text-gray-500">Last cleaned: {formatDate(housekeeping.lastCleaned)}</p>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

