import React, { useState } from 'react';
import { LeaveRequest, LeaveStatus, UserRole, User, Mission } from '../types';
import { ChevronLeft, ChevronRight, Download, Filter, FileText, CheckCircle, Clock } from 'lucide-react';
import { KHMER_MONTHS, PUBLIC_HOLIDAYS_2025, formatDateToKhmer } from '../constants';

interface DashboardProps {
  currentUser: User;
  users: User[];
  requests: LeaveRequest[];
  missions: Mission[];
  onViewRequest: (req: LeaveRequest) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ currentUser, users, requests, missions, onViewRequest }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [filterText, setFilterText] = useState('');

  // Helper to get days in month
  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const daysInMonth = getDaysInMonth(selectedMonth, selectedYear);
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Helper to check status for a cell
  const getStatusForDay = (userId: string, day: number) => {
    const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const checkDate = new Date(dateStr).getTime();

    // Check Missions (M)
    const mission = missions.find(m => {
      const start = new Date(m.startDate).getTime();
      const end = new Date(m.endDate).getTime();
      return m.participants.includes(userId) && checkDate >= start && checkDate <= end;
    });
    if (mission) return { code: 'M', color: 'bg-blue-300 text-blue-900', title: mission.title };

    // Check Leaves (P) or Absent (A)
    const leave = requests.find(r => {
      const start = new Date(r.startDate).getTime();
      const end = new Date(r.endDate).getTime();
      return r.userId === userId && r.status === LeaveStatus.APPROVED && checkDate >= start && checkDate <= end;
    });
    
    if (leave) {
      // Heuristic: If reason mentions "Absent" or "No Permission", treat as A
      if (leave.reason.includes('អវត្តមាន') || leave.reason.includes('អត់ច្បាប់')) {
        return { code: 'A', color: 'bg-red-300 text-red-900', title: leave.reason };
      }
      return { code: 'P', color: 'bg-yellow-300 text-yellow-900', title: leave.reason };
    }
    
    // Check Pending (p)
    const pending = requests.find(r => {
      const start = new Date(r.startDate).getTime();
      const end = new Date(r.endDate).getTime();
      return r.userId === userId && r.status.includes('PENDING') && checkDate >= start && checkDate <= end;
    });
    if (pending) return { code: '?', color: 'bg-gray-100 text-gray-500', title: 'Pending: ' + pending.reason };

    return null;
  };

  const getDayStyle = (day: number) => {
      const date = new Date(selectedYear, selectedMonth, day);
      const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
      const dayKey = `${day}-${selectedMonth + 1}`; // Format D-M for holiday check

      let style = "";
      
      // Check Public Holiday
      if (PUBLIC_HOLIDAYS_2025[dayKey]) {
          style = "bg-red-100";
      } else if (dayOfWeek === 0 || dayOfWeek === 6) {
          // Weekend
          style = "bg-orange-100";
      }

      return { style, title: PUBLIC_HOLIDAYS_2025[dayKey] || (dayOfWeek === 0 ? "ថ្ងៃអាទិត្យ" : dayOfWeek === 6 ? "ថ្ងៃសៅរ៍" : "") };
  };

  const calculateStats = (userId: string) => {
    let pCount = 0;
    let mCount = 0;
    let aCount = 0;
    for (let day = 1; day <= daysInMonth; day++) {
      const status = getStatusForDay(userId, day);
      if (status?.code === 'P') pCount++;
      if (status?.code === 'M') mCount++;
      if (status?.code === 'A') aCount++;
    }
    return { pCount, mCount, aCount };
  };

  // Filter out SYSTEM_ADMIN from the view
  const displayUsers = users.filter(u => u.role !== UserRole.SYSTEM_ADMIN);

  const filteredUsers = displayUsers.filter(u => 
    u.name.toLowerCase().includes(filterText.toLowerCase()) || 
    u.username.toLowerCase().includes(filterText.toLowerCase())
  );

  // --- Logic for Pending Approvals Section ---
  const isApprover = currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.DIRECTOR;
  const pendingRequests = requests.filter(req => {
    if (currentUser.role === UserRole.ADMIN && req.status === LeaveStatus.PENDING_ADMIN) return true;
    if (currentUser.role === UserRole.DIRECTOR && req.status === LeaveStatus.PENDING_DIRECTOR) return true;
    return false;
  });

  return (
    <div className="bg-white rounded-lg shadow h-full flex flex-col overflow-hidden">
      
      {/* APPROVER SECTION: Pending Requests Queue */}
      {isApprover && pendingRequests.length > 0 && (
        <div className="bg-yellow-50 border-b border-yellow-200 p-4">
          <h3 className="font-bold text-yellow-800 flex items-center gap-2 mb-3">
             <Clock size={20} /> សំណើដែលរង់ចាំការអនុម័តរបស់អ្នក ({pendingRequests.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
             {pendingRequests.map(req => (
               <div key={req.id} onClick={() => onViewRequest(req)} className="bg-white p-3 rounded border shadow-sm hover:shadow-md cursor-pointer flex justify-between items-center group transition">
                  <div>
                    <p className="font-bold text-blue-900">{req.user.name}</p>
                    <p className="text-xs text-gray-500">{req.user.position}</p>
                    <div className="text-sm mt-1">
                      <span className="font-medium text-gray-700">{req.durationDays} ថ្ងៃ</span> 
                      <span className="text-gray-400 mx-1">|</span>
                      <span className="text-gray-600">{formatDateToKhmer(req.startDate)}</span>
                    </div>
                  </div>
                  <button className="text-blue-600 group-hover:bg-blue-50 p-2 rounded-full">
                     <CheckCircle size={20} />
                  </button>
               </div>
             ))}
          </div>
        </div>
      )}

      {/* Header Controls */}
      <div className="p-4 border-b flex flex-col md:flex-row justify-between items-center gap-4 bg-blue-50">
        <div className="flex items-center gap-4">
           <button onClick={() => {
             if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear(y => y - 1); }
             else { setSelectedMonth(m => m - 1); }
           }} className="p-1 hover:bg-gray-200 rounded"><ChevronLeft/></button>
           
           <h2 className="text-xl font-bold font-header text-blue-900 min-w-[200px] text-center">
             ខែ{KHMER_MONTHS[selectedMonth]} ឆ្នាំ{selectedYear}
           </h2>

           <button onClick={() => {
             if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear(y => y + 1); }
             else { setSelectedMonth(m => m + 1); }
           }} className="p-1 hover:bg-gray-200 rounded"><ChevronRight/></button>
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1">
             <input 
               type="text" 
               placeholder="ស្វែងរកឈ្មោះ..." 
               className="pl-8 pr-2 py-2 border rounded text-sm w-full"
               value={filterText}
               onChange={e => setFilterText(e.target.value)}
             />
             <Filter className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
          </div>
          <button className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm">
             <Download size={16}/> Export
          </button>
        </div>
      </div>

      {/* Spreadsheet Grid */}
      <div className="flex-1 overflow-auto relative">
        <table className="min-w-max border-collapse w-full text-xs">
          <thead className="bg-gray-100 sticky top-0 z-10">
            <tr>
              <th className="sticky left-0 z-20 bg-gray-100 border p-2 w-[50px]">L.R</th>
              <th className="sticky left-[50px] z-20 bg-gray-100 border p-2 w-[180px] text-left">ឈ្មោះ</th>
              <th className="sticky left-[230px] z-20 bg-gray-100 border p-2 w-[100px] text-left">តួនាទី</th>
              {daysArray.map(day => {
                  const { style, title } = getDayStyle(day);
                  return (
                    <th key={day} className={`border p-1 w-[30px] text-center ${style}`} title={title}>{day}</th>
                  );
              })}
              <th className="border p-2 w-[40px] bg-yellow-50">P</th>
              <th className="border p-2 w-[40px] bg-blue-50">M</th>
              <th className="border p-2 w-[40px] bg-red-50">A</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user, idx) => {
              const stats = calculateStats(user.id);
              return (
                <tr key={user.id} className="hover:bg-gray-50 group">
                  <td className="sticky left-0 bg-white group-hover:bg-gray-50 border p-2 text-center text-gray-500">{idx + 1}</td>
                  <td className="sticky left-[50px] bg-white group-hover:bg-gray-50 border p-2 font-bold text-blue-900 truncate max-w-[180px]" title={user.name}>
                    {/* Display Full Name now as requested */}
                    {user.name}
                  </td>
                  <td className="sticky left-[230px] bg-white group-hover:bg-gray-50 border p-2 text-gray-600 truncate max-w-[100px]" title={user.position}>{user.position}</td>
                  {daysArray.map(day => {
                    const status = getStatusForDay(user.id, day);
                    const { style, title } = getDayStyle(day);
                    return (
                      <td key={day} className={`border text-center p-0.5 ${status ? status.color : style}`} title={status?.title || title}>
                        {status?.code || ''}
                      </td>
                    );
                  })}
                  <td className="border text-center font-bold bg-yellow-50">{stats.pCount > 0 ? stats.pCount : ''}</td>
                  <td className="border text-center font-bold bg-blue-50">{stats.mCount > 0 ? stats.mCount : ''}</td>
                  <td className="border text-center font-bold bg-red-50">{stats.aCount > 0 ? stats.aCount : ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {/* Legend */}
      <div className="p-4 border-t bg-gray-50 flex gap-6 text-xs overflow-x-auto">
        <div className="flex items-center gap-2 flex-shrink-0">
           <span className="w-6 h-6 bg-yellow-200 flex items-center justify-center font-bold text-yellow-800 border rounded">P</span>
           <span>ច្បាប់ (Permission)</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
           <span className="w-6 h-6 bg-blue-200 flex items-center justify-center font-bold text-blue-800 border rounded">M</span>
           <span>បេសកកម្ម (Mission)</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
           <span className="w-6 h-6 bg-red-200 flex items-center justify-center font-bold text-red-800 border rounded">A</span>
           <span>អវត្តមាន (Absent)</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
           <span className="w-6 h-6 bg-orange-100 flex items-center justify-center border rounded"></span>
           <span>សៅរ៍/អាទិត្យ</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
           <span className="w-6 h-6 bg-red-100 flex items-center justify-center border rounded"></span>
           <span>បុណ្យជាតិ</span>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;