import React, { useState } from 'react';
import { Search, Plus, Edit, Trash2, Users, Mail, Phone, Calendar } from 'lucide-react';

const UserManagement = () => {
  const [users] = useState([
    {
      id: '1',
      name: 'John Doe',
      email: 'john.doe@email.com',
      phone: '+91 98765 43210',
      totalBookings: 3,
      totalSpent: 125000,
      lastBooking: '2024-01-15',
      status: 'active',
      joinDate: '2023-08-20'
    },
    {
      id: '2',
      name: 'Sarah Wilson',
      email: 'sarah.wilson@email.com',
      phone: '+91 87654 32109',
      totalBookings: 1,
      totalSpent: 35000,
      lastBooking: '2024-01-10',
      status: 'active',
      joinDate: '2024-01-05'
    },
    {
      id: '3',
      name: 'Mike Johnson',
      email: 'mike.johnson@email.com',
      phone: '+91 76543 21098',
      totalBookings: 5,
      totalSpent: 280000,
      lastBooking: '2024-01-20',
      status: 'premium',
      joinDate: '2023-06-15'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'premium': return 'bg-secondary-100 text-secondary-700';
      case 'active': return 'bg-success-100 text-success-700';
      case 'inactive': return 'bg-error-100 text-error-700';
      default: return 'bg-neutral-100 text-neutral-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary-950">User Management</h1>
          <p className="text-primary-700 mt-1">Manage guest profiles and customer relationships</p>
        </div>
        <button className="bg-secondary-600 hover:bg-secondary-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-600 text-sm font-medium">Total Users</p>
              <p className="text-2xl font-bold text-primary-950">{users.length}</p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-600 text-sm font-medium">Premium Users</p>
              <p className="text-2xl font-bold text-primary-950">
                {users.filter(u => u.status === 'premium').length}
              </p>
            </div>
            <Calendar className="w-8 h-8 text-purple-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-600 text-sm font-medium">Total Revenue</p>
              <p className="text-2xl font-bold text-primary-950">
                ₹{users.reduce((sum, user) => sum + user.totalSpent, 0).toLocaleString()}
              </p>
            </div>
            <Users className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-600 text-sm font-medium">Avg Spending</p>
              <p className="text-2xl font-bold text-primary-950">
                ₹{Math.round(users.reduce((sum, user) => sum + user.totalSpent, 0) / users.length).toLocaleString()}
              </p>
            </div>
            <Users className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary-500" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-primary-300 rounded-lg focus:ring-2 focus:ring-secondary-500 focus:border-secondary-500 transition-colors"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-primary-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-primary-50 border-b border-primary-200">
              <tr>
                <th className="text-left p-4 font-semibold text-primary-950">User</th>
                <th className="text-left p-4 font-semibold text-primary-950">Contact</th>
                <th className="text-left p-4 font-semibold text-primary-950">Bookings</th>
                <th className="text-left p-4 font-semibold text-primary-950">Total Spent</th>
                <th className="text-left p-4 font-semibold text-primary-950">Last Booking</th>
                <th className="text-left p-4 font-semibold text-primary-950">Status</th>
                <th className="text-left p-4 font-semibold text-primary-950">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-primary-100 hover:bg-primary-25 transition-colors">
                  <td className="p-4">
                    <div>
                      <p className="font-medium text-primary-950">{user.name}</p>
                      <p className="text-primary-600 text-sm">Joined {new Date(user.joinDate).toLocaleDateString()}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-primary-700 text-sm">
                        <Mail className="w-3 h-3 mr-2" />
                        {user.email}
                      </div>
                      <div className="flex items-center text-primary-700 text-sm">
                        <Phone className="w-3 h-3 mr-2" />
                        {user.phone}
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="font-semibold text-primary-950">{user.totalBookings}</span>
                  </td>
                  <td className="p-4">
                    <span className="font-semibold text-secondary-600">₹{user.totalSpent.toLocaleString()}</span>
                  </td>
                  <td className="p-4">
                    <span className="text-primary-700 text-sm">{new Date(user.lastBooking).toLocaleDateString()}</span>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center space-x-2">
                      <button className="text-primary-600 hover:text-secondary-600 transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="text-error-600 hover:text-error-700 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;