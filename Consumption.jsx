import React, { useState, useEffect } from 'react';
import { consumptionAPI } from '../utils/api';
import { FileSpreadsheet, Filter, Download } from 'lucide-react';

const Consumption = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPCB, setFilterPCB] = useState('all');
  const [filterComponent, setFilterComponent] = useState('all');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await consumptionAPI.getAll();
      setHistory(data);
    } catch (error) {
      console.error('Error loading consumption history:', error);
    } finally {
      setLoading(false);
    }
  };

  const uniquePCBs = [...new Set(history.map((h) => h.pcbName))];
  const uniqueComponents = [...new Set(history.map((h) => h.componentName))];

  const filteredHistory = history.filter((h) => {
    if (filterPCB !== 'all' && h.pcbName !== filterPCB) return false;
    if (filterComponent !== 'all' && h.componentName !== filterComponent) return false;
    return true;
  });

  const totalConsumed = filteredHistory.reduce((sum, h) => sum + h.quantity, 0);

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
          <h1 className="text-4xl font-bold gradient-text mb-2">Consumption History</h1>
          <p className="text-gray-400">Track component usage across all PCB productions</p>
        </div>
        <button className="btn btn-secondary">
          <Download className="w-5 h-5 mr-2 inline" />
          Export Report
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-900 to-blue-800 bg-opacity-30 border border-blue-700 rounded-xl p-6">
          <p className="text-sm text-blue-300 font-semibold mb-1">Total Transactions</p>
          <p className="text-4xl font-bold text-white">{filteredHistory.length}</p>
        </div>
        <div className="bg-gradient-to-br from-green-900 to-green-800 bg-opacity-30 border border-green-700 rounded-xl p-6">
          <p className="text-sm text-green-300 font-semibold mb-1">Total Units Consumed</p>
          <p className="text-4xl font-bold text-white">{totalConsumed}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-900 to-purple-800 bg-opacity-30 border border-purple-700 rounded-xl p-6">
          <p className="text-sm text-purple-300 font-semibold mb-1">Unique Components</p>
          <p className="text-4xl font-bold text-white">{uniqueComponents.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl p-6 border border-gray-700 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <Filter className="w-5 h-5 text-accent" />
          <h3 className="text-lg font-bold text-white">Filters</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Filter by PCB</label>
            <select
              value={filterPCB}
              onChange={(e) => setFilterPCB(e.target.value)}
              className="input"
            >
              <option value="all">All PCBs</option>
              {uniquePCBs.map((pcb) => (
                <option key={pcb} value={pcb}>
                  {pcb}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Filter by Component
            </label>
            <select
              value={filterComponent}
              onChange={(e) => setFilterComponent(e.target.value)}
              className="input"
            >
              <option value="all">All Components</option>
              {uniqueComponents.map((comp) => (
                <option key={comp} value={comp}>
                  {comp}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl border border-gray-700 overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Component</th>
              <th>PCB</th>
              <th>Production ID</th>
              <th>Quantity Consumed</th>
            </tr>
          </thead>
          <tbody>
            {filteredHistory.map((item) => (
              <tr key={item.id}>
                <td className="text-gray-300">
                  {new Date(item.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </td>
                <td>
                  <div className="font-semibold text-white">{item.componentName}</div>
                </td>
                <td>
                  <span className="badge badge-info">{item.pcbName}</span>
                </td>
                <td className="text-gray-300 font-mono">
                  #{item.productionId.toString().padStart(4, '0')}
                </td>
                <td>
                  <span className="text-accent font-bold">{item.quantity} units</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredHistory.length === 0 && (
          <div className="text-center py-12">
            <FileSpreadsheet className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No consumption history found</p>
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="mt-6 bg-blue-900 bg-opacity-20 border border-blue-700 rounded-xl p-6">
        <h3 className="text-lg font-bold text-blue-300 mb-2">About Consumption Tracking</h3>
        <p className="text-blue-200 text-sm">
          This page shows a complete history of all component consumption. Every time a PCB
          production is recorded, the system automatically deducts the required components from
          inventory and logs the transaction here. Use the filters above to analyze consumption
          patterns by specific PCBs or components.
        </p>
      </div>
    </div>
  );
};

export default Consumption;
