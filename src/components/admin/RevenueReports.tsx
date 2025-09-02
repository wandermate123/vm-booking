import React, { useState } from 'react';
import { Download, Calendar, TrendingUp, DollarSign, Package, Home } from 'lucide-react';

const RevenueReports = () => {
  const [dateRange, setDateRange] = useState('month');
  
  const revenueData = {
    totalRevenue: 1205000,
    villaRevenue: 854000,
    packageRevenue: 351000,
    growth: 12.5,
    bookingsCount: 89,
    avgBookingValue: 13539
  };

  const monthlyData = [
    { month: 'Jan', revenue: 185000, bookings: 18 },
    { month: 'Feb', revenue: 220000, bookings: 22 },
    { month: 'Mar', revenue: 195000, bookings: 19 },
    { month: 'Apr', revenue: 240000, bookings: 24 },
    { month: 'May', revenue: 210000, bookings: 21 },
    { month: 'Jun', revenue: 155000, bookings: 15 }
  ];

  const topVillas = [
    { name: 'Kingfisher Villa', bookings: 35, revenue: 770000 },
    { name: 'Hornbill Villa', bookings: 28, revenue: 504000 },
    { name: 'Glass Cottage', bookings: 26, revenue: 390000 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary-950">Revenue Reports</h1>
          <p className="text-primary-700 mt-1">Analytics and financial insights</p>
        </div>
        <div className="flex gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-primary-300 rounded-lg focus:ring-2 focus:ring-secondary-500 transition-colors"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
          <button className="bg-secondary-600 hover:bg-secondary-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Revenue Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100 col-span-1 md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-primary-950">Total Revenue</h2>
            <div className="flex items-center text-success-600">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span className="text-sm font-medium">+{revenueData.growth}%</span>
            </div>
          </div>
          <p className="text-4xl font-bold text-secondary-600 mb-2">
            ₹{revenueData.totalRevenue.toLocaleString()}
          </p>
          <p className="text-primary-700">vs last {dateRange}</p>
          
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-primary-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <Home className="w-5 h-5 text-primary-600" />
                <span className="text-sm font-medium text-primary-600">Villa Revenue</span>
              </div>
              <p className="text-xl font-bold text-primary-950 mt-2">
                ₹{revenueData.villaRevenue.toLocaleString()}
              </p>
            </div>
            <div className="bg-secondary-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <Package className="w-5 h-5 text-secondary-600" />
                <span className="text-sm font-medium text-secondary-600">Package Revenue</span>
              </div>
              <p className="text-xl font-bold text-primary-950 mt-2">
                ₹{revenueData.packageRevenue.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
            <div className="flex items-center justify-between mb-2">
              <Calendar className="w-5 h-5 text-blue-500" />
              <span className="text-sm font-medium text-primary-600">Total Bookings</span>
            </div>
            <p className="text-2xl font-bold text-primary-950">{revenueData.bookingsCount}</p>
            <p className="text-primary-700 text-sm">this {dateRange}</p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium text-primary-600">Avg Booking Value</span>
            </div>
            <p className="text-2xl font-bold text-primary-950">₹{revenueData.avgBookingValue.toLocaleString()}</p>
            <p className="text-primary-700 text-sm">per booking</p>
          </div>
        </div>
      </div>

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <h2 className="text-xl font-semibold text-primary-950 mb-6">Monthly Revenue Trend</h2>
          <div className="space-y-4">
            {monthlyData.map((data, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <span className="text-primary-700 font-medium w-8">{data.month}</span>
                  <div className="flex-1">
                    <div className="bg-primary-100 rounded-full h-3 w-32">
                      <div 
                        className="bg-secondary-600 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${(data.revenue / 250000) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-primary-950">₹{data.revenue.toLocaleString()}</p>
                  <p className="text-primary-600 text-sm">{data.bookings} bookings</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performing Villas */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <h2 className="text-xl font-semibold text-primary-950 mb-6">Top Performing Villas</h2>
          <div className="space-y-4">
            {topVillas.map((villa, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-primary-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    index === 0 ? 'bg-secondary-600' : 
                    index === 1 ? 'bg-primary-600' : 'bg-primary-400'
                  }`}>
                    <span className="text-white font-bold">#{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-medium text-primary-950">{villa.name}</p>
                    <p className="text-primary-600 text-sm">{villa.bookings} bookings</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-secondary-600">₹{villa.revenue.toLocaleString()}</p>
                  <p className="text-primary-600 text-sm">revenue</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RevenueReports;