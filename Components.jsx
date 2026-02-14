import React, { useState, useEffect } from 'react';
import { componentsAPI } from '../utils/api';
import { Plus, Edit, Trash2, Upload, Download, Search, AlertCircle } from 'lucide-react';

const Components = () => {
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingComponent, setEditingComponent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    partNumber: '',
    currentStock: '',
    monthlyRequired: '',
    category: '',
    value: '',
    packageType: '',
  });

  useEffect(() => {
    loadComponents();
  }, []);

  const loadComponents = async () => {
    try {
      const data = await componentsAPI.getAll();
      setComponents(data);
    } catch (error) {
      console.error('Error loading components:', error);
      alert('Failed to load components');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingComponent) {
        await componentsAPI.update(editingComponent.id, formData);
      } else {
        await componentsAPI.create(formData);
      }
      await loadComponents();
      closeModal();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this component?')) return;
    try {
      await componentsAPI.delete(id);
      await loadComponents();
    } catch (error) {
      alert(error.message);
    }
  };

  const openModal = (component = null) => {
    if (component) {
      setEditingComponent(component);
      setFormData({
        name: component.name,
        partNumber: component.partNumber,
        currentStock: component.currentStock,
        monthlyRequired: component.monthlyRequired,
        category: component.category,
        value: component.value,
        packageType: component.package,
      });
    } else {
      setEditingComponent(null);
      setFormData({
        name: '',
        partNumber: '',
        currentStock: '',
        monthlyRequired: '',
        category: '',
        value: '',
        packageType: '',
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingComponent(null);
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const result = await componentsAPI.importFromExcel(file);
      alert(result.message);
      await loadComponents();
    } catch (error) {
      alert(error.message);
    }
    e.target.value = '';
  };

  const filteredComponents = components.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.partNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold gradient-text mb-2">Component Inventory</h1>
          <p className="text-gray-400">Manage your electronic components</p>
        </div>
        <div className="flex gap-3">
          <label className="btn btn-secondary cursor-pointer">
            <Upload className="w-5 h-5 mr-2 inline" />
            Import Excel
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleImport}
              className="hidden"
            />
          </label>
          <button onClick={() => componentsAPI.exportToExcel()} className="btn btn-secondary">
            <Download className="w-5 h-5 mr-2 inline" />
            Export Excel
          </button>
          <button onClick={() => openModal()} className="btn btn-primary">
            <Plus className="w-5 h-5 mr-2 inline" />
            Add Component
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search components..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-12"
          />
        </div>
      </div>

      {/* Components Table */}
      <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl border border-gray-700 overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>Component Name</th>
              <th>Part Number</th>
              <th>Category</th>
              <th>Current Stock</th>
              <th>Monthly Required</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredComponents.map((component) => {
              const stockPercentage = (component.currentStock / component.monthlyRequired) * 100;
              const isLowStock = component.currentStock < component.lowStockThreshold;

              return (
                <tr key={component.id}>
                  <td>
                    <div className="font-semibold text-white">{component.name}</div>
                    <div className="text-xs text-gray-400">{component.value}</div>
                  </td>
                  <td className="text-gray-300">{component.partNumber}</td>
                  <td>
                    <span className="badge badge-info">{component.category}</span>
                  </td>
                  <td className="text-white font-semibold">{component.currentStock}</td>
                  <td className="text-gray-300">{component.monthlyRequired}</td>
                  <td>
                    <span
                      className={`badge ${
                        isLowStock
                          ? 'badge-danger'
                          : stockPercentage < 50
                          ? 'badge-warning'
                          : 'badge-success'
                      }`}
                    >
                      {isLowStock ? 'Low Stock' : stockPercentage < 50 ? 'Medium' : 'Good'}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openModal(component)}
                        className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(component.id)}
                        className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredComponents.length === 0 && (
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No components found</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="p-6 border-b border-gray-700">
              <h2 className="text-2xl font-bold text-white">
                {editingComponent ? 'Edit Component' : 'Add Component'}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Component Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Part Number *
                  </label>
                  <input
                    type="text"
                    value={formData.partNumber}
                    onChange={(e) => setFormData({ ...formData, partNumber: e.target.value })}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Current Stock *
                  </label>
                  <input
                    type="number"
                    value={formData.currentStock}
                    onChange={(e) => setFormData({ ...formData, currentStock: e.target.value })}
                    className="input"
                    min="0"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Monthly Required *
                  </label>
                  <input
                    type="number"
                    value={formData.monthlyRequired}
                    onChange={(e) => setFormData({ ...formData, monthlyRequired: e.target.value })}
                    className="input"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="input"
                    placeholder="e.g., Capacitor, Resistor"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Value</label>
                  <input
                    type="text"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    className="input"
                    placeholder="e.g., 10µF, 1kΩ"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">Package Type</label>
                  <input
                    type="text"
                    value={formData.packageType}
                    onChange={(e) => setFormData({ ...formData, packageType: e.target.value })}
                    className="input"
                    placeholder="e.g., SMD-0805"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary flex-1">
                  {editingComponent ? 'Update Component' : 'Add Component'}
                </button>
                <button type="button" onClick={closeModal} className="btn btn-secondary flex-1">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Components;
