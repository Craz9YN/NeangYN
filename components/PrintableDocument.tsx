import React from 'react';
import { LeaveRequest } from '../types';
import { formatDateToKhmer, toKhmerDigits, KHMER_MONTHS } from '../constants';

interface PrintableDocumentProps {
  request: LeaveRequest;
  sealUrl: string;
}

const PrintableDocument: React.FC<PrintableDocumentProps> = ({ request, sealUrl }) => {
  const { user } = request;
  const isMale = user.gender === 'M';
  const pronoun = isMale ? 'ខ្ញុំបាទ' : 'នាងខ្ញុំ';
  
  // Current Date for the footer
  const now = new Date();
  const currentDay = toKhmerDigits(now.getDate());
  const currentMonth = KHMER_MONTHS[now.getMonth()];
  const currentYear = toKhmerDigits(now.getFullYear());

  // Logic to determine Department/Office Label
  const isDeputyDirector = user.position.includes('នាយករង');
  
  let deptLabel = '';
  if (!isDeputyDirector) {
      if (user.department.includes('ដេប៉ាតឺម៉ង់') || user.department.toLowerCase().includes('department')) {
          deptLabel = 'ដេប៉ាតឺម៉ង់';
      } else {
          deptLabel = 'ការិយាល័យ';
      }
  }

  // Lunar date logic (from Request or placeholder)
  const lunarText = request.lunarDay 
    ? `ថ្ងៃ${request.lunarDay} ${request.lunarMoon} ខែ${request.lunarMonth} ឆ្នាំ${request.lunarYear} ${request.lunarSak} ព.ស.២៥.......`
    : `ថ្ងៃ........... ........... ខែ........... ឆ្នាំ........... ...........ស័ក ព.ស.២៥.......`;

  return (
    <div id="printable-content" className="bg-white p-8 max-w-[210mm] mx-auto leading-relaxed text-black relative font-siemreap text-[12pt]">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="text-center w-1/3 flex flex-col items-center pt-2">
          <p className="font-moul text-[12pt] leading-tight">ក្រសួងអប់រំ យុវជន និងកីឡា</p>
          <p className="font-moul text-[12pt] leading-tight">វិទ្យាស្ថានបច្ចេកវិទ្យាកំពង់ស្ពឺ</p>
        </div>
        <div className="text-center w-1/3">
          <p className="font-moul text-[13pt] leading-tight">ព្រះរាជាណាចក្រកម្ពុជា</p>
          <p className="font-moul text-[12pt] leading-tight">ជាតិ សាសនា ព្រះមហាក្សត្រ</p>
          <div className="flex justify-center my-1">
             <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Tantric_symbol.svg/1200px-Tantric_symbol.svg.png" alt="symbol" className="h-4 w-auto opacity-50" />
          </div>
        </div>
      </div>

      {/* Title */}
      <div className="text-center mb-6 mt-6">
        <h1 className="text-2xl font-moul text-[12pt]">
          លិខិតស្នើសុំអនុញ្ញាតច្បាប់
        </h1>
      </div>

      {/* Body */}
      <div className="mb-4">
        <div className="flex justify-center my-4">
           <h2 className="font-moul text-[12pt]">សូមគោរពជូន</h2>
        </div>
        <div className="text-center mb-4">
           <h2 className="font-moul text-[12pt]">លោកបណ្ឌិតនាយកវិទ្យាស្ថានបច្ចេកវិទ្យាកំពង់ស្ពឺ</h2>
        </div>

        <p className="mb-2">
          <span className="font-bokor text-[12pt] inline-block w-24">តាមរយៈ ៖</span> ប្រធានការិយាល័យរដ្ឋបាល និងបុគ្គលិក។
        </p>
        <p className="mb-2">
          <span className="font-bokor text-[12pt] inline-block w-24">កម្មវត្ថុ ៖</span> សំណើសុំអនុញ្ញាតច្បាប់ចំនួន <span className="font-bold">{toKhmerDigits(request.durationDays)}</span> ថ្ងៃ ចាប់ពី{formatDateToKhmer(request.startDate)} ដល់{formatDateToKhmer(request.endDate)}។
        </p>
        <p className="mb-2">
          <span className="font-bokor text-[12pt] inline-block w-24">មូលហេតុ ៖</span> {request.reason}
        </p>
        
        <p className="mt-4 indent-8 text-justify leading-loose">
          សេចក្តីដូចបានជម្រាបជូនក្នុងកម្មវត្ថុខាងលើ {pronoun}ឈ្មោះ <span className="font-bold">{user.name}</span> តួនាទីជា <span className="font-bold">{user.position}</span> 
          {!isDeputyDirector && (
             <> {deptLabel} <span className="font-bold">{user.department}</span></>
          )}
           នៃវិទ្យាស្ថានបច្ចេកវិទ្យាកំពង់ស្ពឺ សូមអនុញ្ញាតច្បាប់ឈប់សម្រាក។
        </p>
        <p className="mt-2 indent-8 leading-loose">
          អាស្រ័យហេតុនេះ សូម <span className="font-bold">លោកបណ្ឌិតនាយក</span> មេត្តាពិនិត្យលទ្ធភាព និងអនុញ្ញាតដល់{pronoun}/នាងខ្ញុំដោយក្តីអនុគ្រោះ។
        </p>
        <p className="mt-2 indent-8 leading-loose">
          សូម <span className="font-bold">លោកបណ្ឌិតនាយក</span> ទទួលនូវការគោរពពី{pronoun}។
        </p>
      </div>

      {/* Signatures Top Layer (User) */}
      <div className="flex justify-end mt-4 mb-4">
        <div className="text-center">
            {/* Lunar Date */}
            <p className="mb-1">{lunarText}</p>
            <p>ត្រូវនឹងថ្ងៃទី{currentDay} ខែ{currentMonth} ឆ្នាំ{currentYear}</p>
            <p className="mb-10 font-bold mt-1">ហត្ថលេខាអ្នកស្នើសុំ</p>
            <p className="font-bold font-moul">{user.name}</p>
        </div>
      </div>

      {/* History Info */}
      <div className="mb-4 text-sm text-gray-600">
          <p>ពីមុនឈប់មានច្បាប់: {toKhmerDigits(request.historyWithPermission)} ថ្ងៃ</p>
          <p>អត់ច្បាប់: {toKhmerDigits(request.historyWithoutPermission)} ថ្ងៃ</p>
      </div>

      {/* Comments & Approvals */}
      <div className="pt-4 mt-2">
        <div className="grid grid-cols-2 gap-8">
            {/* Left: Admin/Office Head */}
            <div className="flex flex-col h-full justify-between">
                <div>
                  <p>យោបល់..........................................................</p>
                  <p>.......................................................................</p>
                  <p className="mb-2 text-sm">និងសូមគោរពជូន លោកបណ្ឌិតនាយក ពិនិត្យ និងសម្រេចដោយក្តីអនុគ្រោះ</p>
                </div>
                <div className="text-center mt-4">
                    <p>ខេត្តកំពង់ស្ពឺ {request.adminActionDate ? formatDateToKhmer(request.adminActionDate) : 'ថ្ងៃទី.........ខែ...............ឆ្នាំ២០.......'}</p>
                    
                    <p className="font-siemreap font-bold mb-1">ជ.ប្រធានការិយាល័យ</p>
                    <p className="font-siemreap font-bold mb-4">មន្ត្រី</p>
                    
                    <div className="h-20 flex items-center justify-center my-2 relative">
                         {request.adminSignatureUrl ? (
                             <img src={request.adminSignatureUrl} alt="Admin Signature" className="max-h-full max-w-full" />
                         ) : null}
                    </div>
                    <p className="font-bold font-moul">{request.adminName}</p>
                </div>
            </div>

            {/* Right: Director */}
            <div className="flex flex-col h-full justify-between">
                <div>
                   <p className="text-center mb-1 font-bold">មតិលោកបណ្ឌិតនាយកវិទ្យាស្ថាន</p>
                   {/* Dotted line for Director's comment */}
                   <p className="text-center mb-4">................................................................................</p>
                   
                   {request.directorComment && (
                       <p className="text-center pb-2 mb-2 font-handwriting">
                           {request.directorComment}
                       </p>
                   )}
                </div>
                <div className="text-center mt-4 relative">
                    <p>ខេត្តកំពង់ស្ពឺ {request.directorActionDate ? formatDateToKhmer(request.directorActionDate) : 'ថ្ងៃទី.........ខែ...............ឆ្នាំ២០.......'}</p>
                    
                    {/* Logic for Taing Leakkhaing (Deputy Director signing as Acting Director) */}
                    {request.isDeputyDirectorSigning ? (
                       <>
                         <p className="font-bold font-moul">ជ.នាយកវិទ្យាស្ថាន</p>
                         <p className="font-bold font-moul">នាយករង</p>
                       </>
                    ) : (
                       <p className="font-bold font-moul">នាយកវិទ្យាស្ថាន</p>
                    )}
                    
                    <div className="h-32 flex items-center justify-center my-2 relative">
                        {/* SEAL Overlap: Only show if approved. Positioned absolute to overlap signature. */}
                        {request.status === 'APPROVED' && (
                             <img 
                                src={sealUrl} 
                                alt="Seal" 
                                className="absolute left-[30%] top-1/2 -translate-y-1/2 w-28 h-28 object-contain opacity-90 z-10 pointer-events-none" 
                                style={{ mixBlendMode: 'multiply' }}
                             />
                        )}

                        {request.directorSignatureUrl ? (
                             <img src={request.directorSignatureUrl} alt="Director Signature" className="max-h-full max-w-full z-20 relative" />
                         ) : null}
                    </div>
                    
                    {/* Only show name line if signed */}
                    {request.status === 'APPROVED' && (
                         <p className="font-bold font-moul mt-2">
                             {request.isDeputyDirectorSigning ? 'តាំង លាក់ឃាំង' : 'ហ៊ាត់ ប៊ុនហេ'}
                         </p>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default PrintableDocument;