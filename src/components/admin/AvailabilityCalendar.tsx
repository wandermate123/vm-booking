import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, Edit } from 'lucide-react';
import { BookingService } from '../../services/bookingService';

interface AvailabilityCalendarProps {
  villaId?: string;
}

const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({ villaId }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [availability, setAvailability] = useState<Record<string, boolean>>({});
  const [bookings, setBookings] = useState<Record<string, any>>({});
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    loadAvailabilityData();
  }, [currentDate, villaId]);

  const loadAvailabilityData = async () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const availabilityData: Record<string, boolean> = {};
    const bookingData: Record<string, any> = {};

    for (let day = 1; day <= daysInMonth; day++) {
      const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      if (villaId) {
        const isAvailable = await BookingService.checkAvailability(villaId, date, date);
        availabilityData[date] = isAvailable;
      } else {
        availabilityData[date] = true; // Show all dates as available for overview
      }
    }

    setAvailability(availabilityData);
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'next') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else {
      newDate.setMonth(newDate.getMonth() - 1);
    }
    setCurrentDate(newDate);
  };

  const generateCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    
    return days;
  };

  const handleDateClick = (day: number) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const days = generateCalendar();

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
      <div className="flex items-center justify-between mb-6">
        <button 
          onClick={() => navigateMonth('prev')}
          className="p-2 hover:bg-primary-100 rounded-lg transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-primary-600" />
        </button>
        
        <h3 className="text-xl font-semibold text-primary-950">
          {months[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h3>
        
        <button 
          onClick={() => navigateMonth('next')}
          className="p-2 hover:bg-primary-100 rounded-lg transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-primary-600" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-4">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="p-3 text-center font-medium text-primary-600 text-sm">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day, index) => {
          if (!day) return <div key={index} className="p-3"></div>;
          
          const year = currentDate.getFullYear();
          const month = currentDate.getMonth();
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isAvailable = availability[dateStr];
          const isSelected = selectedDate === dateStr;
          const isToday = new Date().toDateString() === new Date(dateStr).toDateString();
          
          return (
            <button
              key={day}
              onClick={() => handleDateClick(day)}
              className={`
                p-3 text-sm rounded-lg transition-all duration-200 relative
                ${isSelected ? 'bg-secondary-600 text-white shadow-lg' : 
                  isAvailable ? 'bg-success-100 text-success-700 hover:bg-success-200' : 
                  'bg-error-100 text-error-700 hover:bg-error-200'}
                ${isToday ? 'ring-2 ring-primary-400' : ''}
              `}
            >
              {day}
              {!isAvailable && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-1 h-6 bg-error-500 transform rotate-45"></div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center space-x-6 mt-6 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-success-100 rounded"></div>
          <span className="text-primary-700">Available</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-error-100 rounded"></div>
          <span className="text-primary-700">Booked</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-secondary-600 rounded"></div>
          <span className="text-primary-700">Selected</span>
        </div>
      </div>

      {selectedDate && (
        <div className="mt-6 p-4 bg-primary-50 rounded-lg border border-primary-200">
          <h4 className="font-semibold text-primary-950 mb-2">
            {new Date(selectedDate).toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </h4>
          <div className="flex space-x-2">
            <button className="bg-secondary-600 hover:bg-secondary-700 text-white px-4 py-2 rounded text-sm transition-colors flex items-center gap-2">
              <Plus className="w-3 h-3" />
              Block Date
            </button>
            <button className="bg-primary-800 hover:bg-primary-900 text-white px-4 py-2 rounded text-sm transition-colors flex items-center gap-2">
              <Edit className="w-3 h-3" />
              Set Special Rate
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AvailabilityCalendar;