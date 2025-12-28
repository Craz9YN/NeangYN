import React, { useState } from 'react';
import { Mission, User, UserRole } from '../types';
import { Plus, Trash2, Calendar, MapPin, Users, Upload, Sparkles, FileText, Eye, Clock } from 'lucide-react';
import { getShortName } from '../constants';
import { analyzeMissionDocument } from '../services/geminiService';

interface MissionManagementProps {
  missions: Mission[];
  users: User[];
  onAddMission: (mission: Mission) => void;
  onDeleteMission: (id: string) => void;
}

const MissionManagement: React.FC<MissionManagementProps> = ({ missions, users, onAddMission, onDeleteMission }) => {
  const [newMission, setNewMission] = useState<Partial<Mission> & { fileUrl?: string }>({ participants: [] });
  const [showForm, setShowForm] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMission.title && newMission.startDate && newMission.endDate && newMission.participants?.length) {
      onAddMission({
        ...newMission,
        id: Math.random().toString(36).substr(2, 9),
      } as Mission);
      setNewMission({ participants: [] });
      setShowForm(false);
    } else {
      alert("សូមបំពេញព័ត៌មានឱ្យបានគ្រប់គ្រាន់!");
    }
  };

  const toggleParticipant = (userId: string) => {
    const current = newMission.participants || [];
    if (current.includes(userId)) {
      setNewMission({ ...newMission, participants: current.filter(id => id !== userId) });
    } else {
      setNewMission({ ...newMission, participants: [...current, userId] });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        // Keep the file URL for display
        setNewMission(prev => ({ ...prev, fileUrl: base64String }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeAI = async () => {
    if (!newMission.fileUrl) {
      alert("សូម Upload លិខិតឧទ្ទេសនាមជាមុនសិន!");
      return;
    }

    setIsAnalyzing(true);
    // Remove data:image/...;base64, prefix for the API
    const base64Data = newMission.fileUrl.split(',')[1];
    
    const result = await analyzeMissionDocument(base64Data);
    
    if (result) {
      // Auto-fill fields
      const foundParticipantIds: string[] = [];
      
      // Try to match extracted names to User IDs (Fuzzy Match)
      if (result.participants && Array.isArray(result.participants)) {
        result.participants.forEach((name: string) => {
           const matchedUser = users.find(u => u.name.includes(name) || name.includes(u.name));
           if (matchedUser && matchedUser.role !== UserRole.SYSTEM_ADMIN) {
             foundParticipantIds.push(matchedUser.id);
           }
        });
      }

      setNewMission(prev => ({
        ...prev,
        title: result.title || prev.title,
        location: result.location || prev.location,
        startDate: result.startDate || prev.startDate,
        endDate: result.endDate || prev.endDate,
        participants: [...(prev.participants || []), ...foundParticipantIds]
      }));
    } else {
      alert("AI មិនអាចវិភាគឯកសារនេះបានទេ។ សូមសាកល្បងរូបភាពច្បាស់ជាងនេះ។");
    }
    setIsAnalyzing(false);
  };

  // Helper to calculate duration
  const calculateDuration = (start?: string, end?: string) => {
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Inclusive of start day
    return diffDays > 0 ? diffDays : 0;
  };

  const duration = calculateDuration(newMission.startDate, newMission.endDate);

  // Filter out SYSTEM_ADMIN from selection list
  const eligibleUsers = users.filter(u => u.role !== UserRole.SYSTEM_ADMIN);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold font-header text-blue-900">គ្រប់គ្រងបេសកកម្ម (Mission Management)</h2>
        <button 
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          <Plus size={18} /> បន្ថែមបេសកកម្ម
        </button>
      </div>

      {showForm && (
        <div className="mb-8 p-4 bg-gray-50 border rounded-lg">
          <h3 className="font-bold mb-4">បញ្ចូលបេសកកម្មថ្មី</h3>
          
          {/* File Upload & AI Section */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
             <label className="block font-bold text-sm mb-2 text-blue-900">ឯកសារយោង / លិខិតឧទ្ទេសនាម (Mission Order)</label>
             <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileUpload} 
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-white file:text-blue-700 hover:file:bg-blue-100"
                />
                
                <button 
                  type="button"
                  onClick={handleAnalyzeAI}
                  disabled={isAnalyzing || !newMission.fileUrl}
                  className={`flex items-center gap-2 px-4 py-2 rounded text-white font-medium transition ${
                    isAnalyzing || !newMission.fileUrl ? 'bg-gray-400 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700'
                  }`}
                >
                  <Sparkles size={18} /> {isAnalyzing ? 'កំពុងវិភាគ...' : 'វិភាគដោយ AI'}
                </button>
             </div>
             {newMission.fileUrl && (
               <div className="mt-2 h-32 w-32 bg-gray-200 rounded overflow-hidden border">
                 <img src={newMission.fileUrl} alt="Preview" className="w-full h-full object-cover"/>
               </div>
             )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm mb-1">កម្មវត្ថុ/ចំណងជើង</label>
                <input required className="w-full border p-2 rounded" value={newMission.title || ''} onChange={e => setNewMission({...newMission, title: e.target.value})} placeholder="AI នឹងបំពេញប្រអប់នេះ..." />
              </div>
              <div>
                <label className="block text-sm mb-1">ទីតាំង</label>
                <input required className="w-full border p-2 rounded" value={newMission.location || ''} onChange={e => setNewMission({...newMission, location: e.target.value})} placeholder="ខេត្ត..." />
              </div>
              <div>
                <label className="block text-sm mb-1">ចាប់ពីថ្ងៃ (ថ្ងៃចេញដំណើរ)</label>
                <input type="date" required className="w-full border p-2 rounded" value={newMission.startDate || ''} onChange={e => setNewMission({...newMission, startDate: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm mb-1">ដល់ថ្ងៃ (ថ្ងៃត្រឡប់មកវិញ)</label>
                <input type="date" required className="w-full border p-2 rounded" value={newMission.endDate || ''} onChange={e => setNewMission({...newMission, endDate: e.target.value})} />
              </div>
              
              {/* Duration Display */}
              {duration > 0 && (
                 <div className="col-span-2 bg-yellow-50 p-2 rounded border border-yellow-200 text-yellow-800 text-sm flex items-center gap-2">
                    <Clock size={16} />
                    <span>សរុបរយៈពេល: <strong>{duration} ថ្ងៃ</strong></span>
                 </div>
              )}
            </div>
            
            <div>
              <label className="block text-sm mb-2">អ្នកចូលរួម ({newMission.participants?.length}) <span className="text-gray-500 font-normal">- AI នឹងព្យាយាមជ្រើសរើសដោយស្វ័យប្រវត្តិ</span></label>
              <div className="max-h-60 overflow-y-auto border p-2 rounded bg-white grid grid-cols-2 md:grid-cols-3 gap-2">
                {eligibleUsers.map(u => (
                  <label key={u.id} className={`flex items-center gap-2 text-sm cursor-pointer p-2 rounded border ${newMission.participants?.includes(u.id) ? 'bg-blue-50 border-blue-300' : 'hover:bg-gray-50 border-transparent'}`}>
                    <input 
                      type="checkbox" 
                      checked={newMission.participants?.includes(u.id)} 
                      onChange={() => toggleParticipant(u.id)}
                    />
                    <span className="truncate font-medium">{u.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border rounded">បោះបង់</button>
              <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">រក្សាទុក</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {missions.length === 0 ? <p className="text-gray-500 text-center">មិនទាន់មានបេសកកម្ម</p> : missions.map(mission => {
           const d = calculateDuration(mission.startDate, mission.endDate);
           return (
            <div key={mission.id} className="border p-4 rounded-lg flex justify-between items-start hover:bg-gray-50">
              <div>
                 <h3 className="font-bold text-blue-900 flex items-center gap-2">
                   {mission.title}
                   <span className="text-xs font-normal text-gray-500 bg-gray-200 px-2 py-0.5 rounded flex items-center gap-1">
                     <MapPin size={10}/> {mission.location}
                   </span>
                 </h3>
                 <div className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                    <Calendar size={14} />
                    {mission.startDate} - {mission.endDate}
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-1 rounded ml-1 font-bold">({d} ថ្ងៃ)</span>
                 </div>
                 <div className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                    <Users size={14} />
                    អ្នកចូលរួម: {mission.participants.length} នាក់
                    <span className="text-xs text-gray-400">
                      ({mission.participants.map(pid => getShortName(users.find(u => u.id === pid)?.name || '')).join(', ')})
                    </span>
                 </div>
                 {/* Show file indicator if implicit file exists (mock logic as we don't persist files in mock) */}
                 <div className="mt-2 text-xs text-blue-500 flex items-center gap-1 cursor-pointer hover:underline">
                    <FileText size={12} /> មើលលិខិតឧទ្ទេសនាម
                 </div>
              </div>
              <button onClick={() => onDeleteMission(mission.id)} className="text-red-500 hover:text-red-700 p-2">
                 <Trash2 size={18} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MissionManagement;