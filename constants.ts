import { User, UserRole, LeaveRequest, LeaveStatus, Mission } from './types';

// Updated to KSIT Logo
export const LOGO_URL = "https://yt3.googleusercontent.com/ytc/AIdro_kK4YyZz8tE-tqB3t9v2v3x6y5z5z5z5z5z5z5z=s900-c-k-c0x00ffffff-no-rj";

// Mock Seal URL (Transparent PNG for stamp)
export const SEAL_URL = "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Seal_of_ministry_of_education_youth_and_sport.png/600px-Seal_of_ministry_of_education_youth_and_sport.png"; 

// Helper to get short name (remove surname) - Used only for generating usernames internally if needed
export const getShortName = (fullName: string) => {
  if (!fullName) return "";
  const parts = fullName.trim().split(' ');
  // Return the last part as the First Name
  if (parts.length > 0) {
    return parts[parts.length - 1];
  }
  return fullName;
};

// Define Public Holidays for 2025 (Example List)
export const PUBLIC_HOLIDAYS_2025: Record<string, string> = {
  "1-1": "ទិវាចូលឆ្នាំសកល",
  "7-1": "ទិវាជ័យជម្នះលើរបបប្រល័យពូជសាសន៍",
  "8-3": "ទិវាអន្តរជាតិនារី",
  "14-4": "ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ",
  "15-4": "ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ",
  "16-4": "ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ",
  "1-5": "ទិវាពលកម្មអន្តរជាតិ",
  "14-5": "ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម ព្រះមហាក្សត្រ",
  "18-6": "ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម សម្តេចព្រះមហាក្សត្រី",
  "24-9": "ទិវាប្រកាសរដ្ឋធម្មនុញ្ញ",
  "21-9": "ពិធីបុណ្យភ្ជុំបិណ្ឌ", // Approximate
  "22-9": "ពិធីបុណ្យភ្ជុំបិណ្ឌ", // Approximate
  "23-9": "ពិធីបុណ្យភ្ជុំបិណ្ឌ", // Approximate
  "15-10": "ទិវាគោរពព្រះវិញ្ញាណក្ខន្ធ ព្រះបរមរតនកោដ្ឋ",
  "29-10": "ព្រះរាជពិធីគ្រងព្រះបរមរាជសម្បត្តិ",
  "9-11": "ពិធីបុណ្យឯករាជ្យជាតិ",
  "4-11": "ព្រះរាជពិធីបុណ្យអុំទូក", // Approximate
  "5-11": "ព្រះរាជពិធីបុណ្យអុំទូក", // Approximate
  "6-11": "ព្រះរាជពិធីបុណ្យអុំទូក", // Approximate
};

// Helper to create users
const createPdfUser = (
  id: string, 
  khName: string, 
  enFullName: string, // Full English Name provided
  genderKh: string, 
  dob: string, 
  position: string, 
  startDate: string,
  roleOverride?: UserRole,
  extraDetails?: Partial<User>
): User => {
  // Determine Role automatically if not provided
  let role = UserRole.STAFF;
  
  if (roleOverride) {
    role = roleOverride;
  } else {
    if (position === 'នាយកវិទ្យាស្ថាន') {
      role = UserRole.DIRECTOR;
    } else if (id === '2930600144' || id === '1941200322') {
       // Bour Sokkhorn (Deputy Head Admin Office) & Chea Yenneang (Officer Admin Office)
       role = UserRole.ADMIN;
    } else if (id === '1890800084') {
       // Taing Leakkhaing - Specific request to act as final approver (Director level in system)
       role = UserRole.DIRECTOR;
    }
  }

  // Username is ONLY the First Name (English)
  const username = getShortName(enFullName);

  return {
    id,
    username: username, // Just First Name for Login
    password: '123',
    name: khName, // Full Khmer Name
    role: role,
    position,
    department: 'វិទ្យាស្ថានបច្ចេកវិទ្យាកំពង់ស្ពឺ',
    gender: genderKh === 'ប' ? 'M' : 'F',
    dob: dob.split('-').reverse().join('-'), // Convert DD-MM-YYYY to YYYY-MM-DD
    startDate: startDate.split('-').reverse().join('-'),
    profileUrl: `https://ui-avatars.com/api/?name=${username}&background=random`,
    civilServantId: Math.floor(1000 + Math.random() * 9000).toString(),
    financialId: `N00${Math.floor(100000 + Math.random() * 900000)}`,
    placeOfBirth: 'ខេត្តកំពង់ស្ពឺ',
    phoneNumber: '012 345 678',
    email: `${username.toLowerCase()}@ksit.edu.kh`,
    currentAddress: 'ភូមិ១ សង្កាត់រកាធំ ក្រុងច្បារមន ខេត្តកំពង់ស្ពឺ',
    ...extraDetails
  };
};

export const MOCK_USERS: User[] = [
  // 1. SYSTEM ADMIN (Dedicated Account)
  {
    id: "admin-001",
    username: "admin",
    password: "password",
    name: "អ្នកគ្រប់គ្រងប្រព័ន្ធ",
    role: UserRole.SYSTEM_ADMIN,
    position: "IT Admin",
    department: "IT",
    gender: 'M',
    dob: "1990-01-01",
    startDate: "2020-01-01",
    profileUrl: "https://ui-avatars.com/api/?name=System+Admin&background=000000&color=fff"
  },
  
  // === ១. គណៈគ្រប់គ្រង (Management) ===
  createPdfUser("1850600045", "ហ៊ាត់ ប៊ុនហេ", "HARTH BUNHE", "ប", "01-01-1985", "នាយកវិទ្យាស្ថាន", "01-10-2005"),
  createPdfUser("1850600163", "បួ ខែម", "BOUR KHEM", "ប", "11-03-1985", "នាយករងវិទ្យាស្ថាន", "01-01-2010"),
  createPdfUser("1880600028", "ហុង ចាន់លី", "HONG CHANNLY", "ប", "10-10-1988", "នាយករងវិទ្យាស្ថាន", "01-10-2009"),
  createPdfUser("1890800084", "តាំង លាក់ឃាំង", "TAING LEAKKHAING", "ប", "25-07-1989", "នាយករងវិទ្យាស្ថាន", "01-10-2012"), // Will be UserRole.DIRECTOR via helper logic
  createPdfUser("1930500090", "ផា រដ្ឋា", "PHA RATHA", "ប", "15-08-1993", "នាយករងវិទ្យាស្ថាន", "01-01-2017"),

  // === ២. ការិយាល័យរដ្ឋបាល (Administration Office) ===
  createPdfUser("1820300505", "សាន់ សាវុឌ្ឍ", "SANN SAVUTH", "ប", "15-01-1982", "អនុប្រធានការិយាល័យ", "01-01-2017"),
  createPdfUser("2930600144", "បួ សុកខន", "BOUR SOKKHORN", "ស", "09-07-1993", "អនុប្រធានការិយាល័យ", "01-05-2017"),
  createPdfUser("1930900053", "ហេង ហួតចេង", "HENG HOURTHCHENG", "ប", "03-03-1993", "អនុប្រធានការិយាល័យ", "01-07-2018"),
  createPdfUser("1920600165", "ប៉ូ សុវណ្ណនេត្រា", "PO SUVANNETRA", "ប", "16-06-1992", "អនុប្រធានការិយាល័យ", "01-07-2018"),
  createPdfUser("1941200322", "ជា យិននាង", "CHEA YENNEANG", "ប", "12-10-1994", "មន្រ្តី", "01-11-2023", undefined, {
    civilServantId: "១៥៧៥",
    financialId: "N00៧៨៣៥៣២",
    decreeId: "០១១០៣៣៩៥៦",
    placeOfBirth: "កំពត, ទឹកឈូ, ត្រពាំងព្រីង",
    phoneNumber: "០៩៣២២៥៧៧",
    email: "yenneang@gmail.com",
    currentAddress: "២២៣, ១៣មករា, ព្រែកកំពឹស, ដង្កោ, ភ្នំពេញ",
    salaryLevel: "ប.១០"
  }),

  // === ៣. ប្រធាន/អនុប្រធាន ដេប៉ាតឺម៉ង់ (Department Heads) ===
  createPdfUser("1920600124", "តុង វុទ្ធា", "TONG VUTHEA", "ប", "03-10-1992", "ប្រធានដេប៉ាតឺម៉ង់", "01-01-2017"),
  createPdfUser("1910600161", "ម៉ុន ឆេងមាន", "MON CHHENGMEAN", "ប", "20-05-1991", "ប្រធានដេប៉ាតឺម៉ង់", "01-07-2018"),
  createPdfUser("1901700107", "ស៊ុំ ស៊ីណាត", "SUM SINAT", "ប", "17-08-1990", "ប្រធានដេប៉ាតឺម៉ង់", "01-07-2018"),
  createPdfUser("1870600231", "អ៊ុក ប៊ុនហ័រ", "UK BUNHOA", "ប", "16-06-1987", "អនុប្រធានដេប៉ាតឺម៉ង់", "01-01-2017"),
  createPdfUser("1912100418", "ម៉ម សំឡី", "MAM SAMLEY", "ប", "16-06-1991", "អនុប្រធានដេប៉ាតឺម៉ង់", "01-12-2019"),
  createPdfUser("2914800006", "ស៊ុន ណៃស៊ាង", "SUN NAYSEANG", "ស", "23-07-1991", "អនុប្រធានដេប៉ាតឺម៉ង់", "01-12-2019"),

  // === ៤. គ្រូបង្រៀន និង មន្ត្រីផ្សេងទៀត (Staff) ===
  createPdfUser("2830700182", "ឈួន សំរិត", "CHHOUN SAMRITH", "ស", "02-04-1983", "គ្រូបង្រៀន", "01-10-2009"),
  createPdfUser("1890500177", "កែវ ពុទ្ធរិន", "KEO PUTRIN", "ប", "09-02-1989", "មន្រ្តី", "01-10-2017"),
  createPdfUser("1900600201", "សួ វណ្ណៈ", "SOUR VANNAK", "ប", "18-01-1990", "គ្រូបង្រៀន", "01-01-2017"),
  createPdfUser("1930500089", "នួន ឌីណា", "NUON DINA", "ប", "05-10-1993", "គ្រូបង្រៀន", "01-01-2017"),
  createPdfUser("1941400084", "ឆេង សុច័ន្ទណែត", "CHHENG SOCHANNET", "ប", "23-02-1994", "គ្រូបង្រៀន", "01-01-2017"),
  createPdfUser("1911700157", "ម៉ៅ សារ៉ារិទ្ធ", "MAO SARARITH", "ប", "12-03-1991", "គ្រូបង្រៀន", "01-05-2017"),
  createPdfUser("1882400010", "លាង លីណា", "LEANG LENA", "ប", "10-04-1988", "គ្រូបង្រៀន", "01-05-2017"),
  createPdfUser("1932100212", "ណា ស្ទែនដា", "NA STANDA", "ប", "09-07-1993", "គ្រូបង្រៀន", "01-05-2017"),
  createPdfUser("1901700216", "គង់ ចំរើន", "KONG CHAMROEUN", "ប", "01-04-1990", "គ្រូបង្រៀន", "01-05-2017"),
  createPdfUser("1920200139", "ផាវ ចន្នី", "PHAO CHANNY", "ប", "02-12-1992", "គ្រូបង្រៀន", "01-05-2017"),
  createPdfUser("1920600072", "ឈន ផល្លី", "CHHON PHALLY", "ប", "01-07-1992", "គ្រូបង្រៀន", "01-11-2014"),
  createPdfUser("2890600118", "ស្រៀន ឡៃគីម", "SREAN LAYKIM", "ស", "02-09-1989", "គ្រូបង្រៀន", "01-01-2012"),
  createPdfUser("2920900046", "ជ លីនដា", "CHOR LINDA", "ស", "02-04-1992", "មន្រ្តី", "01-07-2018"),
  createPdfUser("2920900047", "អុល យ៉េន", "OUL YEIN", "ស", "10-01-1992", "គ្រូបង្រៀន", "01-07-2018"),
  createPdfUser("1870600202", "យឹង តុងគាន", "YING TONGKEAN", "ប", "15-09-1987", "គ្រូបង្រៀន", "01-07-2018"),
  createPdfUser("2920600249", "អ៊ុន សាឃន", "UN SAKHORN", "ស", "03-03-1992", "គ្រូបង្រៀន", "01-07-2018"),
  createPdfUser("1940600097", "អ៊ា ចិត្រា", "EAR CHITRA", "ប", "09-03-1994", "គ្រូបង្រៀន", "01-07-2018"),
  createPdfUser("1890600234", "វ័ន យួង", "VORN YUONG", "ប", "20-12-1989", "គ្រូបង្រៀន", "01-07-2018"),
  createPdfUser("2930600174", "គ្រួច សុធា", "KRUOCH SOTHEA", "ស", "03-07-1993", "គ្រូបង្រៀន", "01-07-2018"),
  createPdfUser("2921000154", "ហ៊ត ស្រីវង", "HORT SREYVORNG", "ស", "16-08-1992", "គ្រូបង្រៀន", "01-12-2019"),
  createPdfUser("2920800388", "អាត សុភ័ណ្ឌ", "ART SOPHORN", "ស", "02-11-1992", "គ្រូបង្រៀន", "01-12-2021"),
  createPdfUser("1882100696", "ប្រង់ ភាក់", "PRANG PHEAK", "ប", "11-10-1988", "គ្រូបង្រៀន", "01-10-2018"),
  createPdfUser("2940400161", "សេក លីនី", "SEK LINY", "ស", "09-06-1994", "គ្រូបង្រៀន", "01-12-2019"),
  createPdfUser("2922108197", "អ៊ាវ ចិន្តា", "EAV CHENDA", "ស", "25-05-1992", "គ្រូបង្រៀន", "01-12-2019"),
  createPdfUser("2940600161", "ថៃ ឡៃសៀង", "THAY LAYSEANG", "ស", "07-10-1994", "គ្រូបង្រៀន", "01-10-2020"),
  createPdfUser("2981700129", "ប៉ូច ជាតា", "POCH CHEATA", "ស", "07-12-1998", "គ្រូបង្រៀន", "01-10-2020"),
  createPdfUser("1970600056", "លឹម សុខាណា", "LIM SOKHANA", "ប", "20-04-1997", "គ្រូបង្រៀន", "01-10-2020"),
  createPdfUser("1960600073", "ជឹង ប៉ជាំង", "CHOENG PORCHAING", "ប", "08-06-1996", "គ្រូបង្រៀន", "01-10-2020"),
  createPdfUser("1970100034", "ឃ តាំងហៀប", "KHOR TANG HIEB", "ប", "28-09-1997", "មន្រ្តី", "01-10-2020"),
  createPdfUser("2930800356", "សំបូរ ចន្នី", "SAMBO CHANNY", "ស", "04-09-1993", "គ្រូបង្រៀន", "01-10-2019"),
  createPdfUser("2940600185", "កន យុគី", "KORN YUKY", "ស", "01-01-1994", "គ្រូបង្រៀន", "01-10-2022"),
  createPdfUser("1920600205", "វ៉ាន់ មករា", "VANN MAKARA", "ប", "07-01-1992", "គ្រូបង្រៀន", "01-10-2022"),
  createPdfUser("1980500069", "រិន រ៉ី", "REN REY", "ប", "03-01-1998", "គ្រូបង្រៀន", "01-10-2025"),
  createPdfUser("1000500052", "ធី ពុធនីម", "THY PUTHNIM", "ប", "15-02-2000", "គ្រូបង្រៀន", "01-10-2025"),
  createPdfUser("1930600178", "ខេង ពីន", "KHENG PIN", "ប", "29-04-1993", "គ្រូបង្រៀន", "01-10-2025"),
];

export const MOCK_LEAVES: LeaveRequest[] = [
  {
    id: 'l1',
    userId: '1882400010', // LEANG LENA
    user: MOCK_USERS.find(u => u.id === '1882400010')!,
    startDate: '2024-03-05',
    endDate: '2024-03-07',
    durationDays: 3,
    reason: 'រវល់ភារៈកិចេផ្ទាល់ខ្លួន',
    historyWithPermission: 1,
    historyWithoutPermission: 0,
    status: LeaveStatus.APPROVED
  },
  {
    id: 'l2',
    userId: '1901700216', // KONG CHAMROEUN
    user: MOCK_USERS.find(u => u.id === '1901700216')!,
    startDate: '2024-03-10',
    endDate: '2024-03-10',
    durationDays: 1,
    reason: 'ឈឺក្បាល',
    historyWithPermission: 0,
    historyWithoutPermission: 0,
    status: LeaveStatus.PENDING_ADMIN
  }
];

export const MOCK_MISSIONS: Mission[] = [
  {
    id: 'm1',
    title: 'ចុះកម្មសិក្សានៅរោងចក្រ',
    location: 'ភ្នំពេញ',
    startDate: '2024-03-12',
    endDate: '2024-03-14',
    participants: ['2830700182', '1820300505']
  }
];

export const KHMER_MONTHS = [
  "មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា",
  "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"
];

// Map Latin digits to Khmer digits
export const toKhmerDigits = (num: string | number) => {
  const khmerDigits = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];
  return num.toString().replace(/[0-9]/g, (w) => khmerDigits[parseInt(w)]);
};

export const formatDateToKhmer = (dateString: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const day = toKhmerDigits(date.getDate());
  const month = KHMER_MONTHS[date.getMonth()];
  const year = toKhmerDigits(date.getFullYear());
  return `ថ្ងៃទី${day} ខែ${month} ឆ្នាំ${year}`;
};