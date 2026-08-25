import { jsPDF } from 'jspdf';
import { CivicDecision } from '../types';

/**
 * Generates and downloads a clean, beautifully formatted PDF document
 * of the plain-language civic decision summary for offline reading.
 */
export function exportDecisionToPdf(decision: CivicDecision): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let cursorY = margin;

  // Color Palette (matching CivicSignal brand)
  const navyColor = [11, 27, 46];       // #0b1b2e
  const tealColor = [43, 168, 156];     // #2ba89c
  const redColor = [232, 86, 60];       // #e8563c
  const slateText = [60, 75, 95];       // #3c4b5f
  const lightGrayBg = [244, 247, 249];  // #f4f7f9
  const borderGray = [210, 220, 230];   // #d2dce6

  // Helper for adding new page with header/footer
  const checkPageBreak = (neededHeight: number) => {
    if (cursorY + neededHeight > pageHeight - margin - 12) {
      doc.addPage();
      cursorY = margin + 8;
      drawRunningHeader();
    }
  };

  const drawRunningHeader = () => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(navyColor[0], navyColor[1], navyColor[2]);
    doc.text('CIVICSIGNAL • MUNICIPAL INTELLIGENCE BRIEF', margin, margin);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(130, 145, 165);
    doc.text(`Docket #${decision.decisionNumber}`, pageWidth - margin, margin, { align: 'right' });

    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.setLineWidth(0.3);
    doc.line(margin, margin + 2.5, pageWidth - margin, margin + 2.5);
  };

  // --- 1. TOP HEADER BANNER ---
  // Top decorative bar
  doc.setFillColor(navyColor[0], navyColor[1], navyColor[2]);
  doc.rect(margin, cursorY, contentWidth, 22, 'F');

  // Accent Teal Stripe
  doc.setFillColor(tealColor[0], tealColor[1], tealColor[2]);
  doc.rect(margin, cursorY, 3, 22, 'F');

  // Header Text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('CIVICSIGNAL • MUNICIPAL INTELLIGENCE BRIEF', margin + 6, cursorY + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(200, 220, 235);
  doc.text(
    `OFFICIAL RECORD • ${decision.governingBody.toUpperCase()} • MEETING DATE: ${decision.meetingDate}`,
    margin + 6,
    cursorY + 13
  );

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(tealColor[0], tealColor[1], tealColor[2]);
  doc.text(`DOCKET #${decision.decisionNumber}`, margin + 6, cursorY + 18);

  // Status Badge in Header
  const statusText =
    decision.status === 'approved'
      ? 'STATUS: PASSED / APPROVED'
      : decision.status === 'public_comment'
      ? 'STATUS: PUBLIC COMMENT OPEN'
      : decision.status === 'in_committee'
      ? 'STATUS: IN COMMITTEE'
      : `STATUS: ${decision.statusLabel.toUpperCase()}`;

  doc.setFontSize(8);
  doc.setTextColor(244, 241, 234);
  doc.text(statusText, pageWidth - margin - 4, cursorY + 18, { align: 'right' });

  cursorY += 27;

  // --- 2. TITLE ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(navyColor[0], navyColor[1], navyColor[2]);
  const splitTitle = doc.splitTextToSize(decision.title, contentWidth);
  doc.text(splitTitle, margin, cursorY);
  cursorY += splitTitle.length * 6.5 + 2;

  // --- 3. METADATA BAR (Location, Date, Verified Badge) ---
  checkPageBreak(16);
  doc.setFillColor(lightGrayBg[0], lightGrayBg[1], lightGrayBg[2]);
  doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, cursorY, contentWidth, 13, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(redColor[0], redColor[1], redColor[2]);
  doc.text('LOCATION:', margin + 3.5, cursorY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(slateText[0], slateText[1], slateText[2]);
  const locationStr = `${decision.location.addressOrArea} (${decision.location.neighborhood}, ${decision.location.city}, ${decision.location.state})${
    decision.location.distanceMiles !== undefined ? ` • ${decision.location.distanceMiles} mi away` : ''
  }`;
  doc.text(doc.splitTextToSize(locationStr, contentWidth - 45)[0] || locationStr, margin + 22, cursorY + 5);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(tealColor[0], tealColor[1], tealColor[2]);
  doc.text('VERIFICATION:', margin + 3.5, cursorY + 10);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(slateText[0], slateText[1], slateText[2]);
  doc.text(`Official ${decision.source.portalName} records • Verified public citation`, margin + 28, cursorY + 10);

  cursorY += 17;

  // --- 4. PLAIN-ENGLISH SUMMARY BOX ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(tealColor[0], tealColor[1], tealColor[2]);
  doc.text('PLAIN-LANGUAGE TRANSLATION', margin, cursorY);
  cursorY += 4;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(navyColor[0], navyColor[1], navyColor[2]);
  const splitSummary = doc.splitTextToSize(decision.plainEnglishSummary, contentWidth - 8);
  const summaryBoxHeight = splitSummary.length * 5 + 8;

  checkPageBreak(summaryBoxHeight + 4);

  doc.setFillColor(lightGrayBg[0], lightGrayBg[1], lightGrayBg[2]);
  doc.setDrawColor(tealColor[0], tealColor[1], tealColor[2]);
  doc.setLineWidth(0.6);
  doc.roundedRect(margin, cursorY, contentWidth, summaryBoxHeight, 2, 2, 'FD');

  doc.text(splitSummary, margin + 4, cursorY + 6);
  cursorY += summaryBoxHeight + 6;

  // --- 5. VOTE TALLY (If available) ---
  if (decision.voteTally) {
    checkPageBreak(12);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, cursorY, contentWidth, 10, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(navyColor[0], navyColor[1], navyColor[2]);
    doc.text('OFFICIAL ROLL CALL VOTE:', margin + 4, cursorY + 6.5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(16, 140, 80); // green
    doc.text(`Yes: ${decision.voteTally.yes}`, margin + 52, cursorY + 6.5);

    doc.setTextColor(redColor[0], redColor[1], redColor[2]);
    doc.text(`No: ${decision.voteTally.no}`, margin + 72, cursorY + 6.5);

    if (decision.voteTally.details) {
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(slateText[0], slateText[1], slateText[2]);
      doc.text(`(${decision.voteTally.details})`, margin + 92, cursorY + 6.5);
    }

    cursorY += 14;
  }

  // --- 6. IMPACT HIGHLIGHTS (Who is Affected & Financial Impact) ---
  checkPageBreak(36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(navyColor[0], navyColor[1], navyColor[2]);
  doc.text('IMPACT BREAKDOWN', margin, cursorY);
  cursorY += 4;

  const colWidth = (contentWidth - 4) / 2;

  // Column 1: Who is affected
  const whoText = doc.splitTextToSize(decision.impactHighlights.whoIsAffected, colWidth - 8);
  // Column 2: Financial Impact
  const finText = doc.splitTextToSize(decision.impactHighlights.financialImpact, colWidth - 8);
  const maxCardHeight = Math.max(whoText.length, finText.length) * 4.8 + 14;

  checkPageBreak(maxCardHeight + 2);

  // Left card (Who is affected)
  doc.setFillColor(lightGrayBg[0], lightGrayBg[1], lightGrayBg[2]);
  doc.setDrawColor(tealColor[0], tealColor[1], tealColor[2]);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, cursorY, colWidth, maxCardHeight, 2, 2, 'FD');
  doc.setFillColor(tealColor[0], tealColor[1], tealColor[2]);
  doc.rect(margin, cursorY, 2.5, maxCardHeight, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(tealColor[0], tealColor[1], tealColor[2]);
  doc.text('WHO IS AFFECTED', margin + 5, cursorY + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(navyColor[0], navyColor[1], navyColor[2]);
  doc.text(whoText, margin + 5, cursorY + 11);

  // Right card (Financial Impact)
  const col2X = margin + colWidth + 4;
  doc.setFillColor(lightGrayBg[0], lightGrayBg[1], lightGrayBg[2]);
  doc.setDrawColor(redColor[0], redColor[1], redColor[2]);
  doc.setLineWidth(0.4);
  doc.roundedRect(col2X, cursorY, colWidth, maxCardHeight, 2, 2, 'FD');
  doc.setFillColor(redColor[0], redColor[1], redColor[2]);
  doc.rect(col2X, cursorY, 2.5, maxCardHeight, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(redColor[0], redColor[1], redColor[2]);
  doc.text('FINANCIAL IMPACT', col2X + 5, cursorY + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(navyColor[0], navyColor[1], navyColor[2]);
  doc.text(finText, col2X + 5, cursorY + 11);

  cursorY += maxCardHeight + 6;

  // --- 7. KEY TAKEAWAYS / DIRECTIVES ---
  if (decision.keyTakeaways && decision.keyTakeaways.length > 0) {
    checkPageBreak(25);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(navyColor[0], navyColor[1], navyColor[2]);
    doc.text('KEY DIRECTIVES & PROVISIONS', margin, cursorY);
    cursorY += 4.5;

    decision.keyTakeaways.forEach((point) => {
      const splitPoint = doc.splitTextToSize(point, contentWidth - 8);
      checkPageBreak(splitPoint.length * 4.5 + 3);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(tealColor[0], tealColor[1], tealColor[2]);
      doc.text('•', margin + 2, cursorY + 1);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(slateText[0], slateText[1], slateText[2]);
      doc.text(splitPoint, margin + 6, cursorY + 1);
      cursorY += splitPoint.length * 4.5 + 2;
    });

    cursorY += 2;
  }

  // --- 8. PROS & COMMUNITY CONCERNS ---
  if (
    decision.impactHighlights.pros.length > 0 ||
    decision.impactHighlights.consOrConcerns.length > 0
  ) {
    checkPageBreak(30);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(navyColor[0], navyColor[1], navyColor[2]);
    doc.text('BENEFITS & COMMUNITY CONSIDERATIONS', margin, cursorY);
    cursorY += 4.5;

    // Expected Benefits
    if (decision.impactHighlights.pros.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(16, 140, 80);
      doc.text('Expected Benefits:', margin + 2, cursorY);
      cursorY += 4;

      decision.impactHighlights.pros.forEach((pro) => {
        const splitPro = doc.splitTextToSize(pro, contentWidth - 10);
        checkPageBreak(splitPro.length * 4.2 + 2);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(16, 140, 80);
        doc.text('✓', margin + 4, cursorY);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(slateText[0], slateText[1], slateText[2]);
        doc.text(splitPro, margin + 9, cursorY);
        cursorY += splitPro.length * 4.2 + 1.5;
      });
      cursorY += 2;
    }

    // Community Concerns
    if (decision.impactHighlights.consOrConcerns.length > 0) {
      checkPageBreak(18);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(215, 120, 20); // amber
      doc.text('Community Concerns / Discussion Points:', margin + 2, cursorY);
      cursorY += 4;

      decision.impactHighlights.consOrConcerns.forEach((con) => {
        const splitCon = doc.splitTextToSize(con, contentWidth - 10);
        checkPageBreak(splitCon.length * 4.2 + 2);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(215, 120, 20);
        doc.text('•', margin + 4, cursorY);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(slateText[0], slateText[1], slateText[2]);
        doc.text(splitCon, margin + 9, cursorY);
        cursorY += splitCon.length * 4.2 + 1.5;
      });
      cursorY += 2;
    }
  }

  // --- 9. RESIDENT ACTION REQUIRED (If any) ---
  if (decision.impactHighlights.actionRequired) {
    checkPageBreak(18);
    const actionText = doc.splitTextToSize(decision.impactHighlights.actionRequired, contentWidth - 8);
    const boxH = actionText.length * 4.5 + 8;

    doc.setFillColor(255, 245, 240);
    doc.setDrawColor(redColor[0], redColor[1], redColor[2]);
    doc.setLineWidth(0.4);
    doc.roundedRect(margin, cursorY, contentWidth, boxH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(redColor[0], redColor[1], redColor[2]);
    doc.text('RESIDENT ACTION REQUIRED:', margin + 4, cursorY + 5);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(navyColor[0], navyColor[1], navyColor[2]);
    doc.text(actionText, margin + 4, cursorY + 9.5);

    cursorY += boxH + 4;
  }

  // --- 10. OFFICIAL SOURCE & VERIFICATION CITATION ---
  checkPageBreak(22);
  doc.setFillColor(navyColor[0], navyColor[1], navyColor[2]);
  doc.roundedRect(margin, cursorY, contentWidth, 18, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(tealColor[0], tealColor[1], tealColor[2]);
  doc.text('OFFICIAL MUNICIPAL SOURCE VERIFICATION', margin + 4, cursorY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(244, 241, 234);
  doc.text(`Document: ${decision.source.title} (${decision.source.portalName})`, margin + 4, cursorY + 9.5);
  
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(180, 200, 220);
  const urlStr = doc.splitTextToSize(`Official Link: ${decision.source.url}`, contentWidth - 8)[0] || decision.source.url;
  doc.text(urlStr, margin + 4, cursorY + 14);

  cursorY += 24;

  // --- 11. FOOTER ON ALL PAGES ---
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - margin + 2, pageWidth - margin, pageHeight - margin + 2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(130, 145, 165);
    doc.text(
      'CivicSignal • Verified municipal intelligence for transparent local democracy.',
      margin,
      pageHeight - margin + 6
    );
    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - margin + 6,
      { align: 'right' }
    );
  }

  // Generate clean filename
  const cleanNumber = decision.decisionNumber.replace(/[^a-zA-Z0-9-_]/g, '_');
  const filename = `CivicSignal_${cleanNumber}_Plain_Summary.pdf`;

  // Trigger browser download
  doc.save(filename);
}
