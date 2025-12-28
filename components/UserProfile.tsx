import React from 'react';
import { User } from '../types';
import { formatDateToKhmer, KHMER_MONTHS } from '../constants';

interface UserProfileProps {
  user: User;
}

const UserProfile: React.FC<UserProfileProps> = ({ user }) => {
  // Helper to format date for the specific view
  const formatDOB = (dateString: string) => {
    const d = new Date(dateString);
    return `ថ្ងៃទី${d.getDate()} ខែ${KHMER_MONTHS[d.getMonth()]} ឆ្នាំ${d.getFullYear()}`;
  };

  return (
    <div className="bg-white rounded shadow-sm border border-gray-200">
      {/* Header */}
      <div className="border-b px-6 py-4 flex items-center gap-2">
         <h2 className="text-xl font-header text-blue-900 font-bold">ព័ត៌មានមន្រ្តីរាជការ</h2>
         <span className="text-gray-400 text-sm">»</span>
         <span className="text-blue-500 font-header">ព័ត៌មានមន្ត្រីរាជការ</span>
      </div>

      <div className="p-8 flex flex-col md:flex-row gap-8">
        {/* Left Column: Photo */}
        <div className="flex-shrink-0 flex flex-col items-center gap-4">
          <div className="w-48 h-60 bg-gray-200 border border-gray-300 shadow-inner flex items-center justify-center overflow-hidden">
            {user.profileUrl ? (
              <img src={user.profileUrl} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-gray-400">No Photo</span>
            )}
          </div>
          <button className="px-6 py-2 border border-red-400 text-red-500 rounded hover:bg-red-50 text-sm">
             កែរូបភាពគ្រួសារ
          </button>
        </div>

        {/* Right Column: Info */}
        <div className="flex-1">
          <h3 className="text-2xl font-header text-gray-700 mb-6">ព័ត៌មានទូទៅ</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm font-header">
             <div className="grid grid-cols-[140px_1fr]">
                <span className="text-gray-500">គោត្តនាម និងនាម:</span>
                <span className="text-blue-600 font-bold text-lg">{user.name}</span>
             </div>
             <div className="grid grid-cols-[140px_1fr]">
                <span className="text-gray-500">លេខសំបុត្រកំណើត:</span>
                <span className="text-blue-600">{user.civilServantId || 'N/A'}</span>
             </div>

             <div className="grid grid-cols-[140px_1fr]">
                <span className="text-gray-500">គោត្តនាម និងនាម ឡាតាំង:</span>
                <span className="text-blue-600 uppercase">{user.username}</span>
             </div>
             <div className="grid grid-cols-[140px_1fr]">
                <span className="text-gray-500">លេខអត្ត.សញ្ជាតិខ្មែរ:</span>
                <span className="text-blue-600">{user.id}</span>
             </div>

             <div className="grid grid-cols-[140px_1fr]">
                <span className="text-gray-500">ភេទ:</span>
                <span className="text-blue-600">{user.gender === 'M' ? 'ប្រុស' : 'ស្រី'}</span>
             </div>
             <div className="grid grid-cols-[140px_1fr]">
                <span className="text-gray-500">លេខលិខិតឆ្លងដែន:</span>
                <span className="text-blue-600">{user.financialId || 'N/A'}</span>
             </div>

             <div className="grid grid-cols-[140px_1fr]">
                <span className="text-gray-500">ថ្ងៃខែឆ្នាំកំណើត:</span>
                <span className="text-blue-600">{formatDOB(user.dob)}</span>
             </div>
             <div className="grid grid-cols-[140px_1fr]">
                <span className="text-gray-500">លេខទូរស័ព្ទ:</span>
                <span className="text-blue-600">{user.phoneNumber || 'N/A'}</span>
             </div>

             <div className="grid grid-cols-[140px_1fr]">
                <span className="text-gray-500">អត្តលេខមន្ត្រីរាជការ:</span>
                <span className="text-blue-600">{user.id}</span>
             </div>
             <div className="grid grid-cols-[140px_1fr]">
                <span className="text-gray-500">អ៊ីម៉ែល:</span>
                <span className="text-blue-600">{user.email || 'N/A'}</span>
             </div>

             <div className="grid grid-cols-[140px_1fr] col-span-2">
                <span className="text-gray-500">ទីកន្លែងកំណើត:</span>
                <span className="text-blue-600">{user.placeOfBirth || 'មិនមានទិន្នន័យ'}</span>
             </div>

             <div className="grid grid-cols-[140px_1fr] col-span-2">
                <span className="text-gray-500">អាសយដ្ឋាន:</span>
                <span className="text-blue-600">{user.currentAddress || 'មិនមានទិន្នន័យ'}</span>
             </div>
          </div>
        </div>
      </div>

      {/* Footer Tabs / Extra Info */}
      <div className="mt-8 border-t bg-gray-50 px-6 py-4">
        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
           <div className="flex items-center gap-2 cursor-pointer hover:text-blue-600">
             <span className="text-blue-600 font-bold border-b-2 border-blue-600 pb-1">ស្ថានភាពមន្ត្រី</span>
           </div>
           <div className="flex items-center gap-2 cursor-pointer hover:text-blue-600">
             <span>ឋានន្តរស័ក្កិ និងថ្នាក់</span>
           </div>
           <div className="flex items-center gap-2 cursor-pointer hover:text-blue-600">
             <span>មុខតំណែង</span>
           </div>
           <div className="flex items-center gap-2 cursor-pointer hover:text-blue-600">
             <span>វិស័យឯកជន</span>
           </div>
           <div className="flex items-center gap-2 cursor-pointer hover:text-blue-600">
             <span>ការលើកសរសើរ</span>
           </div>
           <div className="flex items-center gap-2 cursor-pointer hover:text-blue-600">
             <span>ការដាក់ពិន័យ</span>
           </div>
           <div className="flex items-center gap-2 cursor-pointer hover:text-blue-600">
             <span>ព័ត៌មានសាច់ញាតិ</span>
           </div>
           <div className="flex items-center gap-2 cursor-pointer hover:text-blue-600">
             <span>កម្រិតវប្បធម៌</span>
           </div>
           <div className="flex items-center gap-2 cursor-pointer hover:text-blue-600">
             <span>ឯកសារពាក់ព័ន្ធ</span>
           </div>
        </div>
        
        <div className="mt-6 bg-white border rounded p-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
           <div>
             <label className="text-gray-500 block">អត្តលេខមន្ត្រីរាជការ</label>
             <div className="bg-gray-100 p-2 rounded mt-1 border">{user.id}</div>
           </div>
           <div>
             <label className="text-gray-500 block">ថ្ងៃខែឆ្នាំចូលបម្រើការងារ</label>
             <div className="bg-gray-100 p-2 rounded mt-1 border">{user.startDate ? formatDateToKhmer(user.startDate) : 'N/A'}</div>
           </div>
           <div>
             <label className="text-gray-500 block">កាលបរិច្ឆេទតាំងស៊ប់</label>
             <div className="bg-gray-100 p-2 rounded mt-1 border">{user.startDate ? formatDateToKhmer(user.startDate) : 'N/A'}</div>
           </div>
           <div>
             <label className="text-gray-500 block">កំណត់សំគាល់ផ្សេងៗ</label>
             <div className="bg-gray-100 p-2 rounded mt-1 border">N</div>
           </div>
        </div>

        <div className="flex justify-end mt-4">
           <button className="px-4 py-2 border border-blue-600 text-blue-600 rounded hover:bg-blue-50">
             កែប្រែការបម្រើការងារទាំងអស់
           </button>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
