(function (global) {
  'use strict';

  const SQA = (global.SQA = global.SQA || {});

  const COLORS = {
    brand: [11, 79, 140],
    brandDark: [7, 56, 102],
    brandTint: [239, 246, 255],
    brandBorder: [147, 197, 253],
    slate900: [15, 23, 42],
    slate700: [51, 65, 85],
    slate500: [100, 116, 139],
    border: [203, 213, 225],
    rowAlt: [248, 250, 252],
    safeText: [21, 128, 61],
    safeBg: [220, 252, 231],
    amberText: [180, 83, 9],
    amberBg: [254, 243, 199],
    amberBorder: [245, 158, 11],
    redText: [185, 28, 28],
    redBg: [254, 226, 226],
    neutralBg: [226, 232, 240],
    neutralText: [71, 85, 105]
  };

  function getTierColors(tier) {
    if (tier === 'green') {
      return { text: COLORS.safeText, bg: COLORS.safeBg };
    }
    if (tier === 'amber') {
      return { text: COLORS.amberText, bg: COLORS.amberBg };
    }
    if (tier === 'red') {
      return { text: COLORS.redText, bg: COLORS.redBg };
    }
    return { text: COLORS.neutralText, bg: COLORS.neutralBg };
  }

  function detectImageFormat(dataUrl) {
    if (typeof dataUrl !== 'string') return 'JPEG';
    if (dataUrl.startsWith('data:image/png')) return 'PNG';
    if (dataUrl.startsWith('data:image/webp')) return 'WEBP';
    return 'JPEG';
  }

  function drawSectionHeading(doc, title, y, marginX, contentWidth) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.brandDark);
    doc.text(title, marginX, y);
    doc.setDrawColor(...COLORS.brand);
    doc.setLineWidth(0.5);
    doc.line(marginX, y + 1.8, marginX + contentWidth, y + 1.8);
    return y + 5.5;
  }

  SQA.buildPdfDocument = function (state) {
    if (!global.jspdf || typeof global.jspdf.jsPDF !== 'function') {
      throw new Error(
        'jsPDF library is not loaded. Please check your internet connection on first launch so the PWA can cache it.'
      );
    }

    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    if (typeof doc.autoTable !== 'function') {
      throw new Error(
        'jspdf-autotable plugin is not loaded. Please reload the page while online.'
      );
    }

    const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
    const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
    const marginX = 12;
    const contentWidth = pageWidth - marginX * 2; // 186mm
    const bottomSafeY = pageHeight - 16;

    const summary = SQA.calculateSummary(state.sections);
    const header = state.header || {};
    const validMembers = (header.teamMembers || [])
      .map((m) => (m || '').trim())
      .filter(Boolean);
    const membersText = validMembers.length > 0 ? validMembers.join(', ') : '-';
    const refNo = (state.referenceId || '').trim() || '-';

    let cursorY = 10;

    // 1. Corporate Top Title Banner (with Company Logo)
    const bannerH = 21;
    doc.setFillColor(...COLORS.brand);
    doc.roundedRect(marginX, cursorY, contentWidth, bannerH, 2, 2, 'F');

    let titleStartX = marginX + 5;
    if (SQA.COMPANY_LOGO_DATA_URL) {
      const logoBoxX = marginX + 3.5;
      const logoBoxY = cursorY + 3;
      const logoBoxW = 34;
      const logoBoxH = 15;
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(logoBoxX, logoBoxY, logoBoxW, logoBoxH, 1.5, 1.5, 'F');

      const ratio = SQA.COMPANY_LOGO_RATIO || 2.34;
      const maxW = logoBoxW - 3.6;
      const maxH = logoBoxH - 3.2;
      let drawW = maxW;
      let drawH = drawW / ratio;
      if (drawH > maxH) {
        drawH = maxH;
        drawW = drawH * ratio;
      }
      const imgX = logoBoxX + (logoBoxW - drawW) / 2;
      const imgY = logoBoxY + (logoBoxH - drawH) / 2;
      try {
        doc.addImage(SQA.COMPANY_LOGO_DATA_URL, 'PNG', imgX, imgY, drawW, drawH, undefined, 'FAST');
      } catch (e) {
        // Ignore logo draw error if unavailable
      }
      titleStartX = logoBoxX + logoBoxW + 4;
    }

    // Reference ID Box inside Banner
    const refBoxW = 42;
    const refBoxX = marginX + contentWidth - refBoxW - 3.5;
    const titleMaxW = refBoxX - titleStartX - 3;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.6);
    doc.setTextColor(255, 255, 255);
    doc.text('SAFETY QUALITY ASSURANCE (SQA) REPORT', titleStartX, cursorY + 9, {
      maxWidth: titleMaxW
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(186, 230, 253);
    doc.text('Field Safety Inspection & Compliance Assessment Record', titleStartX, cursorY + 15.2, {
      maxWidth: titleMaxW
    });

    doc.setFillColor(255, 255, 255);
    doc.roundedRect(refBoxX, cursorY + 3.5, refBoxW, 14, 1.5, 1.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(...COLORS.slate500);
    doc.text('REFERENCE NO.', refBoxX + refBoxW / 2, cursorY + 8, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.brandDark);
    doc.text(refNo, refBoxX + refBoxW / 2, cursorY + 13.8, { align: 'center', maxWidth: refBoxW - 3 });

    cursorY += bannerH + 3.5;

    // 2. Report Header Metadata Table
    doc.autoTable({
      startY: cursorY,
      margin: { left: marginX, right: marginX },
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8.4,
        cellPadding: 2.4,
        lineColor: COLORS.border,
        lineWidth: 0.25,
        textColor: COLORS.slate900,
        valign: 'middle'
      },
      columnStyles: {
        0: { cellWidth: 34, fontStyle: 'bold', fillColor: COLORS.brandTint, textColor: COLORS.brandDark },
        1: { cellWidth: 59 },
        2: { cellWidth: 34, fontStyle: 'bold', fillColor: COLORS.brandTint, textColor: COLORS.brandDark },
        3: { cellWidth: 59 }
      },
      body: [
        ['Date', header.date || '-', 'Time', header.time || '-'],
        ['Division', header.division || '-', 'Department', header.department || '-'],
        ['Unit / Team Work', header.unitTeamName || '-', 'Work Scope', header.workScope || '-'],
        [
          'Work Location',
          { content: header.workLocation || '-', colSpan: 3 }
        ],
        [
          'Team Member(s)',
          { content: membersText, colSpan: 3 }
        ]
      ]
    });

    cursorY = doc.lastAutoTable.finalY + 3;

    // CSQA Mandatory Reminder Strip
    doc.setFillColor(...COLORS.amberBg);
    doc.setDrawColor(...COLORS.amberBorder);
    doc.setLineWidth(0.35);
    doc.roundedRect(marginX, cursorY, contentWidth, 7.5, 1.2, 1.2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.amberText);
    doc.text(`REMINDER: ${SQA.CSQA_REMINDER_TEXT}`, marginX + 3.5, cursorY + 4.9);

    cursorY += 10.5;

    // 3. Highlighted Score Summary Box
    const boxH = 29;
    doc.setFillColor(...COLORS.brandTint);
    doc.setDrawColor(...COLORS.brandBorder);
    doc.setLineWidth(0.45);
    doc.roundedRect(marginX, cursorY, contentWidth, boxH, 2, 2, 'FD');

    const colW = contentWidth / 3;
    // Vertical dividers
    doc.setDrawColor(...COLORS.brandBorder);
    doc.setLineWidth(0.25);
    doc.line(marginX + colW, cursorY + 3, marginX + colW, cursorY + boxH - 6.5);
    doc.line(marginX + colW * 2, cursorY + 3, marginX + colW * 2, cursorY + boxH - 6.5);

    // Col 1: Total Safe Behaviour
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(...COLORS.slate500);
    doc.text('TOTAL SAFE BEHAVIOUR', marginX + colW * 0.5, cursorY + 6.2, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(...COLORS.safeText);
    doc.text(String(summary.totalSafe), marginX + colW * 0.5, cursorY + 15.8, { align: 'center' });

    // Col 2: Total Unsafe Behaviour
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(...COLORS.slate500);
    doc.text('TOTAL UNSAFE BEHAVIOUR', marginX + colW * 1.5, cursorY + 6.2, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(...COLORS.redText);
    doc.text(String(summary.totalUnsafe), marginX + colW * 1.5, cursorY + 15.8, { align: 'center' });

    // Col 3: Final Score (%) + Centered Status Badge
    const tierColor = getTierColors(summary.tier);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(...COLORS.slate500);
    doc.text('FINAL SCORE (%)', marginX + colW * 2.5, cursorY + 6.2, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15.5);
    doc.setTextColor(...tierColor.text);
    doc.text(summary.scoreFormatted, marginX + colW * 2.5, cursorY + 13.6, { align: 'center' });

    // Centered status pill underneath score
    const pillW = 46;
    const pillH = 5.2;
    const pillX = marginX + colW * 2.5 - pillW / 2;
    const pillY = cursorY + 15.6;
    doc.setFillColor(...tierColor.bg);
    doc.roundedRect(pillX, pillY, pillW, pillH, 2.4, 2.4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6);
    doc.setTextColor(...tierColor.text);
    doc.text(summary.badgeLabel.toUpperCase(), marginX + colW * 2.5, pillY + 3.6, {
      align: 'center',
      maxWidth: pillW - 3
    });

    // Bottom meta strip inside Score Summary Box
    doc.setFillColor(225, 238, 252);
    doc.rect(marginX + 0.3, cursorY + boxH - 6.2, contentWidth - 0.6, 5.9, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.brandDark);
    doc.text(
      `Items Assessed: ${summary.itemsAssessed} / 16    |    Immediate Corrections: ${summary.immediateCount}    |    Work Prohibition Notices: ${summary.prohibitionCount}`,
      marginX + contentWidth / 2,
      cursorY + boxH - 2.2,
      { align: 'center' }
    );

    cursorY += boxH + 6;

    // 4. Inspection Checklist Table (All 16 Items)
    cursorY = drawSectionHeading(doc, 'INSPECTION CHECKLIST (16 ITEMS)', cursorY, marginX, contentWidth);

    const tableBody = (state.sections || []).map((item) => {
      const safeNum = SQA.toNonNegInt(item.safe);
      const unsafeNum = SQA.toNonNegInt(item.unsafe);
      const desc = item.description && item.description.trim() ? item.description.trim() : '-';
      return [
        String(item.id),
        item.title,
        String(safeNum),
        String(unsafeNum),
        item.immediateCorrection ? 'YES' : '-',
        item.workProhibitionNotice ? 'YES' : '-',
        desc
      ];
    });

    doc.autoTable({
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: 18 },
      showHead: 'everyPage',
      theme: 'grid',
      head: [
        [
          'No.',
          'Inspection Item',
          'Safe',
          'Unsafe',
          'Immediate Correction',
          'Work Prohibition Notice',
          'Description'
        ]
      ],
      body: tableBody,
      foot: [
        [
          '',
          'TOTAL',
          String(summary.totalSafe),
          String(summary.totalUnsafe),
          String(summary.immediateCount),
          String(summary.prohibitionCount),
          `Final Score: ${summary.scoreFormatted}`
        ]
      ],
      headStyles: {
        fillColor: COLORS.brand,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 7.8,
        halign: 'center',
        valign: 'middle',
        cellPadding: 2.2
      },
      bodyStyles: {
        font: 'helvetica',
        fontSize: 7.8,
        textColor: COLORS.slate900,
        cellPadding: 2.1,
        lineColor: COLORS.border,
        lineWidth: 0.2,
        valign: 'top'
      },
      alternateRowStyles: {
        fillColor: COLORS.rowAlt
      },
      footStyles: {
        fillColor: COLORS.brandTint,
        textColor: COLORS.brandDark,
        fontStyle: 'bold',
        fontSize: 8,
        halign: 'center',
        lineColor: COLORS.brand,
        lineWidth: 0.3
      },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center', fontStyle: 'bold' },
        1: { cellWidth: 58, halign: 'left' },
        2: { cellWidth: 13, halign: 'center', fontStyle: 'bold' },
        3: { cellWidth: 15, halign: 'center', fontStyle: 'bold' },
        4: { cellWidth: 22, halign: 'center' },
        5: { cellWidth: 24, halign: 'center' },
        6: { cellWidth: 44, halign: 'left' }
      },
      didParseCell(data) {
        if (data.section === 'body') {
          if (data.column.index === 2 && Number(data.cell.raw) > 0) {
            data.cell.styles.textColor = COLORS.safeText;
          }
          if (data.column.index === 3 && Number(data.cell.raw) > 0) {
            data.cell.styles.textColor = COLORS.redText;
            data.cell.styles.fillColor = COLORS.redBg;
          }
          if (data.column.index === 4 && data.cell.raw === 'YES') {
            data.cell.styles.fontStyle = 'bold';
            data.cell.styles.textColor = COLORS.amberText;
            data.cell.styles.fillColor = COLORS.amberBg;
          }
          if (data.column.index === 5 && data.cell.raw === 'YES') {
            data.cell.styles.fontStyle = 'bold';
            data.cell.styles.textColor = COLORS.redText;
            data.cell.styles.fillColor = COLORS.redBg;
          }
        } else if (data.section === 'foot' && (data.column.index === 1 || data.column.index === 6)) {
          data.cell.styles.halign = 'left';
        }
      }
    });

    cursorY = doc.lastAutoTable.finalY + 8;

    // 5. General Comments / Observations Section
    const commentsText =
      state.comments && state.comments.trim()
        ? state.comments.trim()
        : 'No general comments or observations recorded.';

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    const commentLines = doc.splitTextToSize(commentsText, contentWidth - 8);
    const lineHeight = 4.4;

    if (cursorY + 18 > bottomSafeY) {
      doc.addPage();
      cursorY = 16;
    }

    cursorY = drawSectionHeading(doc, 'GENERAL COMMENTS / OBSERVATIONS', cursorY, marginX, contentWidth);

    // Paginate comments cleanly if very long
    let lineIdx = 0;
    while (lineIdx < commentLines.length) {
      const availableH = bottomSafeY - cursorY - 6;
      const maxLinesHere = Math.max(1, Math.floor(availableH / lineHeight));
      const chunk = commentLines.slice(lineIdx, lineIdx + maxLinesHere);
      const boxHeight = Math.max(14, chunk.length * lineHeight + 6);

      doc.setFillColor(250, 252, 255);
      doc.setDrawColor(...COLORS.border);
      doc.setLineWidth(0.25);
      doc.roundedRect(marginX, cursorY, contentWidth, boxHeight, 1.5, 1.5, 'FD');

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.6);
      doc.setTextColor(...COLORS.slate900);
      doc.text(chunk, marginX + 4, cursorY + 5.2);

      lineIdx += chunk.length;
      cursorY += boxHeight + 6;

      if (lineIdx < commentLines.length) {
        doc.addPage();
        cursorY = 16;
      }
    }

    // 6. Photo Evidence Section (2-Column Grid)
    const photos = Array.isArray(state.photos) ? state.photos : [];
    if (photos.length > 0) {
      const colGap = 8;
      const cardW = (contentWidth - colGap) / 2; // 89mm
      const imgFrameH = 56;
      const imgPad = 2.5;

      // Ensure heading + first photo row stay together
      if (cursorY + 80 > bottomSafeY) {
        doc.addPage();
        cursorY = 16;
      }

      cursorY = drawSectionHeading(
        doc,
        `PHOTO EVIDENCE (${photos.length})`,
        cursorY,
        marginX,
        contentWidth
      );

      for (let i = 0; i < photos.length; i += 2) {
        const pair = [photos[i], photos[i + 1]].filter(Boolean);

        // Pre-compute caption lines for both columns so row height aligns neatly
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.8);

        const captionInfos = pair.map((p, offset) => {
          const num = i + offset + 1;
          const capText =
            p.caption && p.caption.trim()
              ? `Photo ${num}: ${p.caption.trim()}`
              : `Photo ${num}`;
          const lines = doc.splitTextToSize(capText, cardW - 6);
          return { lines, height: Math.max(6, lines.length * 3.8 + 2.5) };
        });

        const maxCapH = Math.max(...captionInfos.map((c) => c.height));
        const cardH = imgPad + imgFrameH + 2.5 + maxCapH + 2.5;

        if (cursorY + cardH > bottomSafeY) {
          doc.addPage();
          cursorY = 16;
          cursorY = drawSectionHeading(
            doc,
            'PHOTO EVIDENCE (CONTINUED)',
            cursorY,
            marginX,
            contentWidth
          );
        }

        pair.forEach((photo, colIdx) => {
          const cardX = marginX + colIdx * (cardW + colGap);

          // Card border
          doc.setFillColor(255, 255, 255);
          doc.setDrawColor(...COLORS.border);
          doc.setLineWidth(0.25);
          doc.roundedRect(cardX, cursorY, cardW, cardH, 1.5, 1.5, 'FD');

          // Image frame background
          const frameX = cardX + imgPad;
          const frameY = cursorY + imgPad;
          const frameW = cardW - imgPad * 2;
          doc.setFillColor(244, 247, 251);
          doc.rect(frameX, frameY, frameW, imgFrameH, 'F');

          // Preserve natural aspect ratio inside frame
          const natW = Number(photo.width) || 4;
          const natH = Number(photo.height) || 3;
          const scale = Math.min(frameW / natW, imgFrameH / natH);
          const drawW = natW * scale;
          const drawH = natH * scale;
          const drawX = frameX + (frameW - drawW) / 2;
          const drawY = frameY + (imgFrameH - drawH) / 2;

          try {
            doc.addImage(
              photo.dataUrl,
              detectImageFormat(photo.dataUrl),
              drawX,
              drawY,
              drawW,
              drawH,
              undefined,
              'MEDIUM'
            );
          } catch (imgErr) {
            doc.setFontSize(8);
            doc.setTextColor(...COLORS.slate500);
            doc.text('Image unavailable', frameX + frameW / 2, frameY + imgFrameH / 2, {
              align: 'center'
            });
          }

          // Caption
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.8);
          doc.setTextColor(...COLORS.slate700);
          doc.text(captionInfos[colIdx].lines, cardX + 3, frameY + imgFrameH + 5.2);
        });

        cursorY += cardH + 6;
      }
    }

    // 7. Page Footers on Every Page
    const totalPages = doc.internal.getNumberOfPages();
    const generatedAt = `${SQA.getTodayDateString()} ${SQA.getCurrentTimeString()}`;

    for (let pageNum = 1; pageNum <= totalPages; pageNum += 1) {
      doc.setPage(pageNum);
      doc.setDrawColor(...COLORS.border);
      doc.setLineWidth(0.25);
      doc.line(marginX, pageHeight - 12, pageWidth - marginX, pageHeight - 12);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...COLORS.slate500);
      doc.text(`SQA Report  |  Ref: ${refNo}`, marginX, pageHeight - 7.5);
      doc.text(`Generated: ${generatedAt}`, pageWidth / 2, pageHeight - 7.5, {
        align: 'center'
      });
      doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - marginX, pageHeight - 7.5, {
        align: 'right'
      });
    }

    const filename = SQA.buildPdfFilename(header.workLocation, header.date);
    return { doc, filename };
  };

  SQA.exportPdfReport = function (state) {
    const { doc, filename } = SQA.buildPdfDocument(state);
    doc.save(filename);
    return filename;
  };

  SQA.createPdfFile = function (state) {
    const { doc, filename } = SQA.buildPdfDocument(state);
    const blob = doc.output('blob');
    let file = null;
    try {
      file = new File([blob], filename, { type: 'application/pdf' });
    } catch (err) {
      file = null;
    }
    return { doc, blob, file, filename };
  };

  SQA.buildWhatsAppSummaryText = function (state) {
    const summary = SQA.calculateSummary(state.sections);
    const h = state.header || {};
    const lines = [
      '*SAFETY QUALITY ASSURANCE (SQA) REPORT*',
      `Ref No: ${(state.referenceId || '').trim() || '-'}`,
      `Date: ${h.date || '-'}${h.time ? ` | Time: ${h.time}` : ''}`
    ];

    if (h.division && h.division.trim()) lines.push(`Division: ${h.division.trim()}`);
    if (h.department && h.department.trim()) lines.push(`Department: ${h.department.trim()}`);
    if (h.unitTeamName && h.unitTeamName.trim()) lines.push(`Unit / Team: ${h.unitTeamName.trim()}`);
    if (h.workScope && h.workScope.trim()) lines.push(`Work Scope: ${h.workScope.trim()}`);
    if (h.workLocation && h.workLocation.trim()) lines.push(`Work Location: ${h.workLocation.trim()}`);

    const members = (h.teamMembers || []).map((m) => (m || '').trim()).filter(Boolean);
    if (members.length > 0) lines.push(`Team Member(s): ${members.join(', ')}`);

    lines.push(
      `Summary: Safe ${summary.totalSafe} | Unsafe ${summary.totalUnsafe} | Score: ${summary.scoreFormatted} (${summary.badgeLabel})`
    );
    if (summary.immediateCount > 0 || summary.prohibitionCount > 0) {
      lines.push(
        `Immediate Correction: ${summary.immediateCount} | Work Prohibition Notice: ${summary.prohibitionCount}`
      );
    }

    return lines.join('\n');
  };
})(window);
