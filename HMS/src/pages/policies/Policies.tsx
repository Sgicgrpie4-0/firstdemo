import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { generateId } from '../../utils/formatters';
import { Policy } from '../../types/entities';

export const Policies: React.FC = () => {
  const { state, dispatch } = useHotel();
  const [showModal, setShowModal] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'General',
    isActive: true,
  });

  const handleEdit = (policy: Policy) => {
    setEditingPolicy(policy);
    setFormData({
      title: policy.title,
      description: policy.description,
      category: policy.category,
      isActive: policy.isActive,
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingPolicy(null);
    setFormData({ title: '', description: '', category: 'General', isActive: true });
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingPolicy) {
      dispatch({
        type: 'UPDATE_POLICY',
        payload: { ...editingPolicy, ...formData },
      });
    } else {
      dispatch({
        type: 'ADD_POLICY',
        payload: {
          id: generateId(),
          ...formData,
        },
      });
    }
    setShowModal(false);
  };

  const handleDelete = (policy: Policy) => {
    if (window.confirm(`Are you sure you want to delete ${policy.title}?`)) {
      dispatch({ type: 'DELETE_POLICY', payload: policy.id });
    }
  };

  const columns = [
    { key: 'title', header: 'Title' },
    { key: 'description', header: 'Description' },
    { key: 'category', header: 'Category' },
    {
      key: 'isActive',
      header: 'Status',
      render: (policy: Policy) => (
        <span
          className={`px-2 py-1 text-xs font-semibold rounded-full ${
            policy.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
          }`}
        >
          {policy.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (policy: Policy) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => handleEdit(policy)}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(policy)}>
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
            Policies
          </h1>
          <p className="text-gray-600 mt-1 font-medium">Manage hotel policies and rules</p>
        </div>
        <Button onClick={handleAdd}>Add Policy</Button>
      </div>
      <Card>
        <Table columns={columns} data={state.policies} />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingPolicy ? 'Edit Policy' : 'Add Policy'}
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
            label="Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={4}
              required
            />
          </div>
          <Select
            label="Category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            options={[
              { value: 'General', label: 'General' },
              { value: 'Check-in/Check-out', label: 'Check-in/Check-out' },
              { value: 'Cancellation', label: 'Cancellation' },
              { value: 'Payment', label: 'Payment' },
              { value: 'Other', label: 'Other' },
            ]}
          />
          <div className="flex items-center">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="mr-2"
            />
            <label>Active</label>
          </div>
        </div>
      </Modal>
    </div>
  );
};

