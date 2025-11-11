import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { Input } from '../../components/ui/Input';
import { generateId } from '../../utils/formatters';
import { ChannelPricing } from '../../types/entities';

export const ChannelPricingPage: React.FC = () => {
  const { state, dispatch } = useHotel();
  const [showModal, setShowModal] = useState(false);
  const [editingPricing, setEditingPricing] = useState<ChannelPricing | null>(null);
  const [formData, setFormData] = useState({
    channelId: '',
    roomTypeId: '',
    modifierType: 'percentage' as 'percentage' | 'fixed',
    modifierValue: 0,
  });

  const handleEdit = (pricing: ChannelPricing) => {
    setEditingPricing(pricing);
    setFormData({
      channelId: pricing.channelId,
      roomTypeId: pricing.roomTypeId,
      modifierType: pricing.modifierType,
      modifierValue: pricing.modifierValue,
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingPricing(null);
    setFormData({ channelId: '', roomTypeId: '', modifierType: 'percentage', modifierValue: 0 });
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingPricing) {
      dispatch({
        type: 'UPDATE_CHANNEL_PRICING',
        payload: { ...editingPricing, ...formData },
      });
    } else {
      dispatch({
        type: 'ADD_CHANNEL_PRICING',
        payload: {
          id: generateId(),
          ...formData,
        },
      });
    }
    setShowModal(false);
  };

  const handleDelete = (pricing: ChannelPricing) => {
    if (window.confirm('Are you sure you want to delete this pricing rule?')) {
      dispatch({ type: 'DELETE_CHANNEL_PRICING', payload: pricing.id });
    }
  };

  const columns = [
    {
      key: 'channel',
      header: 'Channel',
      render: (cp: ChannelPricing) => {
        const channel = state.channels.find((c) => c.id === cp.channelId);
        return channel?.name || 'Unknown';
      },
    },
    {
      key: 'roomType',
      header: 'Room Type',
      render: (cp: ChannelPricing) => {
        const roomType = state.roomTypes.find((rt) => rt.id === cp.roomTypeId);
        return roomType?.name || 'Unknown';
      },
    },
    {
      key: 'modifier',
      header: 'Modifier',
      render: (cp: ChannelPricing) =>
        cp.modifierType === 'percentage'
          ? `+${cp.modifierValue}%`
          : `+$${cp.modifierValue}`,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (cp: ChannelPricing) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => handleEdit(cp)}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(cp)}>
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
            Channel Pricing
          </h1>
          <p className="text-gray-600 mt-1 font-medium">Set pricing rules for different booking channels</p>
        </div>
        <Button onClick={handleAdd}>Add Pricing Rule</Button>
      </div>
      <Card>
        <Table columns={columns} data={state.channelPricing} />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingPricing ? 'Edit Channel Pricing' : 'Add Channel Pricing'}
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
          <Select
            label="Channel"
            value={formData.channelId}
            onChange={(e) => setFormData({ ...formData, channelId: e.target.value })}
            options={state.channels.map((c) => ({ value: c.id, label: c.name }))}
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
            label="Modifier Type"
            value={formData.modifierType}
            onChange={(e) => setFormData({ ...formData, modifierType: e.target.value as 'percentage' | 'fixed' })}
            options={[
              { value: 'percentage', label: 'Percentage' },
              { value: 'fixed', label: 'Fixed Amount' },
            ]}
          />
          <Input
            type="number"
            label={formData.modifierType === 'percentage' ? 'Percentage (%)' : 'Fixed Amount ($)'}
            value={formData.modifierValue}
            onChange={(e) => setFormData({ ...formData, modifierValue: parseFloat(e.target.value) || 0 })}
            step="0.01"
            required
          />
        </div>
      </Modal>
    </div>
  );
};

export { ChannelPricingPage as ChannelPricing };

