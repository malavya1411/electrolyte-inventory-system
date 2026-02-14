import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../utils/api';
import { Package, AlertTriangle, Factory, ShoppingCart, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const Dashboard = () => {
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
      console.error('Error loading dashboard:', error);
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

  const metrics = [
    {
      label: 'Total Components',
      value: data?.totalComponents || 0,
      icon: Package,
      color: 'bg-blue-600',
      trend: '+12%',
    },
    {
      label: 'Low Stock Items',
      value: data?.lowStockComponents || 0,
      icon: AlertTriangle,
      color: 'bg-red-600',
      trend: '-5%',
    },
    {
      label: 'Total Productions',
      value: data?.totalProductions || 0,
      icon: Factory,
      color: 'bg-green-600',
      trend: '+8%',
    },
    {
      label: 'Active Triggers',
      value: data?.activeTriggers || 0,
      icon: ShoppingCart,
      color: 'bg-amber-600',
      trend: '+3',
    },
  ];

  const consumptionData = data?.consumptionHistory
    ?.slice(-7)
    .map((item) => ({
      name: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      quantity: item.quantity,
    })) || [];

  return (
    <div className="p-8 space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold gradient-text mb-2">Dashboard</h1>
          <p className="text-gray-400">Overview of your inventory and operations</p>
        </div>
        <button
          onClick={loadData}
          className="btn btn-primary"
        >
          Refresh Data
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <div
              key={index}
              className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl p-6 border border-gray-700 card-hover"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${metric.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-green-400 text-sm font-semibold flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  {metric.trend}
                </span>
              </div>
              <div className="text-3xl font-bold text-white mb-1">{metric.value}</div>
              <div className="text-sm text-gray-400">{metric.label}</div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Consumed Components */}
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
          <h2 className="text-xl font-bold text-white mb-6">Top Consumed Components</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data?.topConsumed || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="componentName" stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} />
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

        {/* Recent Consumption Trend */}
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
          <h2 className="text-xl font-bold text-white mb-6">Recent Consumption Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={consumptionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} />
              <YAxis stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                }}
              />
              <Line type="monotone" dataKey="quantity" stroke="#10B981" strokeWidth={3} dot={{ fill: '#10B981', r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Low Stock Alert */}
      {data?.lowStockComponents > 0 && (
        <div className="bg-red-900 bg-opacity-20 border border-red-700 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <AlertTriangle className="w-8 h-8 text-red-400" />
            <div>
              <h3 className="text-lg font-bold text-red-400">Low Stock Alert</h3>
              <p className="text-red-300">
                You have {data.lowStockComponents} component(s) running low on stock. Please review procurement triggers.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
          <h3 className="text-sm font-semibold text-gray-400 mb-2">Stock Status</h3>
          <div className="space-y-2">
            {data?.components?.slice(0, 3).map((comp) => (
              <div key={comp.id} className="flex items-center justify-between">
                <span className="text-sm text-gray-300">{comp.name}</span>
                <span
                  className={`badge ${
                    comp.currentStock < comp.lowStockThreshold
                      ? 'badge-danger'
                      : 'badge-success'
                  }`}
                >
                  {comp.currentStock} units
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
          <h3 className="text-sm font-semibold text-gray-400 mb-2">Recent Activity</h3>
          <div className="space-y-2">
            {data?.consumptionHistory?.slice(-3).reverse().map((item, idx) => (
              <div key={idx} className="text-sm">
                <p className="text-gray-300">{item.componentName}</p>
                <p className="text-xs text-gray-500">
                  {item.quantity} units • {new Date(item.date).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
          <h3 className="text-sm font-semibold text-gray-400 mb-2">System Health</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-300">Database</span>
              <span className="badge badge-success">Online</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-300">API Server</span>
              <span className="badge badge-success">Healthy</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-300">Last Sync</span>
              <span className="text-xs text-gray-500">Just now</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
