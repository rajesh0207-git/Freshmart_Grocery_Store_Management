import React, { useState, useEffect } from 'react';
import { deliverySlotService } from '../services/deliverySlotService';
import Sidebar from '../components/Sidebar';
import { Truck, Plus, Trash2, Clock, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDeliverySlots = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newSlot, setNewSlot] = useState({ slot_name: '', start_time: '', end_time: '', available_capacity: 10, is_active: true });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchSlots();
  }, []);

  const fetchSlots = async () => {
    try {
      setLoading(true);
      const data = await deliverySlotService.getSlots();
      setSlots(data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch delivery slots');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await deliverySlotService.createSlot(newSlot);
      setNewSlot({ slot_name: '', start_time: '', end_time: '', available_capacity: 10, is_active: true });
      toast.success('Delivery slot added successfully!');
      fetchSlots();
    } catch (err) {
      console.error(err);
      toast.error('Failed to create delivery slot');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSlot = async (id) => {
    if (window.confirm('Are you sure you want to delete this slot?')) {
      try {
        await deliverySlotService.deleteSlot(id);
        toast.success('Delivery slot deleted!');
        fetchSlots();
      } catch (err) {
        console.error(err);
        toast.error('Failed to delete delivery slot');
      }
    }
  };

  if (loading && slots.length === 0) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <Truck className="h-8 w-8 text-primary-600" />
              Delivery Slots Management
            </h1>
            <p className="text-slate-500 text-sm mt-1">Configure available delivery windows and capacities.</p>
          </div>
          <button
            onClick={fetchSlots}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors shadow-sm self-start sm:self-auto"
          >
            Refresh List
          </button>
        </div>

        {/* Add New Slot Form */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm mb-8">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Plus className="h-5 w-5 text-emerald-500" />
            Add New Delivery Slot
          </h2>
          <form onSubmit={handleCreateSlot} className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Slot Name</label>
              <input 
                type="text" 
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all" 
                value={newSlot.slot_name} 
                onChange={(e) => setNewSlot({...newSlot, slot_name: e.target.value})} 
                required 
                placeholder="e.g. Morning (8 AM - 12 PM)" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Start Time</label>
              <input 
                type="time" 
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all text-slate-700" 
                value={newSlot.start_time} 
                onChange={(e) => setNewSlot({...newSlot, start_time: e.target.value})} 
                required 
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">End Time</label>
              <input 
                type="time" 
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all text-slate-700" 
                value={newSlot.end_time} 
                onChange={(e) => setNewSlot({...newSlot, end_time: e.target.value})} 
                required 
              />
            </div>
            <div className="w-24">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Capacity</label>
              <input 
                type="number" 
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all" 
                value={newSlot.available_capacity} 
                onChange={(e) => setNewSlot({...newSlot, available_capacity: parseInt(e.target.value)})} 
                min="1" 
                required 
              />
            </div>
            <div className="pb-3 flex items-center">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  className="h-4 w-4 text-primary-600 rounded focus:ring-primary-500 border-slate-300"
                  checked={newSlot.is_active} 
                  onChange={(e) => setNewSlot({...newSlot, is_active: e.target.checked})} 
                />
                <span className="text-sm font-bold text-slate-700">Active</span>
              </label>
            </div>
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-primary-200 hover:bg-primary-700 transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Slot'}
            </button>
          </form>
        </div>

        {/* Existing Slots Table */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold text-slate-400 uppercase">
                <tr>
                  <th className="px-6 py-3.5">ID</th>
                  <th className="px-6 py-3.5">Name</th>
                  <th className="px-6 py-3.5">Start Time</th>
                  <th className="px-6 py-3.5">End Time</th>
                  <th className="px-6 py-3.5">Capacity</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {slots.map((slot) => (
                  <tr key={slot.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900">
                      #{slot.id}
                    </td>
                    <td className="px-6 py-4">
                      {slot.slot_name}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Clock className="h-4 w-4 text-slate-400" />
                        {slot.start_time}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Clock className="h-4 w-4 text-slate-400" />
                        {slot.end_time}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Users className="h-4 w-4 text-primary-500" />
                        <span className="font-bold">{slot.available_capacity} left</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full ${slot.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {slot.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDeleteSlot(slot.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Delete Slot"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {slots.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-slate-400 font-medium">
                      No delivery slots found. Add a new slot to get started!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDeliverySlots;
