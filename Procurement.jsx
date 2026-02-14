import React, { useState, useEffect } from 'react';
import { procurementAPI } from '../utils/api';
import { ShoppingCart, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const Procurement = () => {
  const [triggers, setTriggers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadTriggers();
  }, []);

  const loadTriggers = async () => {
    try {
      const data = await procurementAPI.getAll();
      setTriggers(data);
    } catch (error) {
      console.error('Error loading procurement triggers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id) => {
    if (!window.confirm('Mark this procurement trigger as resolved?')) return;
    try {
      await procurementAPI.update(id, { status: 'Resolved' });
      await loadTriggers();
    } catch (error) {
      alert(error.message);
    }
  };

  const filteredTriggers = triggers.filter((t) => {
    if (filter === 'all') return true;
    return t.status === filter;
  });

  const pendingCount = triggers.filter((t) => t.status === 'Pending').length;
  const criticalCount = triggers.filter((t) => t.priority === 'Critical').length;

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
          <h1 className="text-4xl font-bold gradient-text mb-2">Procurement Triggers</h1>
          <p className="text-gray-400">Manage low-stock alerts and procurement recommendations</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-red-900 bg-opacity-20 border border-red-700 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-400 font-semibold mb-1">Critical Items</p>
              <p className="text-3xl font-bold text-red-300">{criticalCount}</p>
            </div>
            <AlertTriangle className="w-12 h-12 text-red-400" />
          </div>
        </div>
        <div className="bg-amber-900 bg-opacity-20 border border-amber-700 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-amber-400 font-semibold mb-1">Pending Orders</p>
              <p className="text-3xl font-bold text-amber-300">{pendingCount}</p>
            </div>
            <Clock className="w-12 h-12 text-amber-400" />
          </div>
        </div>
        <div className="bg-green-900 bg-opacity-20 border border-green-700 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-400 font-semibold mb-1">Total Triggers</p>
              <p className="text-3xl font-bold text-green-300">{triggers.length}</p>
            </div>
            <ShoppingCart className="w-12 h-12 text-green-400" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {['all', 'Pending', 'Resolved'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filter === f
                ? 'bg-accent text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {f === 'all' ? 'All' : f}
          </button>
        ))}
      </div>

      {/* Triggers List */}
      <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl border border-gray-700 overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>Priority</th>
              <th>Component</th>
              <th>Part Number</th>
              <th>Current Stock</th>
              <th>Monthly Required</th>
              <th>Recommended Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTriggers.map((trigger) => (
              <tr key={trigger.id}>
                <td>
                  <span
                    className={`badge ${
                      trigger.priority === 'Critical' ? 'badge-danger' : 'badge-warning'
                    }`}
                  >
                    {trigger.priority}
                  </span>
                </td>
                <td>
                  <div className="font-semibold text-white">{trigger.componentName}</div>
                  <div className="text-xs text-gray-400">
                    Created: {new Date(trigger.createdAt).toLocaleDateString()}
                  </div>
                </td>
                <td className="text-gray-300 font-mono">{trigger.partNumber}</td>
                <td>
                  <span className="text-red-400 font-bold">{trigger.currentStock}</span>
                </td>
                <td className="text-gray-300">{trigger.monthlyRequired}</td>
                <td>
                  <span className="text-green-400 font-bold">{trigger.recommendedOrder} units</span>
                </td>
                <td>
                  {trigger.status === 'Pending' ? (
                    <span className="badge badge-warning">
                      <Clock className="w-3 h-3 mr-1 inline" />
                      Pending
                    </span>
                  ) : (
                    <span className="badge badge-success">
                      <CheckCircle className="w-3 h-3 mr-1 inline" />
                      Resolved
                    </span>
                  )}
                </td>
                <td>
                  {trigger.status === 'Pending' && (
                    <button
                      onClick={() => handleResolve(trigger.id)}
                      className="btn btn-success text-sm py-1 px-3"
                    >
                      Mark Resolved
                    </button>
                  )}
                  {trigger.status === 'Resolved' && (
                    <span className="text-xs text-gray-500">
                      {trigger.resolvedAt
                        ? new Date(trigger.resolvedAt).toLocaleDateString()
                        : 'Resolved'}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredTriggers.length === 0 && (
          <div className="text-center py-12">
            <ShoppingCart className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">
              {filter === 'all'
                ? 'No procurement triggers'
                : `No ${filter.toLowerCase()} triggers`}
            </p>
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="mt-6 bg-blue-900 bg-opacity-20 border border-blue-700 rounded-xl p-6">
        <h3 className="text-lg font-bold text-blue-300 mb-2">How Procurement Triggers Work</h3>
        <p className="text-blue-200 text-sm">
          Procurement triggers are automatically generated when component stock falls below 20% of
          the monthly requirement. The system recommends ordering 1.5x the monthly requirement to
          maintain healthy stock levels and prevent production delays.
        </p>
      </div>
    </div>
  );
};

export default Procurement;
