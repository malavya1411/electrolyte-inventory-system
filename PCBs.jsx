import React, { useState, useEffect } from 'react';
import { pcbsAPI, componentsAPI } from '../utils/api';
import { Plus, CircuitBoard, X } from 'lucide-react';

const PCBs = () => {
  const [pcbs, setPcbs] = useState([]);
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    components: [],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [pcbData, compData] = await Promise.all([
        pcbsAPI.getAll(),
        componentsAPI.getAll(),
      ]);
      setPcbs(pcbData);
      setComponents(compData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await pcbsAPI.create(formData);
      await loadData();
      closeModal();
    } catch (error) {
      alert(error.message);
    }
  };

  const openModal = () => {
    setFormData({
      name: '',
      description: '',
      components: [],
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const addComponentToPCB = () => {
    setFormData({
      ...formData,
      components: [...formData.components, { componentId: '', quantity: 1 }],
    });
  };

  const removeComponentFromPCB = (index) => {
    const newComponents = [...formData.components];
    newComponents.splice(index, 1);
    setFormData({ ...formData, components: newComponents });
  };

  const updatePCBComponent = (index, field, value) => {
    const newComponents = [...formData.components];
    newComponents[index][field] = field === 'componentId' ? parseInt(value) : parseInt(value);
    setFormData({ ...formData, components: newComponents });
  };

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
          <h1 className="text-4xl font-bold gradient-text mb-2">PCB Component Mapping</h1>
          <p className="text-gray-400">Define components used in each PCB</p>
        </div>
        <button onClick={openModal} className="btn btn-primary">
          <Plus className="w-5 h-5 mr-2 inline" />
          Add PCB
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pcbs.map((pcb) => (
          <div
            key={pcb.id}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl p-6 border border-gray-700 card-hover"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-accent p-3 rounded-lg">
                <CircuitBoard className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{pcb.name}</h3>
                <p className="text-sm text-gray-400">{pcb.description}</p>
              </div>
            </div>

            <div className="border-t border-gray-700 pt-4">
              <h4 className="text-sm font-semibold text-gray-400 mb-3">Components Required:</h4>
              <div className="space-y-2">
                {pcb.components.map((pc, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-gray-900 bg-opacity-50 p-3 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-white">{pc.component?.name}</p>
                      <p className="text-xs text-gray-400">{pc.component?.partNumber}</p>
                    </div>
                    <span className="badge badge-info">{pc.quantity}x</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-700">
              <p className="text-xs text-gray-500">
                Created: {new Date(pcb.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      {pcbs.length === 0 && (
        <div className="text-center py-12">
          <CircuitBoard className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No PCBs defined yet</p>
        </div>
      )}

      {/* Add PCB Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-content max-w-3xl">
            <div className="p-6 border-b border-gray-700">
              <h2 className="text-2xl font-bold text-white">Add New PCB</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    PCB Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input"
                    placeholder="e.g., PCB-A, Main Board"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input"
                    rows="2"
                    placeholder="Brief description of the PCB"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-300">
                      Components *
                    </label>
                    <button
                      type="button"
                      onClick={addComponentToPCB}
                      className="text-sm text-accent hover:text-amber-400"
                    >
                      + Add Component
                    </button>
                  </div>

                  <div className="space-y-3">
                    {formData.components.map((pc, index) => (
                      <div key={index} className="flex gap-3 items-start bg-gray-900 bg-opacity-50 p-3 rounded-lg">
                        <div className="flex-1">
                          <select
                            value={pc.componentId}
                            onChange={(e) => updatePCBComponent(index, 'componentId', e.target.value)}
                            className="input mb-2"
                            required
                          >
                            <option value="">Select Component</option>
                            {components.map((comp) => (
                              <option key={comp.id} value={comp.id}>
                                {comp.name} - {comp.partNumber}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            value={pc.quantity}
                            onChange={(e) => updatePCBComponent(index, 'quantity', e.target.value)}
                            className="input"
                            placeholder="Quantity"
                            min="1"
                            required
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeComponentFromPCB(index)}
                          className="p-2 bg-red-600 hover:bg-red-700 rounded-lg mt-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    {formData.components.length === 0 && (
                      <p className="text-sm text-gray-400 text-center py-4">
                        No components added yet. Click "Add Component" to start.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary flex-1">
                  Create PCB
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

export default PCBs;
