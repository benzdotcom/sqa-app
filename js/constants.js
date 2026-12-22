(function (global) {
  'use strict';

  const SQA = (global.SQA = global.SQA || {});

  SQA.CSQA_REMINDER_TEXT =
    'Please ensure that the CSQA from the contractor has been reviewed';

  // Exact 16 required inspection items
  SQA.INSPECTION_ITEMS = [
    'Personal Protective Equipment (PPD)',
    'Safety Vest',
    'Arc Flash Suite (Arc Flash Suite)',
    'Equipment and Tools',
    'Traffic Equipment Complete and in Good Condition',
    'NIOSH Tenaga Safety Passport Card (NTSP / SESP)',
    'Competent Person (CP) SESB / Contractor',
    'Prove Circuit Dead - Test B4 Touch',
    'CAUTION / DANGER / TESTING Notice',
    'Non-Standard Lock (NSL)',
    'Barrier',
    'Toolbox Talk',
    'Permit To Work (PTW)',
    'Hazard Identification, Risk Assessment and Risk Control (HIRARC)',
    'Compliance to Work Procedures',
    'Others (Please State in Description)'
  ];

  SQA.getTodayDateString = function () {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  SQA.getCurrentTimeString = function () {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  SQA.generateReferenceId = function (dateStr) {
    let year = new Date().getFullYear();
    if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      year = dateStr.slice(0, 4);
    }
    const randNum = Math.floor(100000 + Math.random() * 900000);
    return `SQA-${year}-${randNum}`;
  };

  SQA.toNonNegInt = function (value) {
    if (value === '' || value === null || value === undefined) return 0;
    const num = parseInt(String(value), 10);
    if (Number.isNaN(num) || num < 0) return 0;
    return num;
  };

  SQA.formatScorePercent = function (scoreNum) {
    if (!Number.isFinite(scoreNum) || scoreNum <= 0) return '0%';
    const roundedInt = Math.round(scoreNum);
    if (Math.abs(scoreNum - roundedInt) < 1e-9) {
      return `${roundedInt}%`;
    }
    return `${scoreNum.toFixed(2)}%`;
  };

  SQA.calculateSummary = function (sections) {
    let totalSafe = 0;
    let totalUnsafe = 0;
    let itemsAssessed = 0;
    let immediateCount = 0;
    let prohibitionCount = 0;

    (sections || []).forEach((item) => {
      const safe = SQA.toNonNegInt(item.safe);
      const unsafe = SQA.toNonNegInt(item.unsafe);
      totalSafe += safe;
      totalUnsafe += unsafe;

      if (item.immediateCorrection) immediateCount += 1;
      if (item.workProhibitionNotice) prohibitionCount += 1;

      const hasDesc = Boolean(item.description && item.description.trim().length > 0);
      if (safe > 0 || unsafe > 0 || item.immediateCorrection || item.workProhibitionNotice || hasDesc) {
        itemsAssessed += 1;
      }
    });

    const totalObservations = totalSafe + totalUnsafe;
    let score = 0;
    let scoreFormatted = '0%';
    let tier = 'neutral';
    let badgeClass = 'score-neutral';
    let badgeLabel = 'No Entries';

    if (totalObservations > 0) {
      score = (totalSafe / totalObservations) * 100;
      scoreFormatted = SQA.formatScorePercent(score);

      if (totalUnsafe === 0 && totalSafe > 0) {
        tier = 'green';
        badgeClass = 'score-green';
        badgeLabel = 'Compliant';
      } else {
        tier = 'red';
        badgeClass = 'score-red';
        badgeLabel = 'Critical / Action Required';
      }
    }

    return {
      totalSafe,
      totalUnsafe,
      totalObservations,
      score,
      scoreFormatted,
      tier,
      badgeClass,
      badgeLabel,
      itemsAssessed,
      immediateCount,
      prohibitionCount
    };
  };

  SQA.buildPdfFilename = function (workLocation, dateStr) {
    const cleanDate =
      dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
        ? dateStr
        : SQA.getTodayDateString();

    let cleanLoc = (workLocation || '').trim();
    cleanLoc = cleanLoc
      .replace(/[<>:"/\\|?*\x00-\x1F]+/g, ' ')
      .replace(/\s+/g, '_')
      .replace(/[^A-Za-z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 45);

    if (!cleanLoc) {
      cleanLoc = 'Site';
    }

    return `SQA_Report_${cleanLoc}_${cleanDate}.pdf`;
  };

  SQA.createDefaultState = function () {
    const today = SQA.getTodayDateString();
    return {
      referenceId: SQA.generateReferenceId(today),
      header: {
        date: today,
        time: SQA.getCurrentTimeString(),
        division: '',
        department: '',
        unitTeamName: '',
        workScope: '',
        workLocation: '',
        teamMembers: ['']
      },
      sections: SQA.INSPECTION_ITEMS.map((title, idx) => ({
        id: idx + 1,
        title,
        safe: '',
        unsafe: '',
        description: '',
        immediateCorrection: false,
        workProhibitionNotice: false
      })),
      comments: '',
      photos: [],
      savedAt: null
    };
  };

  SQA.getMissingRequiredFields = function (state) {
    const missing = [];
    const h = (state && state.header) || {};
    if (!h.date || !h.date.trim()) missing.push('Date');
    if (!h.division || !h.division.trim()) missing.push('Division');
    if (!h.department || !h.department.trim()) missing.push('Department');

    const validMembers = (h.teamMembers || []).filter((m) => m && m.trim().length > 0);
    if (validMembers.length === 0) missing.push('Team Member(s)');
    return missing;
  };

  SQA.escapeHtml = function (value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };
})(window);
