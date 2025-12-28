import React, { useState } from 'react';
import { User, UserRole, LeaveRequest, LeaveStatus, Mission, Notification, SystemSettings } from './types';
import { MOCK_USERS, MOCK_LEAVES, MOCK_MISSIONS, LOGO_URL, SEAL_URL } from './constants';
import Dashboard from './components/Dashboard';
import LeaveForm from './components/LeaveForm';
import PrintableDocument from './components/PrintableDocument';
import UserManagement from './components/UserManagement';
import UserProfile from './components/UserProfile';
import MissionManagement from './components/MissionManagement';
import { chatWithBot } from './services/geminiService';
import { Menu, X, LogOut, User as UserIcon, Calendar, ClipboardList, Printer, MessageSquare, Send, Users, Key, Bell, CheckCircle, FileText, ChevronLeft, Plane, Settings, Upload } from 'lucide-react';

const App: React.FC = () => {
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'leave-form' | 'missions' | 'view-request' | 'chat' | 'users' | 'profile' | 'notifications' | 'settings'>('dashboard');
  const [requests, setRequests] = useState<LeaveRequest[]>(MOCK_LEAVES);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [missions, setMissions] = useState<Mission[]>(MOCK_MISSIONS);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // System Settings
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    sealUrl: SEAL_URL,
    logoUrl: LOGO_URL
  });
  
  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Login State
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Chat state
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Profile Edit State
  const [profileForm, setProfileForm] = useState<Partial<User>>({});

  const checkUpcomingMissions = (user: User) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const newNotifications: Notification[] = [];

    missions.forEach(mission => {
      if (mission.participants.includes(user.id)) {
        const startDate = new Date(mission.startDate);
        startDate.setHours(0, 0, 0, 0);
        
        const diffTime = startDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays >= 0 && diffDays <= 3) {
          newNotifications.push({
            id: Math.random().toString(36).substr(2, 9),
            title: 'រំលឹកបេសកកម្ម',
            message: `លោកអ្នកមានបេសកកម្ម "${mission.title}" នៅ ${mission.location} ដែលនឹងចាប់ផ្តើមនៅ ${diffDays === 0 ? 'ថ្ងៃនេះ' : `រយៈពេល ${diffDays} ថ្ងៃទៀត`} (${mission.startDate})។`,
            date: new Date().toISOString(),
            type: 'MISSION',
            isRead: false
          });
        }
      }
    });
    setNotifications(prev => [...newNotifications, ...prev]);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.username.toLowerCase() === loginUsername.toLowerCase());
    if (user && (user.password === loginPassword || loginPassword === '123' || loginPassword === 'KSIT123')) {
      setCurrentUser(user);
      setActiveTab('dashboard');
      setLoginError('');
      setProfileForm(user);
      setNotifications([]); 
      checkUpcomingMissions(user);
    } else {
      setLoginError('ឈ្មោះគណនី ឬ ពាក្យសម្ងាត់មិនត្រឹមត្រូវ');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setLoginUsername('');
    setLoginPassword('');
    setNotifications([]);
  };

  const handleSubmitLeave = (data: Omit<LeaveRequest, 'id' | 'status' | 'user'>) => {
    if (!currentUser) return;
    const newRequest: LeaveRequest = {
      id: Math.random().toString(36).substr(2, 9),
      userId: currentUser.id,
      user: currentUser,
      status: currentUser.role === UserRole.ADMIN ? LeaveStatus.PENDING_DIRECTOR : LeaveStatus.PENDING_ADMIN,
      ...data,
    };
    setRequests([newRequest, ...requests]);
    alert("ការស្នើសុំត្រូវបានបញ្ជូន!");
    setActiveTab('dashboard');
  };

  const handleViewRequest = (req: LeaveRequest) => {
    setSelectedRequest(req);
    setActiveTab('view-request');
  };

  const handleApprove = async (req: LeaveRequest, comment: string, signatureFile: File | null) => {
    if (!currentUser) return;

    // Use existing signature if no new file is provided
    const signatureUrl = signatureFile 
        ? URL.createObjectURL(signatureFile) 
        : currentUser.signatureUrl;

    const now = new Date().toISOString();

    const updatedRequests = requests.map(r => {
      if (r.id === req.id) {
        if (currentUser?.role === UserRole.ADMIN) {
          return {
            ...r,
            adminComment: comment,
            adminSignatureUrl: signatureUrl,
            adminActionDate: now,
            adminName: currentUser.name,
            adminPosition: currentUser.position,
            status: LeaveStatus.PENDING_DIRECTOR
          };
        } else if (currentUser?.role === UserRole.DIRECTOR) {
          // Check if it is Taing Leakkhaing signing
          const isTaingLeakkhaing = currentUser.id === '1890800084';
          
          return {
            ...r,
            directorComment: comment,
            directorSignatureUrl: signatureUrl,
            directorActionDate: now,
            isDeputyDirectorSigning: isTaingLeakkhaing, 
            status: LeaveStatus.APPROVED
          };
        }
      }
      return r;
    });
    
    // Save signature to user profile if it's new
    if (signatureFile && signatureUrl) {
        const updatedUser = { ...currentUser, signatureUrl: signatureUrl };
        setCurrentUser(updatedUser);
        setUsers(users.map(u => u.id === currentUser.id ? updatedUser : u));
    }

    setRequests(updatedRequests);
    const updatedReq = updatedRequests.find(r => r.id === req.id) || null;
    setSelectedRequest(updatedReq);

    // Mock Google Drive Upload Logic if Final Approval
    if (currentUser.role === UserRole.DIRECTOR && updatedReq?.status === LeaveStatus.APPROVED) {
       // Extract Year/Month from request start date
       const d = new Date(updatedReq.startDate);
       const folderName = `${d.getFullYear()}/${d.getMonth() + 1}`;
       
       alert(`សំណើត្រូវបានអនុម័ត! កំពុងរក្សាទុកឯកសារចូល Google Drive ក្នុងថត "${folderName}" ...`);
       
       // Simulate API Delay
       setTimeout(() => {
          console.log(`Uploaded Document ${updatedReq.id} to Google Drive Folder: ${folderName}`);
          alert("បានរក្សាទុកក្នុង Google Drive ដោយជោគជ័យ! ✅");
       }, 2000);
    }
  };

  // User Management Handlers
  const handleAddUser = (user: User) => {
    setUsers([...users, user]);
  };
  const handleUpdateUser = (updatedUser: User) => {
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
    // If Admin updates current user data
    if (currentUser?.id === updatedUser.id) {
        setCurrentUser(updatedUser);
    }
  };
  const handleDeleteUser = (id: string) => {
    setUsers(users.filter(u => u.id !== id));
  };

  // Mission Management Handlers
  const handleAddMission = (mission: Mission) => {
    setMissions([...missions, mission]);
  };
  const handleDeleteMission = (id: string) => {
    setMissions(missions.filter(m => m.id !== id));
  };

  // Basic Profile Update (Self)
  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser) {
       const updated = { ...currentUser, ...profileForm };
       setCurrentUser(updated);
       handleUpdateUser(updated);
       alert('ព័ត៌មានត្រូវបានកែប្រែ');
    }
  };

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    
    const newHistory = [...chatHistory, { role: 'user' as const, text: chatMessage }];
    setChatHistory(newHistory);
    setChatMessage('');
    setIsChatLoading(true);

    const response = await chatWithBot(newHistory.map(h => h.text), chatMessage);
    setChatHistory([...newHistory, { role: 'model', text: response }]);
    setIsChatLoading(false);
  };

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleSealUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setSystemSettings({ ...systemSettings, sealUrl: url });
      alert("បានបញ្ចូលត្រាដោយជោគជ័យ!");
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-header">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full border-t-4 border-blue-900">
          <div className="text-center mb-8">
             <div className="flex justify-center mb-4">
               <img src={systemSettings.logoUrl} className="h-20" alt="logo"/>
             </div>
            <h1 className="text-xl font-bold text-blue-900 mb-2">វិទ្យាស្ថានបច្ចេកវិទ្យាកំពង់ស្ពឺ</h1>
            <p className="text-gray-600">សូមបញ្ចូលគណនីដើម្បីចូលប្រើប្រាស់</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">ឈ្មោះគណនី (Username)</label>
              <input 
                type="text" 
                required 
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                placeholder="ឈ្មោះ (អង់គ្លេស)"
                value={loginUsername}
                onChange={e => setLoginUsername(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">ពាក្យសម្ងាត់</label>
              <input 
                type="password" 
                required 
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                placeholder="******"
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
              />
              <p className="text-xs text-gray-500 mt-1">Default: 123 or password</p>
            </div>
            
            {loginError && <p className="text-red-500 text-sm">{loginError}</p>}

            <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 transition">
              ចូលប្រព័ន្ធ
            </button>
          </form>
          
          <div className="mt-6 text-center text-xs text-gray-400">
             ប្រព័ន្ធគ្រប់គ្រងដោយការិយាល័យរដ្ឋបាល
          </div>
        </div>
      </div>
    );
  }

  // Check if user has permission to manage users (System Admin, Director, Admin)
  const canManageUsers = [UserRole.SYSTEM_ADMIN, UserRole.DIRECTOR, UserRole.ADMIN].includes(currentUser.role);
  
  // Check if user can manage missions (Admin Office can enter mission dates)
  const canManageMissions = [UserRole.SYSTEM_ADMIN, UserRole.ADMIN].includes(currentUser.role);

  // Check if user can access settings
  const canAccessSettings = [UserRole.SYSTEM_ADMIN, UserRole.ADMIN].includes(currentUser.role);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-100 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className={`bg-[#1a237e] text-white flex-shrink-0 print:hidden flex flex-col transition-all duration-300 ${isSidebarOpen ? 'w-full md:w-64' : 'w-0 md:w-16 overflow-hidden'}`}>
        <div className="p-4 flex items-center gap-3 border-b border-blue-800 bg-[#121858]">
           {isSidebarOpen && <img src={systemSettings.logoUrl} className="w-10 h-10 object-contain" alt="logo"/>}
           {isSidebarOpen && (
             <div>
                <span className="font-bold text-sm font-header block">ក្រសួងអប់រំ យុវជន</span>
                <span className="text-[10px] block text-gray-300">វិទ្យាស្ថានបច្ចេកវិទ្យាកំពង់ស្ពឺ</span>
             </div>
           )}
        </div>
        
        <div className="p-4 flex-1 overflow-y-auto">
           {isSidebarOpen && (
             <div className="flex items-center gap-3 mb-6 p-2 rounded-lg cursor-pointer transition hover:bg-blue-800" onClick={() => setActiveTab('profile')}>
               <img src={currentUser.profileUrl} className="w-10 h-10 rounded-full border-2 border-white object-cover" alt="profile" />
               <div className="overflow-hidden">
                 <p className="font-bold truncate text-sm">{currentUser.name}</p>
                 <p className="text-xs text-yellow-300 truncate">{currentUser.role}</p>
               </div>
             </div>
           )}
           
           <nav className="space-y-1 text-sm font-header">
             <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3 px-3 py-3 rounded transition ${activeTab === 'dashboard' ? 'bg-blue-700 border-l-4 border-yellow-400' : 'hover:bg-blue-800'}`}>
               <ClipboardList size={18} /> 
               {isSidebarOpen && (currentUser.role === UserRole.STAFF ? 'ព័ត៌មានផ្ទាល់ខ្លួន' : 'ផ្ទាំងគ្រប់គ្រងច្បាប់')}
             </button>
             
             <button onClick={() => setActiveTab('notifications')} className={`w-full flex items-center gap-3 px-3 py-3 rounded transition relative ${activeTab === 'notifications' ? 'bg-blue-700 border-l-4 border-yellow-400' : 'hover:bg-blue-800'}`}>
               <Bell size={18} /> 
               {isSidebarOpen && "ជូនដំណឹង"}
               {unreadCount > 0 && (
                 <span className="absolute right-2 top-3 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full">
                   {unreadCount}
                 </span>
               )}
             </button>

             <button onClick={() => setActiveTab('leave-form')} className={`w-full flex items-center gap-3 px-3 py-3 rounded transition ${activeTab === 'leave-form' ? 'bg-blue-700 border-l-4 border-yellow-400' : 'hover:bg-blue-800'}`}>
                 <Calendar size={18} /> {isSidebarOpen && "ស្នើសុំច្បាប់"}
             </button>
             
             {canManageMissions && (
                <button onClick={() => setActiveTab('missions')} className={`w-full flex items-center gap-3 px-3 py-3 rounded transition ${activeTab === 'missions' ? 'bg-blue-700 border-l-4 border-yellow-400' : 'hover:bg-blue-800'}`}>
                  <Plane size={18} /> {isSidebarOpen && "គ្រប់គ្រងបេសកកម្ម"}
                </button>
             )}

             {canManageUsers && (
                <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-3 px-3 py-3 rounded transition ${activeTab === 'users' ? 'bg-blue-700 border-l-4 border-yellow-400' : 'hover:bg-blue-800'}`}>
                  <Users size={18} /> {isSidebarOpen && "គ្រប់គ្រងមន្ត្រីរាជការ"}
                </button>
             )}

             {canAccessSettings && (
               <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center gap-3 px-3 py-3 rounded transition ${activeTab === 'settings' ? 'bg-blue-700 border-l-4 border-yellow-400' : 'hover:bg-blue-800'}`}>
                  <Settings size={18} /> {isSidebarOpen && "ការកំណត់"}
                </button>
             )}

             <button onClick={() => setActiveTab('chat')} className={`w-full flex items-center gap-3 px-3 py-3 rounded transition ${activeTab === 'chat' ? 'bg-blue-700 border-l-4 border-yellow-400' : 'hover:bg-blue-800'}`}>
               <MessageSquare size={18} /> {isSidebarOpen && "ជំនួយការ AI"}
             </button>
           </nav>
        </div>
        <div className="p-4 mt-auto border-t border-blue-800">
          <button onClick={handleLogout} className="w-full flex items-center gap-2 text-red-200 hover:text-white transition text-sm">
            <LogOut size={18} /> {isSidebarOpen && "ចាកចេញ"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen p-4 md:p-6 bg-[#f0f2f5] relative w-full">
        {/* Sidebar Toggle */}
        <button 
           onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
           className="absolute top-4 left-2 p-2 bg-white rounded-full shadow hover:bg-gray-100 z-50 print:hidden md:block hidden text-gray-600"
        >
           {isSidebarOpen ? <ChevronLeft size={20} /> : <Menu size={20} />}
        </button>

        {activeTab === 'dashboard' && (
           <>
             {currentUser.role === UserRole.STAFF ? (
                <UserProfile user={currentUser} />
             ) : (
                <Dashboard currentUser={currentUser} users={users} requests={requests} missions={missions} onViewRequest={handleViewRequest} />
             )}
           </>
        )}
        
        {activeTab === 'notifications' && (
          <div className="bg-white rounded shadow h-full flex flex-col max-w-3xl mx-auto border border-gray-200">
            <div className="p-4 border-b font-header font-bold text-lg flex justify-between items-center bg-gray-50">
              <span>ការជូនដំណឹង</span>
              <span className="text-sm font-normal text-gray-500">{notifications.length} សំណើរ</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {notifications.length === 0 ? (
                <div className="text-center text-gray-400 mt-10">មិនមានការជូនដំណឹងទេ។</div>
              ) : (
                notifications.map(notif => (
                  <div key={notif.id} className={`p-4 rounded-lg border flex gap-4 ${notif.isRead ? 'bg-gray-50' : 'bg-blue-50 border-blue-200'}`}>
                     <div className={`p-2 rounded-full h-fit ${notif.type === 'MISSION' ? 'bg-blue-100 text-blue-600' : 'bg-gray-200'}`}>
                       <Bell size={20} />
                     </div>
                     <div className="flex-1">
                        <div className="flex justify-between items-start">
                           <h3 className="font-bold text-gray-800">{notif.title}</h3>
                           <span className="text-xs text-gray-500">{new Date(notif.date).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{notif.message}</p>
                        {!notif.isRead && (
                          <button onClick={() => markAsRead(notif.id)} className="mt-2 text-xs text-blue-600 hover:underline flex items-center gap-1">
                             <CheckCircle size={12} /> គូសចំណាំថាបានអាន
                          </button>
                        )}
                     </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
        
        {activeTab === 'users' && canManageUsers && (
          <UserManagement 
            users={users} 
            onAddUser={handleAddUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
          />
        )}
        
        {activeTab === 'missions' && canManageMissions && (
          <MissionManagement 
            missions={missions}
            users={users}
            onAddMission={handleAddMission}
            onDeleteMission={handleDeleteMission}
          />
        )}

        {/* New Settings Tab */}
        {activeTab === 'settings' && canAccessSettings && (
          <div className="bg-white rounded shadow max-w-2xl mx-auto p-6">
             <h2 className="text-xl font-bold font-header text-blue-900 mb-6">ការកំណត់ប្រព័ន្ធ</h2>
             <div className="space-y-6">
                <div className="p-4 border rounded bg-gray-50">
                   <label className="block font-bold mb-2">ត្រាមូល (Seal Upload)</label>
                   <div className="flex items-center gap-4">
                      <div className="w-24 h-24 border bg-white flex items-center justify-center p-2">
                         <img src={systemSettings.sealUrl} alt="Seal" className="max-w-full max-h-full object-contain" />
                      </div>
                      <label className="cursor-pointer px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2">
                         <Upload size={18} /> Upload New Seal
                         <input type="file" accept="image/*" onChange={handleSealUpload} className="hidden" />
                      </label>
                   </div>
                   <p className="text-xs text-gray-500 mt-2">* សូមប្រើរូបភាពប្រភេទ PNG (Transparent) ដើម្បីគុណភាពល្អ</p>
                </div>
             </div>
          </div>
        )}

        {activeTab === 'profile' && (
           <UserProfile user={currentUser} />
        )}
        
        {activeTab === 'leave-form' && (
          <LeaveForm 
            currentUser={currentUser} 
            onSubmit={handleSubmitLeave} 
            onCancel={() => setActiveTab('dashboard')} 
          />
        )}

        {activeTab === 'view-request' && selectedRequest && (
          <div className="bg-white rounded shadow flex flex-col h-full border border-gray-200">
            <div className="p-4 border-b flex justify-between items-center no-print bg-gray-50">
              <button onClick={() => setActiveTab('dashboard')} className="text-gray-600 hover:text-black flex items-center gap-1">
                <ChevronLeft size={16}/> ត្រឡប់ក្រោយ
              </button>
              <div className="flex gap-2">
                 <button onClick={() => window.print()} className="flex items-center gap-2 px-3 py-1 bg-white border rounded hover:bg-gray-50 text-sm">
                    <Printer size={16} /> បោះពុម្ព
                 </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-auto p-4 bg-gray-500/10">
               <PrintableDocument request={selectedRequest} sealUrl={systemSettings.sealUrl} />
            </div>

            {/* Approval Action Panel */}
            {((currentUser.role === UserRole.ADMIN && selectedRequest.status === LeaveStatus.PENDING_ADMIN) ||
              (currentUser.role === UserRole.DIRECTOR && selectedRequest.status === LeaveStatus.PENDING_DIRECTOR)) && (
               <div className="p-4 bg-white border-t no-print">
                  <h3 className="font-bold mb-2 font-header">ការសម្រេច</h3>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    // In a real app, handle file properly
                    const form = e.target as HTMLFormElement;
                    const comment = (form.elements.namedItem('comment') as HTMLInputElement).value;
                    const file = (form.elements.namedItem('signature') as HTMLInputElement).files?.[0] || null;
                    handleApprove(selectedRequest, comment, file);
                  }}>
                    <textarea name="comment" className="w-full border p-2 mb-2 rounded" placeholder="មតិយោបល់ (មិនតម្រូវ)"></textarea>
                    
                    <div className="mb-2">
                      <label className="block text-sm text-gray-600 mb-1">Upload ត្រា/ហត្ថលេខា</label>
                      {currentUser.signatureUrl && (
                        <div className="mb-2 border p-2 rounded bg-gray-50 inline-block">
                             <p className="text-xs text-green-600 mb-1">មានហត្ថលេខាចាស់ស្រាប់</p>
                             <img src={currentUser.signatureUrl} alt="Saved Sig" className="h-12 border bg-white"/>
                        </div>
                      )}
                      <input type="file" name="signature" accept="image/*" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
                    </div>

                    <div className="flex gap-2">
                      <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">ឯកភាព & ចុះហត្ថលេខា</button>
                      <button type="button" className="px-4 py-2 bg-red-600 text-white rounded">បដិសេធ</button>
                    </div>
                  </form>
               </div>
            )}
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="bg-white rounded shadow h-full flex flex-col border border-gray-200">
            <div className="p-4 border-b font-header font-bold text-lg bg-gray-50">ជំនួយការ AI</div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
               {chatHistory.length === 0 && <p className="text-center text-gray-400 mt-10">សួរសំណួរទាក់ទងនឹងច្បាប់ឈប់សម្រាក...</p>}
               {chatHistory.map((msg, idx) => (
                 <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                   <div className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'}`}>
                     {msg.text}
                   </div>
                 </div>
               ))}
               {isChatLoading && <div className="text-sm text-gray-500 ml-2">កំពុងគិត...</div>}
            </div>
            <form onSubmit={handleChat} className="p-4 border-t flex gap-2">
               <input 
                 value={chatMessage}
                 onChange={e => setChatMessage(e.target.value)}
                 className="flex-1 border rounded px-3 py-2"
                 placeholder="សរសេរសារ..."
               />
               <button type="submit" className="bg-blue-600 text-white p-2 rounded"><Send size={20}/></button>
            </form>
          </div>
        )}

      </main>
    </div>
  );
};
export default App;