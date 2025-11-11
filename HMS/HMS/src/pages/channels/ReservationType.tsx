import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { generateId } from '../../utils/formatters';
import { Channel } from '../../types/entities';

export const ReservationType: React.FC = () => {
  const { state, dispatch } = useHotel();
  const [showModal, setShowModal] = useState(false);
  const [editingChannel, setEditingChannel] = useState<Channel | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'Direct',
    apiKey: '',
    contactPerson: '',
    status: 'active' as const,
  });

  const handleEdit = (channel: Channel) => {
    setEditingChannel(channel);
    setFormData({
      name: channel.name,
      type: channel.type,
      apiKey: channel.apiKey || '',
      contactPerson: channel.contactPerson || '',
      status: channel.status,
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingChannel(null);
    setFormData({ name: '', type: 'Direct', apiKey: '', contactPerson: '', status: 'active' });
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingChannel) {
      dispatch({
        type: 'UPDATE_CHANNEL',
        payload: { ...editingChannel, ...formData },
      });
    } else {
      dispatch({
        type: 'ADD_CHANNEL',
        payload: {
          id: generateId(),
          ...formData,
        },
      });
    }
    setShowModal(false);
  };

  const handleDelete = (channel: Channel) => {
    if (window.confirm(`Are you sure you want to delete ${channel.name}?`)) {
      dispatch({ type: 'DELETE_CHANNEL', payload: channel.id });
    }
  };

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'type', header: 'Type' },
    { key: 'apiKey', header: 'API Key', render: (c: Channel) => c.apiKey || '-' },
    { key: 'contactPerson', header: 'Contact', render: (c: Channel) => c.contactPerson || '-' },
    {
      key: 'status',
      header: 'Status',
      render: (c: Channel) => (
        <span
          className={`px-2 py-1 text-xs font-semibold rounded-full ${
            c.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
          }`}
        >
          {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (c: Channel) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => handleEdit(c)}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(c)}>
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
            Reservation Types (Channels)
          </h1>
          <p className="text-gray-600 mt-1 font-medium">Manage booking channels and sources</p>
        </div>
        <Button onClick={handleAdd}>Add Channel</Button>
      </div>
      <Card>
        <Table columns={columns} data={state.channels} />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingChannel ? 'Edit Channel' : 'Add Channel'}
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
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Select
            label="Type"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            options={[
              { value: 'Direct', label: 'Direct' },
              { value: 'OTA', label: 'OTA' },
              { value: 'Agent', label: 'Agent' },
              { value: 'Walk-in', label: 'Walk-in' },
            ]}
          />
          <Input
            label="API Key (optional)"
            value={formData.apiKey}
            onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
          />
          <Input
            label="Contact Person (optional)"
            value={formData.contactPerson}
            onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
          />
          <Select
            label="Status"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ]}
          />
        </div>
      </Modal>
    </div>
  );
};

