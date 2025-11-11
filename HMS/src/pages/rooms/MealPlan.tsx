import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { formatCurrency, generateId } from '../../utils/formatters';
import { MealPlan as MealPlanEntity } from '../../types/entities';

export const MealPlan: React.FC = () => {
  const { state, dispatch } = useHotel();
  const [showModal, setShowModal] = useState(false);
  const [editingMealPlan, setEditingMealPlan] = useState<MealPlanEntity | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    perPersonRate: 0,
    perRoomRate: 0,
    isActive: true,
  });

  const handleEdit = (mealPlan: MealPlanEntity) => {
    setEditingMealPlan(mealPlan);
    setFormData({
      name: mealPlan.name,
      code: mealPlan.code,
      description: mealPlan.description,
      perPersonRate: mealPlan.perPersonRate,
      perRoomRate: mealPlan.perRoomRate || 0,
      isActive: mealPlan.isActive,
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingMealPlan(null);
    setFormData({
      name: '',
      code: '',
      description: '',
      perPersonRate: 0,
      perRoomRate: 0,
      isActive: true,
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingMealPlan) {
      dispatch({
        type: 'UPDATE_MEAL_PLAN',
        payload: { ...editingMealPlan, ...formData, perRoomRate: formData.perRoomRate || undefined },
      });
    } else {
      dispatch({
        type: 'ADD_MEAL_PLAN',
        payload: {
          id: generateId(),
          ...formData,
          perRoomRate: formData.perRoomRate || undefined,
        },
      });
    }
    setShowModal(false);
  };

  const handleDelete = (mealPlan: MealPlanEntity) => {
    if (window.confirm(`Are you sure you want to delete ${mealPlan.name}?`)) {
      dispatch({ type: 'DELETE_MEAL_PLAN', payload: mealPlan.id });
    }
  };

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'code', header: 'Code' },
    { key: 'description', header: 'Description' },
    { key: 'perPersonRate', header: 'Per Person', render: (mp: MealPlanEntity) => formatCurrency(mp.perPersonRate) },
    {
      key: 'perRoomRate',
      header: 'Per Room',
      render: (mp: MealPlanEntity) => (mp.perRoomRate ? formatCurrency(mp.perRoomRate) : '-'),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (mp: MealPlanEntity) => (
        <span
          className={`px-2 py-1 text-xs font-semibold rounded-full ${
            mp.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
          }`}
        >
          {mp.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (mp: MealPlanEntity) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => handleEdit(mp)}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(mp)}>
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
            Meal Plans
          </h1>
          <p className="text-gray-600 mt-1 font-medium">Manage meal plan options and pricing</p>
        </div>
        <Button onClick={handleAdd}>Add Meal Plan</Button>
      </div>
      <Card>
        <Table columns={columns} data={state.mealPlans} />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingMealPlan ? 'Edit Meal Plan' : 'Add Meal Plan'}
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
          <Input
            label="Code"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            required
          />
          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
          />
          <Input
            type="number"
            label="Per Person Rate"
            value={formData.perPersonRate}
            onChange={(e) => setFormData({ ...formData, perPersonRate: parseFloat(e.target.value) || 0 })}
            step="0.01"
            min={0}
            required
          />
          <Input
            type="number"
            label="Per Room Rate (optional)"
            value={formData.perRoomRate}
            onChange={(e) => setFormData({ ...formData, perRoomRate: parseFloat(e.target.value) || 0 })}
            step="0.01"
            min={0}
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

