
export enum UserRole {
  SYSTEM_ADMIN = 'SYSTEM_ADMIN', // អ្នកគ្រប់គ្រងប្រព័ន្ធ (IT) - Full Access
  DIRECTOR = 'DIRECTOR', // នាយកសាលា - Final Approval, View Schedule, Edit Profiles
  ADMIN = 'ADMIN', // អនុប្រធាន/មន្ត្រី ការិយាល័យរដ្ឋបាល - First Approval, Enter Missions, Edit Profiles
  STAFF = 'STAFF' // គ្រូបង្រៀន/បុគ្គលិក - Request Leave, Edit Own Bio
}

export interface User {
  id: string; // ID from PDF/System
  username: string; // English Name
  password?: string;
  name: string; // Khmer Name
  role: UserRole;
  position: string;
  department: string;
  gender: 'M' | 'F';
  dob: string;
  startDate: string;
  profileUrl?: string;
  signatureUrl?: string;
  
  // New Detailed Fields based on Screenshot
  civilServantId?: string; // លេខសំបុត្រកំណើត/មន្ត្រីរាជការ
  financialId?: string; // លេខអត្ត.សញ្ញាណប័ណ្ណហិរញ្ញវត្ថុ? or similar ID
  decreeId?: string; // លេខអនុក្រឹត្យ
  placeOfBirth?: string; // ទីកន្លែងកំណើត
  phoneNumber?: string;
  email?: string;
  currentAddress?: string; // អាសយដ្ឋានបច្ចុប្បន្ន
  salaryLevel?: string; // ឋានន្តរស័ក្តិ/ថ្នាក់
}

export enum LeaveStatus {
  PENDING_ADMIN = 'PENDING_ADMIN',
  PENDING_DIRECTOR = 'PENDING_DIRECTOR',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface LeaveRequest {
  id: string;
  userId: string;
  user: User;
  startDate: string;
  endDate: string;
  durationDays: number;
  reason: string;
  historyWithPermission: number;
  historyWithoutPermission: number;
  status: LeaveStatus;
  
  // Lunar Date Fields
  lunarDay?: string; // e.g. ១៥
  lunarMoon?: string; // e.g. កើត ឬ រនោច
  lunarMonth?: string; // e.g. ចេត្រ
  lunarYear?: string; // e.g. ឆ្លូវ
  lunarSak?: string; // e.g. ត្រីស័ក

  adminComment?: string;
  adminSignatureUrl?: string;
  adminActionDate?: string;
  adminName?: string;
  adminPosition?: string;
  
  directorComment?: string;
  directorSignatureUrl?: string;
  directorActionDate?: string;
  isDeputyDirectorSigning?: boolean;
}

export interface Mission {
  id: string;
  title: string;
  location: string;
  startDate: string;
  endDate: string;
  participants: string[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  type: 'MISSION' | 'SYSTEM';
  isRead: boolean;
}

export interface SystemSettings {
  sealUrl: string;
  logoUrl: string;
}
