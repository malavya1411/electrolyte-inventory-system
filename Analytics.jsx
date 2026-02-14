import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../utils/api';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Package, AlertTriangle, Activity } from 'lucide-react';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const result = await analyticsAPI.getSummary();
      setData(result);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="spinner"></div>
      </div>
    );
  }

  const COLORS = ['#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#8B5CF6'];

  // Stock status distribution
  const stockStatus = [
    {
      name: 'Good Stock',
      value: data.components.filter((c) => c.currentStock >= c.monthlyRequired).length,
    },
    {
      name: 'Medium Stock',
      value: data.components.filter(
        (c) => c.currentStock >= c.lowStockThreshold && c.currentStock < c.monthlyRequired
      ).length,
    },
    {
      name: 'Low Stock',
      value: data.components.filter((c) => c.currentStock < c.lowStockThreshold).length,
    },
  ];

  // Component categories
  const categoryData = data.components.reduce((acc, comp) => {
    const existing = acc.find((a) => a.name === comp.category);
    if (existing) {
      existing.value++;
    } else {
      acc.push({ name: comp.category, value: 1 });
    }
    return acc;
  }, []);

  // Consumption trend (last 10 entries)
  const consumptionTrend = data.consumptionHistory
    .slice(-10)
    .map((item) => ({
      date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      quantity: item.quantity,
      component: item.componentName.substring(0, 15),
    }));

  return (
    <div className="p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold gradient-text mb-2">Analytics Dashboard</h1>
          <p className="text-gray-400">Insights into consumption patterns and inventory health</p>
        </div>
        <button onClick={loadData} className="btn btn-primary">
          Refresh Data
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-900 bg-opacity-20 border border-blue-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <Package className="w-8 h-8 text-blue-400" />
            <TrendingUp className="w-5 h-5 text-green-400" />
          </div>
          <p className="text-3xl font-bold text-white mb-1">{data.totalComponents}</p>
          <p className="text-sm text-blue-300">Total Components</p>
        </div>

        <div className="bg-red-900 bg-opacity-20 border border-red-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <AlertTriangle className="w-8 h-8 text-red-400" />
          </div>
          <p className="text-3xl font-bold text-white mb-1">{data.lowStockComponents}</p>
          <p className="text-sm text-red-300">Low Stock Items</p>
        </div>

        <div className="bg-green-900 bg-opacity-20 border border-green-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <Activity className="w-8 h-8 text-green-400" />
          </div>
          <p className="text-3xl font-bold text-white mb-1">{data.consumptionHistory.length}</p>
          <p className="text-sm text-green-300">Total Transactions</p>
        </div>

        <div className="bg-purple-900 bg-opacity-20 border border-purple-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <Activity className="w-8 h-8 text-purple-400" />
          </div>
          <p className="text-3xl font-bold text-white mb-1">
            {data.consumptionHistory.reduce((sum, item) => sum + item.quantity, 0)}
          </p>
          <p className="text-sm text-purple-300">Units Consumed</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Top Consumed Components */}
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
          <h2 className="text-xl font-bold text-white mb-6">Top Consumed Components</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.topConsumed}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="componentName"
                stroke="#9CA3AF"
                tick={{ fill: '#9CA3AF', fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                }}
              />
              <Bar dataKey="totalConsumed" fill="#F59E0B" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Stock Status Distribution */}
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
          <h2 className="text-xl font-bold text-white mb-6">Stock Status Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stockStatus}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {stockStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Consumption Trend */}
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
          <h2 className="text-xl font-bold text-white mb-6">Recent Consumption Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={consumptionTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} />
              <YAxis stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                }}
              />
              <Line
                type="monotone"
                dataKey="quantity"
                stroke="#10B981"
                strokeWidth={3}
                dot={{ fill: '#10B981', r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Component Categories */}
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
          <h2 className="text-xl font-bold text-white mb-6">Component Categories</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis type="number" stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} />
              <YAxis type="category" dataKey="name" stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} width={100} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                }}
              />
              <Bar dataKey="value" fill="#3B82F6" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Component Stats */}
      <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
        <h2 className="text-xl font-bold text-white mb-6">Component Stock Summary</h2>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Component Name</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>Monthly Required</th>
                <th>Stock %</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.components.map((comp) => {
                const stockPercentage = Math.round((comp.currentStock / comp.monthlyRequired) * 100);
                const isLow = comp.currentStock < comp.lowStockThreshold;

                return (
                  <tr key={comp.id}>
                    <td className="font-semibold text-white">{comp.name}</td>
                    <td>
                      <span className="badge badge-info">{comp.category}</span>
                    </td>
                    <td className="text-white font-bold">{comp.currentStock}</td>
                    <td className="text-gray-300">{comp.monthlyRequired}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-700 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full ${
                              isLow ? 'bg-red-500' : stockPercentage < 50 ? 'bg-amber-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-400 w-12">{stockPercentage}%</span>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          isLow ? 'badge-danger' : stockPercentage < 50 ? 'badge-warning' : 'badge-success'
                        }`}
                      >
                        {isLow ? 'Low' : stockPercentage < 50 ? 'Medium' : 'Good'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
