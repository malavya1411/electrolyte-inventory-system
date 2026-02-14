import React, { useState, useEffect } from 'react';
import { productionsAPI, pcbsAPI } from '../utils/api';
import { Factory, Plus, CheckCircle, AlertTriangle } from 'lucide-react';

const Production = () => {
  const [productions, setProductions] = useState([]);
  const [pcbs, setPcbs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    pcbId: '',
    quantity: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [prodData, pcbData] = await Promise.all([
        productionsAPI.getAll(),
        pcbsAPI.getAll(),
      ]);
      setProductions(prodData);
      setPcbs(pcbData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const result = await productionsAPI.create(formData);
      await loadData();
      alert(result.message || 'Production recorded successfully!');
      closeModal();
    } catch (error) {
      setError(error.message);
    }
  };

  const openModal = () => {
    setFormData({
      pcbId: '',
      quantity: '',
      date: new Date().toISOString().split('T')[0],
    });
    setError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setError('');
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
          <h1 className="text-4xl font-bold gradient-text mb-2">Production Entry</h1>
          <p className="text-gray-400">Record PCB production and automatically deduct stock</p>
        </div>
        <button onClick={openModal} className="btn btn-primary">
          <Plus className="w-5 h-5 mr-2 inline" />
          Record Production
        </button>
      </div>

      {/* Production History */}
      <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl border border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">Production History</h2>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Production ID</th>
              <th>PCB Name</th>
              <th>Quantity</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {productions.map((prod) => (
              <tr key={prod.id}>
                <td className="text-gray-300 font-mono">#{prod.id.toString().padStart(4, '0')}</td>
                <td>
                  <div className="flex items-center gap-2">
                    <Factory className="w-4 h-4 text-accent" />
                    <span className="font-semibold text-white">{prod.pcbName}</span>
                  </div>
                </td>
                <td className="text-white font-semibold">{prod.quantity} units</td>
                <td className="text-gray-300">{new Date(prod.date).toLocaleDateString()}</td>
                <td>
                  <span className="badge badge-success">
                    <CheckCircle className="w-3 h-3 mr-1 inline" />
                    {prod.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {productions.length === 0 && (
          <div className="text-center py-12">
            <Factory className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No production records yet</p>
          </div>
        )}
      </div>

      {/* Production Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="p-6 border-b border-gray-700">
              <h2 className="text-2xl font-bold text-white">Record Production</h2>
              <p className="text-sm text-gray-400 mt-1">
                Stock will be automatically deducted based on PCB component requirements
              </p>
            </div>
            <form onSubmit={handleSubmit} className="p-6">
              {error && (
                <div className="bg-red-900 bg-opacity-30 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-4 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold mb-1">Production Failed</p>
                    <p className="text-sm">{error}</p>
                  </div>
                </div>
              )}

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Select PCB *
                  </label>
                  <select
                    value={formData.pcbId}
                    onChange={(e) => setFormData({ ...formData, pcbId: e.target.value })}
                    className="input"
                    required
                  >
                    <option value="">Choose a PCB</option>
                    {pcbs.map((pcb) => (
                      <option key={pcb.id} value={pcb.id}>
                        {pcb.name} - {pcb.components.length} components
                      </option>
                    ))}
                  </select>
                </div>

                {formData.pcbId && (
                  <div className="bg-gray-900 bg-opacity-50 p-4 rounded-lg">
                    <h4 className="text-sm font-semibold text-gray-400 mb-3">
                      Components Required per Unit:
                    </h4>
                    <div className="space-y-2">
                      {pcbs
                        .find((p) => p.id === parseInt(formData.pcbId))
                        ?.components.map((pc, idx) => (
                          <div key={idx} className="flex items-center justify-between text-sm">
                            <span className="text-gray-300">{pc.component?.name}</span>
                            <span className="text-white font-medium">{pc.quantity}x</span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Production Quantity *
                  </label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="input"
                    placeholder="Number of PCBs to produce"
                    min="1"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Production Date *
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="input"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button type="submit" className="btn btn-success flex-1">
                  <CheckCircle className="w-5 h-5 mr-2 inline" />
                  Record Production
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

export default Production;
