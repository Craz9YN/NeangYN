import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Plus, Edit, Trash2, Save, X, Shield, ShieldCheck, Upload, PenTool } from 'lucide-react';

interface UserManagementProps {
  users: User[];
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (userId: string) => void;
}

const UserManagement: React.FC<UserManagementProps> = ({ users, onAddUser, onUpdateUser, onDeleteUser }) => {
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<User>>({});
  const [showModal, setShowModal] = useState(false);
  const [isCreateMode, setIsCreateMode] = useState(false);

  const handleEdit = (user: User) => {
    setFormData(user);
    setIsCreateMode(false);
    setShowModal(true);
  };

  const handleAddClick = () => {
    setFormData({});
    setIsCreateMode(true);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCreateMode) {
      const newUser = {
        ...formData,
        id: Math.random().toString().substr(2, 9),
        password: '123', // Default
        role: formData.role || UserRole.STAFF,
        gender: formData.gender || 'M',
        profileUrl: formData.profileUrl || `https://ui-avatars.com/api/?name=${formData.username || 'User'}`
      } as User;
      onAddUser(newUser);
    } else {
       if (formData.id) {
         onUpdateUser(formData as User);
       }
    }
    setShowModal(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setFormData({ ...formData, profileUrl: url });
    }
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setFormData({ ...formData, signatureUrl: url });
    }
  };

  const handleRoleToggle = (user: User) => {
    const newRole = user.role === UserRole.ADMIN ? UserRole.STAFF : UserRole.ADMIN;
    if (window.confirm(`តើអ្នកចង់ប្តូរសិទ្ធិ ${user.name} ទៅជា ${newRole === UserRole.ADMIN ? 'អ្នកអនុញ្ញាតច្បាប់ (Approver)' : 'បុគ្គលិកធម្មតា'} ដែរឬទេ?`)) {
        onUpdateUser({ ...user, role: newRole });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold font-header text-blue-900">គ្រប់គ្រងអ្នកប្រើប្រាស់ (System Admin)</h2>
        <button 
          onClick={handleAddClick}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          <Plus size={18} /> បន្ថែមបុគ្គលិក
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">ឈ្មោះ (KH/EN)</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Username</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">តួនាទី</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">សិទ្ធិអនុញ្ញាត</th>
              <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase">សកម្មភាព</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map(user => (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                   <div className="flex items-center gap-3">
                      <img src={user.profileUrl} alt="" className="w-8 h-8 rounded-full object-cover bg-gray-200" />
                      <div>
                        <div className="font-bold text-gray-900">{user.name}</div>
                      </div>
                   </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                   {user.username}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                    <div className="flex flex-col">
                        <span>{user.position}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] w-fit font-bold mt-1 ${
                            user.role === UserRole.DIRECTOR ? 'bg-purple-100 text-purple-800' :
                            user.role === UserRole.ADMIN ? 'bg-green-100 text-green-800' :
                            user.role === UserRole.SYSTEM_ADMIN ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                        }`}>
                            {user.role}
                        </span>
                    </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                    {user.role !== UserRole.SYSTEM_ADMIN && user.role !== UserRole.DIRECTOR && (
                         <button 
                            onClick={() => handleRoleToggle(user)}
                            className={`flex items-center gap-1 text-xs px-2 py-1 rounded border ${
                                user.role === UserRole.ADMIN 
                                ? 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100' 
                                : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'
                            }`}
                            title={user.role === UserRole.ADMIN ? "ដកសិទ្ធិអនុញ្ញាត" : "ផ្តល់សិទ្ធិអនុញ្ញាត"}
                         >
                            {user.role === UserRole.ADMIN ? <ShieldCheck size={14}/> : <Shield size={14}/>}
                            {user.role === UserRole.ADMIN ? 'Approver' : 'Assign'}
                         </button>
                    )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right font-medium">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleEdit(user)} className="text-blue-600 hover:text-blue-900"><Edit size={18}/></button>
                    <button onClick={() => onDeleteUser(user.id)} className="text-red-600 hover:text-red-900"><Trash2 size={18}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit/Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
             <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h3 className="text-lg font-bold">{isCreateMode ? 'បញ្ចូលបុគ្គលិកថ្មី' : 'កែប្រែព័ត៌មានបុគ្គលិក'}</h3>
                <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700"><X size={20}/></button>
             </div>
             
             <form onSubmit={handleSave} className="space-y-4">
               {/* Photo Upload */}
               <div className="flex justify-center gap-6 mb-4">
                 <div className="flex flex-col items-center gap-2">
                    <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden border">
                        {formData.profileUrl ? (
                            <img src={formData.profileUrl} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">No Photo</div>
                        )}
                    </div>
                    <label className="cursor-pointer px-3 py-1 bg-gray-100 border rounded text-xs hover:bg-gray-200 flex items-center gap-1">
                        <Upload size={14}/> Upload Photo
                        <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                    </label>
                 </div>

                 {/* Signature Upload */}
                 <div className="flex flex-col items-center gap-2">
                    <div className="w-32 h-24 bg-gray-50 border border-dashed flex items-center justify-center overflow-hidden">
                        {formData.signatureUrl ? (
                            <img src={formData.signatureUrl} alt="Sig Preview" className="w-full h-full object-contain" />
                        ) : (
                            <div className="text-xs text-gray-400 text-center p-2">មិនទាន់មានហត្ថលេខា</div>
                        )}
                    </div>
                    <label className="cursor-pointer px-3 py-1 bg-gray-100 border rounded text-xs hover:bg-gray-200 flex items-center gap-1">
                        <PenTool size={14}/> Upload Signature
                        <input type="file" accept="image/*" className="hidden" onChange={handleSignatureUpload} />
                    </label>
                 </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">ឈ្មោះខ្មែរ</label>
                    <input required className="w-full border p-2 rounded" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">ឈ្មោះឡាតាំង (Username)</label>
                    <input required className="w-full border p-2 rounded" value={formData.username || ''} onChange={e => setFormData({...formData, username: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">តួនាទី (Position)</label>
                    <input required className="w-full border p-2 rounded" value={formData.position || ''} onChange={e => setFormData({...formData, position: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">ដេប៉ាតឺម៉ង់/ការិយាល័យ</label>
                    <input required className="w-full border p-2 rounded" value={formData.department || ''} onChange={e => setFormData({...formData, department: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">System Role</label>
                    <select className="w-full border p-2 rounded" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as UserRole})}>
                        <option value={UserRole.STAFF}>បុគ្គលិក</option>
                        <option value={UserRole.ADMIN}>ប្រធានការិយាល័យ (Approver)</option>
                        <option value={UserRole.DIRECTOR}>នាយក</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">លេខទូរស័ព្ទ</label>
                    <input className="w-full border p-2 rounded" value={formData.phoneNumber || ''} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">ថ្ងៃខែឆ្នាំកំណើត</label>
                    <input type="date" className="w-full border p-2 rounded" value={formData.dob ? formData.dob.split('T')[0] : ''} onChange={e => setFormData({...formData, dob: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">ថ្ងៃចូលបម្រើការងារ</label>
                    <input type="date" className="w-full border p-2 rounded" value={formData.startDate ? formData.startDate.split('T')[0] : ''} onChange={e => setFormData({...formData, startDate: e.target.value})} />
                  </div>
               </div>
               
               <div className="flex gap-4 mt-2">
                 <label className="flex items-center gap-2"><input type="radio" name="g" value="M" checked={formData.gender !== 'F'} onChange={() => setFormData({...formData, gender: 'M'})} /> ប្រុស</label>
                 <label className="flex items-center gap-2"><input type="radio" name="g" value="F" checked={formData.gender === 'F'} onChange={() => setFormData({...formData, gender: 'F'})} /> ស្រី</label>
               </div>

               <div className="flex justify-end gap-2 mt-6 pt-4 border-t">
                 <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded hover:bg-gray-50">បោះបង់</button>
                 <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">រក្សាទុក</button>
               </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;