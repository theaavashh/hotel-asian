'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { Calendar, Users, X, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface AvailabilityCheckerProps {
  className?: string;
}

interface GuestCounts {
  adults: number;
  children: number;
  rooms: number;
}

interface DateRange {
  checkIn: string;
  checkOut: string;
}

export const AvailabilityChecker: React.FC<AvailabilityCheckerProps> = ({ className }) => {
  // State management
  const [dateRange, setDateRange] = useState<DateRange>(() => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return {
      checkIn: today.toISOString().split('T')[0] || '',
      checkOut: tomorrow.toISOString().split('T')[0] || ''
    };
  });
  
  const [guestCounts, setGuestCounts] = useState<GuestCounts>({
    adults: 1,
    children: 0,
    rooms: 1
  });
  
  const [uiState, setUiState] = useState({
    showDatePicker: false,
    showGuestSelector: false,
    activeField: null as 'checkIn' | 'checkOut' | null,
    focusedField: null as 'checkIn' | 'checkOut' | 'guests' | null,
    currentMonth: new Date()
  });

  // Utility functions
  const getDaysInMonth = (date: Date): (Date | null)[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const days: (Date | null)[] = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  };

  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0] || '';
  };

  const isDateInRange = useCallback((date: Date): boolean => {
    const { checkIn, checkOut } = dateRange;
    if (!checkIn && !checkOut) return false;
    
    const dateStr = formatDate(date);
    if (checkIn && !checkOut) {
      return dateStr === checkIn;
    }
    if (checkIn && checkOut) {
      return dateStr >= checkIn && dateStr <= checkOut;
    }
    return false;
  }, [dateRange]);

  // Event handlers
  const handleDateClick = useCallback((date: Date) => {
    const dateStr = formatDate(date);
    if (!dateStr) return;
    
    const { activeField } = uiState;
    
    if (activeField === 'checkIn') {
      if (dateRange.checkOut && dateStr > dateRange.checkOut) {
        setDateRange(prev => ({ ...prev, checkOut: '' }));
      }
      setDateRange(prev => ({ ...prev, checkIn: dateStr }));
      
      if (!dateRange.checkOut) {
        setUiState(prev => ({ ...prev, activeField: 'checkOut' }));
      } else {
        setUiState(prev => ({ 
          ...prev, 
          activeField: null, 
          showDatePicker: false 
        }));
      }
    } else if (activeField === 'checkOut') {
      if (dateStr > dateRange.checkIn) {
        setDateRange(prev => ({ ...prev, checkOut: dateStr }));
        setUiState(prev => ({ 
          ...prev, 
          activeField: null, 
          showDatePicker: false 
        }));
      }
    }
  }, [uiState.activeField, dateRange]);

  const openDatePicker = useCallback((field: 'checkIn' | 'checkOut') => {
    setUiState(prev => ({
      ...prev,
      activeField: field,
      showDatePicker: true,
      focusedField: field
    }));
  }, []);

  const closeDatePicker = useCallback(() => {
    setUiState(prev => ({
      ...prev,
      showDatePicker: false,
      activeField: null,
      focusedField: null
    }));
  }, []);

  const openGuestSelector = useCallback(() => {
    setUiState(prev => ({
      ...prev,
      showGuestSelector: true,
      focusedField: 'guests'
    }));
  }, []);

  const closeGuestSelector = useCallback(() => {
    setUiState(prev => ({
      ...prev,
      showGuestSelector: false,
      focusedField: null
    }));
  }, []);

  const updateGuestCount = useCallback((type: keyof GuestCounts, value: number) => {
    setGuestCounts(prev => ({ ...prev, [type]: value }));
  }, []);

  const navigateMonth = useCallback((direction: 'next' | 'prev') => {
    setUiState(prev => {
      const newMonth = new Date(prev.currentMonth);
      if (direction === 'next') {
        newMonth.setMonth(newMonth.getMonth() + 1);
      } else {
        const today = new Date();
        const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        if (prev.currentMonth > currentMonthStart) {
          return prev; // Don't go before current month
        } else {
          newMonth.setMonth(newMonth.getMonth() - 1);
        }
      }
      return { ...prev, currentMonth: newMonth };
    });
  }, []);

  // Computed values
  const totalGuests = useMemo(() => 
    guestCounts.adults + guestCounts.children, 
    [guestCounts.adults, guestCounts.children]
  );

  const currentMonthDays = useMemo(() => 
    getDaysInMonth(uiState.currentMonth), 
    [uiState.currentMonth]
  );

  const nextMonthDays = useMemo(() => 
    getDaysInMonth(new Date(uiState.currentMonth.getFullYear(), uiState.currentMonth.getMonth() + 1, 1)), 
    [uiState.currentMonth]
  );

  // Sub-components
  const CheckInSection = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className={`relative ${isMobile ? 'w-full' : 'flex-1 border-r border-gray-200'}`}>
      <div className={`flex items-center ${isMobile ? 'mb-1' : 'justify-center mb-1'}`}>
        <Calendar className="w-4 h-4 text-amber-700 mr-2" />
        <span className="text-amber-800 font-medium text-sm lg:text-base">Check In</span>
      </div>
      <button
        onClick={() => openDatePicker('checkIn')}
        className={`text-amber-900 font-semibold bg-transparent outline-none w-full text-center hover:text-amber-700 transition-colors ${
          isMobile 
            ? 'text-base border-2 border-amber-200 rounded-lg py-3 px-4 hover:border-amber-300' 
            : 'text-sm lg:text-base border-none py-1'
        }`}
      >
        {dateRange.checkIn ? new Date(dateRange.checkIn).toLocaleDateString() : 'Select date'}
      </button>
      {uiState.focusedField === 'checkIn' && (
        <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-amber-600" />
      )}
    </div>
  );

  const CheckOutSection = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className={`relative ${isMobile ? 'w-full' : 'flex-1 border-r border-gray-200'}`}>
      <div className={`flex items-center ${isMobile ? 'mb-1' : 'justify-center mb-1'}`}>
        <Calendar className="w-4 h-4 text-amber-700 mr-2" />
        <span className="text-amber-800 font-medium text-sm lg:text-base">Check Out</span>
      </div>
      <button
        onClick={() => openDatePicker('checkOut')}
        className={`text-amber-900 font-semibold bg-transparent outline-none w-full text-center hover:text-amber-700 transition-colors ${
          isMobile 
            ? 'text-base border-2 border-amber-200 rounded-lg py-3 px-4 hover:border-amber-300' 
            : 'text-sm lg:text-base border-none py-1'
        }`}
      >
        {dateRange.checkOut ? new Date(dateRange.checkOut).toLocaleDateString() : 'Select date'}
      </button>
      {uiState.focusedField === 'checkOut' && (
        <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-amber-600" />
      )}
    </div>
  );

  const GuestSection = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div 
      className={`relative cursor-pointer hover:bg-amber-50 transition-colors ${
        isMobile ? 'w-full border-2 border-amber-200 rounded-lg py-3 px-4 hover:border-amber-300' : 'flex-1 border-r border-gray-200 p-2'
      }`}
      onClick={openGuestSelector}
    >
      <div className={`flex items-center ${isMobile ? 'mb-1' : 'justify-center mb-1'}`}>
        <Users className="w-4 h-4 text-amber-700 mr-2" />
        <span className="text-amber-800 font-medium text-sm lg:text-base">Guests</span>
      </div>
      <div className={`text-amber-900 font-semibold text-center ${
        isMobile ? 'text-base' : 'text-sm lg:text-base'
      }`}>
        {totalGuests} Guest{totalGuests > 1 ? 's' : ''}
      </div>
      {uiState.focusedField === 'guests' && (
        <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-amber-600" />
      )}
    </div>
  );

  const CheckAvailabilityButton = ({ isMobile = false }: { isMobile?: boolean }) => (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => {/* Handle availability check */}}
      className={`bg-black text-white font-semibold transition-all duration-300 shadow-lg hover:shadow-xl rounded-lg ${
        isMobile 
          ? 'w-full py-4 px-6 text-lg' 
          : 'w-full py-2 px-4 text-sm lg:text-base'
      }`}
    >
      Check Availability
    </motion.button>
  );

  const MobileLayout = () => (
    <div className="block lg:hidden p-4">
      <div className="grid grid-cols-2 gap-3">
        <CheckInSection isMobile />
        <CheckOutSection isMobile />
        <GuestSection isMobile />
        <CheckAvailabilityButton isMobile />
      </div>
    </div>
  );

  const DesktopLayout = () => (
    <div className="hidden lg:flex w-full items-center">
      <CheckInSection />
      <CheckOutSection />
      <GuestSection />
      <div className="flex-1 p-1 flex items-center justify-center">
        <CheckAvailabilityButton />
      </div>
    </div>
  );

  return (
    <div className={`relative z-30 mx-auto max-w-5xl px-4 -mt-10   ${className || ''}`}>
      <div className="w-full bg-white py-3 rounded-lg shadow-lg border border-gray-200">
        <MobileLayout />
        <DesktopLayout />
      </div>

      {/* Guest Selector Modal */}
      <AnimatePresence>
        {uiState.showGuestSelector && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 z-50 w-full max-w-md mx-4 md:mx-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-amber-600 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <h4 className="text-xl font-semibold text-gray-900">Select guests</h4>
              </div>
              <button
                onClick={closeGuestSelector}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Guest Selection */}
            <div className="space-y-3">
              {/* Adults Section */}
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="font-medium text-gray-900 text-lg">Adults</h5>
                  <p className="text-sm text-gray-500">Ages 13 or above</p>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => updateGuestCount('adults', Math.max(1, guestCounts.adults - 1))}
                    disabled={guestCounts.adults <= 1}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                      guestCounts.adults <= 1
                        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                        : 'border-amber-200 text-amber-600 hover:border-amber-300'
                    }`}
                  >
                    <span className="text-lg font-medium">−</span>
                  </button>
                  <span className="w-8 text-center font-semibold text-gray-900 text-lg">{guestCounts.adults}</span>
                  <button
                    onClick={() => updateGuestCount('adults', Math.min(guestCounts.adults + 1, 10))}
                    disabled={guestCounts.adults >= 10}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                      guestCounts.adults >= 10
                        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                        : 'border-amber-200 text-amber-600 hover:border-amber-300'
                    }`}
                  >
                    <span className="text-lg font-medium">+</span>
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-200"></div>

              {/* Children Section */}
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="font-medium text-gray-900 text-lg">Children</h5>
                  <p className="text-sm text-gray-500">Ages 2 – 12</p>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => updateGuestCount('children', Math.max(0, guestCounts.children - 1))}
                    disabled={guestCounts.children <= 0}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                      guestCounts.children <= 0
                        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                        : 'border-amber-200 text-amber-600 hover:border-amber-300'
                    }`}
                  >
                    <span className="text-lg font-medium">−</span>
                  </button>
                  <span className="w-8 text-center font-semibold text-gray-900 text-lg">{guestCounts.children}</span>
                  <button
                    onClick={() => updateGuestCount('children', Math.min(guestCounts.children + 1, 8))}
                    disabled={guestCounts.children >= 8}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                      guestCounts.children >= 8
                        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                        : 'border-amber-200 text-amber-600 hover:border-amber-300'
                    }`}
                  >
                    <span className="text-lg font-medium">+</span>
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-200"></div>

              {/* Rooms Section */}
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="font-medium text-gray-900 text-lg">Rooms</h5>
                  <p className="text-sm text-gray-500">Number of rooms needed</p>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => updateGuestCount('rooms', Math.max(1, guestCounts.rooms - 1))}
                    disabled={guestCounts.rooms <= 1}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                      guestCounts.rooms <= 1
                        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                        : 'border-amber-200 text-amber-600 hover:border-amber-300'
                    }`}
                  >
                    <span className="text-lg font-medium">−</span>
                  </button>
                  <span className="w-8 text-center font-semibold text-gray-900 text-lg">{guestCounts.rooms}</span>
                  <button
                    onClick={() => updateGuestCount('rooms', Math.min(guestCounts.rooms + 1, 5))}
                    disabled={guestCounts.rooms >= 5}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                      guestCounts.rooms >= 5
                        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                        : 'border-amber-200 text-amber-600 hover:border-amber-300'
                    }`}
                  >
                    <span className="text-lg font-medium">+</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Total Summary */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total guests:</span>
                <span className="font-semibold text-gray-900">{totalGuests}</span>
              </div>
            </div>

            {/* Done Button */}
            <div className="mt-3 text-center">
              <button
                onClick={closeGuestSelector}
                className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
              >
                Done
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Date Picker Modal */}
      <AnimatePresence>
        {uiState.showDatePicker && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 z-50 w-full max-w-4xl mx-4 md:mx-0"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-lg font-semibold text-gray-900">Select dates</h4>
              <button
                onClick={closeDatePicker}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Calendar Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Calendar */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <button
                    onClick={() => navigateMonth('prev')}
                    disabled={uiState.currentMonth.getMonth() === new Date().getMonth() && uiState.currentMonth.getFullYear() === new Date().getFullYear()}
                    className={`p-1 rounded transition-colors ${
                      uiState.currentMonth.getMonth() === new Date().getMonth() && uiState.currentMonth.getFullYear() === new Date().getFullYear()
                        ? 'text-gray-300 cursor-not-allowed'
                        : 'hover:bg-gray-100 text-gray-600'
                    }`}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <h5 className="text-lg font-medium text-gray-900">
                    {new Date(uiState.currentMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </h5>
                  <div className="w-5" />
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
                    <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                      {day}
                    </div>
                  ))}
                  
                  {currentMonthDays.map((day, index) => (
                    <div key={index} className="text-center">
                      {day ? (
                        <button
                          onClick={() => handleDateClick(day)}
                          className={`w-10 h-10 rounded-full text-sm font-medium transition-all ${
                            isDateInRange(day)
                              ? 'bg-black text-white'
                              : 'text-gray-900 hover:bg-gray-100'
                          }`}
                        >
                          {day.getDate()}
                        </button>
                      ) : (
                        <div className="w-10 h-10" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Calendar */}
              <div className="hidden lg:block">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-5" />
                  <h5 className="text-lg font-medium text-gray-900">
                    {new Date(uiState.currentMonth.getFullYear(), uiState.currentMonth.getMonth() + 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </h5>
                  <button
                    onClick={() => navigateMonth('next')}
                    className="p-1 hover:bg-gray-100 rounded transition-colors"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                  </button>
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
                    <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                      {day}
                    </div>
                  ))}
                  
                  {nextMonthDays.map((day, index) => (
                    <div key={index} className="text-center">
                      {day ? (
                        <button
                          onClick={() => handleDateClick(day)}
                          className={`w-10 h-10 rounded-full text-sm font-medium transition-all ${
                            isDateInRange(day)
                              ? 'bg-black text-white'
                              : 'text-gray-900 hover:bg-gray-100'
                          }`}
                        >
                          {day.getDate()}
                        </button>
                      ) : (
                        <div className="w-10 h-10" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="text-sm text-gray-600 text-center mt-6">
              {uiState.activeField === 'checkIn' && !dateRange.checkIn && 'Select your check-in date'}
              {uiState.activeField === 'checkIn' && dateRange.checkIn && !dateRange.checkOut && 'Select your check-out date'}
              {dateRange.checkIn && dateRange.checkOut && 'Dates selected!'}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}