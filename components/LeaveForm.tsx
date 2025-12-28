import React, { useState, useEffect } from 'react';
import { User, LeaveRequest, LeaveStatus } from '../types';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface LeaveFormProps {
  currentUser: User;
  onSubmit: (data: Omit<LeaveRequest, 'id' | 'status' | 'user'>) => void;
  onCancel: () => void;
}

const LeaveForm: React.FC<LeaveFormProps> = ({ currentUser, onSubmit, onCancel }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [duration, setDuration] = useState(0);

  // Lunar Date State
  const [lunarDay, setLunarDay] = useState(''); // ១៥
  const [lunarMoon, setLunarMoon] = useState('កើត'); // កើត
  const [lunarMonth, setLunarMonth] = useState(''); // ចេត្រ
  const [lunarYear, setLunarYear] = useState(''); // ឆ្លូវ
  const [lunarSak, setLunarSak] = useState('ត្រីស័ក'); // ត្រីស័ក

  // Auto-calculate duration when dates change
  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = end.getTime() - start.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      
      if (diffDays > 0) {
        setDuration(diffDays);
      } else {
        setDuration(0);
      }
    }
  }, [startDate, endDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (duration <= 0) {
      alert("កាលបរិច្ឆេទមិនត្រឹមត្រូវ។ ថ្ងៃបញ្ចប់ត្រូវតែធំជាង ឬស្មើថ្ងៃចាប់ផ្តើម។");
      return;
    }
    onSubmit({
      userId: currentUser.id,
      startDate,
      endDate,
      durationDays: duration,
      reason,
      historyWithPermission: 2, 
      historyWithoutPermission: 0,
      lunarDay,
      lunarMoon,
      lunarMonth,
      lunarYear,
      lunarSak
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md max-w-2xl mx-auto border border-gray-200 overflow-hidden transition-all">
      <div 
        className="bg-blue-900 p-4 flex justify-between items-center cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h2 className="text-xl font-bold font-header text-white">ដាក់ពាក្យស្នើសុំច្បាប់</h2>
        <button className="text-white hover:bg-blue-800 p-1 rounded">
          {isExpanded ? <ChevronUp size={24}/> : <ChevronDown size={24}/>}
        </button>
      </div>
      
      {isExpanded && (
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Auto-filled Info */}
            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded text-sm mb-4">
              <div>
                <span className="text-gray-500">ឈ្មោះ៖</span> <span className="font-bold">{currentUser.name}</span>
              </div>
              <div>
                <span className="text-gray-500">តួនាទី៖</span> <span className="font-bold">{currentUser.position}</span>
              </div>
            </div>

            {/* Lunar Date Section */}
            <div className="bg-yellow-50 p-4 rounded border border-yellow-100">
               <label className="block text-sm font-bold text-yellow-800 mb-2">កាលបរិច្ឆេទចន្ទគតិ (សម្រាប់បោះពុម្ព)</label>
               <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                 <input placeholder="ថ្ងៃ (ឧ. ១៥)" className="border p-2 rounded text-sm" value={lunarDay} onChange={e=>setLunarDay(e.target.value)} required />
                 <select className="border p-2 rounded text-sm" value={lunarMoon} onChange={e=>setLunarMoon(e.target.value)}>
                    <option value="កើត">កើត</option>
                    <option value="រនោច">រនោច</option>
                 </select>
                 <input placeholder="ខែ (ឧ. ចេត្រ)" className="border p-2 rounded text-sm" value={lunarMonth} onChange={e=>setLunarMonth(e.target.value)} required />
                 <input placeholder="ឆ្នាំ (ឧ. ឆ្លូវ)" className="border p-2 rounded text-sm" value={lunarYear} onChange={e=>setLunarYear(e.target.value)} required />
                 <input placeholder="ស័ក (ឧ. ត្រីស័ក)" className="border p-2 rounded text-sm" value={lunarSak} onChange={e=>setLunarSak(e.target.value)} required />
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">ចាប់ពីថ្ងៃទី</label>
                <input 
                  type="date" 
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">ដល់ថ្ងៃទី</label>
                <input 
                  type="date" 
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">ចំនួន (ថ្ងៃ)</label>
              <input 
                type="number" 
                readOnly
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-gray-100 cursor-not-allowed font-bold text-blue-900"
                value={duration}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">មូលហេតុ</label>
              <textarea 
                required
                rows={3}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                placeholder="បញ្ជាក់មូលហេតុច្បាស់លាស់..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>

            <div className="pt-4 flex justify-end gap-3">
              <button 
                type="button" 
                onClick={() => {
                  setIsExpanded(false);
                  onCancel();
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                បោះបង់
              </button>
              <button 
                type="submit" 
                className="px-4 py-2 bg-blue-700 text-white rounded-md hover:bg-blue-800"
              >
                ដាក់ពាក្យស្នើសុំ
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default LeaveForm;