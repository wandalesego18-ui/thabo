import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { PersonaId } from '../types/os';

export function buildGovernmentPdf(options: {
  persona: PersonaId;
  sessionId: string;
  languageName: string;
  subject?: string;
}): string {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const refCode = `APX-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${options.sessionId.slice(0, 6).toUpperCase()}`;

  // Dark obsidian header band
  doc.setFillColor(6, 8, 13);
  doc.rect(0, 0, 595.28, 118, 'F');

  // Gold & cyan sovereign accent bars
  doc.setFillColor(245, 158, 11);
  doc.rect(40, 28, 64, 4, 'F');
  doc.setFillColor(0, 240, 255);
  doc.rect(110, 28, 32, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('APEX SOVEREIGN OS', 40, 58);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(0, 240, 255);
  doc.text('EXECUTIVE GOVERNANCE & INFRASTRUCTURE COMPLIANCE BRIEF', 40, 78);

  doc.setTextColor(180, 195, 215);
  doc.setFontSize(9);
  doc.text(`Reference: ${refCode}  |  Date: ${dateStr}  |  Authority: ${options.persona}`, 40, 98);

  // Body Content
  let y = 152;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(options.subject || 'Sovereign Digital Infrastructure & Regional Operations Directive', 40, y);

  y += 24;
  doc.setDrawColor(226, 232, 240);
  doc.line(40, y, 555, y);

  y += 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('1. Executive Summary', 40, y);

  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const summaryLines = doc.splitTextToSize(
    `Issued via APEX SOVEREIGN OS (${options.persona} Core) with active multilingual voice synthesis in ${options.languageName}. This directive consolidates regional telemetry, procurement disbursements, and secure hardware bridge verification across connected workstation, mobile, and fleet endpoints.`,
    515
  );
  doc.text(summaryLines, 40, y);
  y += summaryLines.length * 14 + 16;

  // Table header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('2. Regional Allocation & Readiness Schedule', 40, y);
  y += 14;

  doc.setFillColor(241, 245, 249);
  doc.rect(40, y, 515, 24, 'F');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text('Corridor / Division', 50, y + 15);
  doc.text('Budget (ZAR)', 240, y + 15);
  doc.text('Completion', 355, y + 15);
  doc.text('Audit Status', 450, y + 15);
  y += 24;

  const rows = [
    ['Gauteng Civic Cloud Node', 'R 42,800,000', '94%', 'Verified'],
    ['Western Cape Smart Grid', 'R 31,450,000', '88%', 'Nominal'],
    ['KwaZulu-Natal Port Logistics', 'R 56,200,000', '91%', 'Verified'],
    ['Maputo-Pretoria Rail Link', 'R 28,900,000', '82%', 'In Review'],
    ['Luanda Energy Telemetry', 'R 39,150,000', '89%', 'Verified'],
  ];

  doc.setFont('helvetica', 'normal');
  rows.forEach((row, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(40, y, 515, 22, 'F');
    }
    doc.setTextColor(30, 41, 59);
    doc.text(row[0], 50, y + 14);
    doc.text(row[1], 240, y + 14);
    doc.text(row[2], 355, y + 14);
    doc.text(row[3], 450, y + 14);
    y += 22;
  });

  y += 28;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('3. Cryptographic & Hardware Sign-Off', 40, y);

  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Bridge Session ID: ${options.sessionId}`, 40, y);
  y += 15;
  doc.text(`Generated Timestamp: ${now.toUTCString()}`, 40, y);
  y += 15;
  doc.text(`Authorized Sovereign AI Persona: ${options.persona}`, 40, y);

  // Footer
  doc.setDrawColor(245, 158, 11);
  doc.line(40, 785, 555, 785);
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('APEX SOVEREIGN OS — Autonomous Document Factory', 40, 802);
  doc.text('Page 1 of 1', 505, 802);

  const fileName = `APEX_Gov_Brief_${refCode}.pdf`;
  doc.save(fileName);
  return fileName;
}

export function buildSovereignExcel(options: {
  persona: PersonaId;
  sessionId: string;
}): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);

  const ledgerRows = [
    {
      Code: 'ZA-GP-001',
      Division: 'Gauteng Sovereign Data Center',
      Allocation_ZAR: 42800000,
      Disbursed_ZAR: 38950000,
      Utilization_Pct: 91.0,
      Status: 'Verified',
      Lead_Authority: options.persona,
    },
    {
      Code: 'ZA-WC-002',
      Division: 'Western Cape Renewable Microgrid',
      Allocation_ZAR: 31450000,
      Disbursed_ZAR: 27676000,
      Utilization_Pct: 88.0,
      Status: 'Nominal',
      Lead_Authority: options.persona,
    },
    {
      Code: 'ZA-KZN-003',
      Division: 'Durban Automated Port Corridor',
      Allocation_ZAR: 56200000,
      Disbursed_ZAR: 51142000,
      Utilization_Pct: 91.0,
      Status: 'Verified',
      Lead_Authority: options.persona,
    },
    {
      Code: 'MZ-MP-004',
      Division: 'Maputo Cross-Border Customs Mesh',
      Allocation_ZAR: 28900000,
      Disbursed_ZAR: 23698000,
      Utilization_Pct: 82.0,
      Status: 'In Review',
      Lead_Authority: options.persona,
    },
    {
      Code: 'AO-LD-005',
      Division: 'Luanda Maritime Telemetry Hub',
      Allocation_ZAR: 39150000,
      Disbursed_ZAR: 34843500,
      Utilization_Pct: 89.0,
      Status: 'Verified',
      Lead_Authority: options.persona,
    },
  ];

  const telemetryRows = [
    {
      Session_Bridge_ID: options.sessionId,
      Endpoint: 'Desktop Workstation (.py)',
      Protocol: 'WebSocket + OS Automation',
      Export_Date: dateStr,
      Security_Lock: 'Voice Biometric + Session Token',
    },
    {
      Session_Bridge_ID: options.sessionId,
      Endpoint: 'Android Mobile Device (.json)',
      Protocol: 'Tasker / MacroDroid Webhook',
      Export_Date: dateStr,
      Security_Lock: 'Session Token',
    },
    {
      Session_Bridge_ID: options.sessionId,
      Endpoint: 'Vehicle Relay Controller (.ino)',
      Protocol: 'ESP32 HTTPS + Relay GPIO',
      Export_Date: dateStr,
      Security_Lock: 'Voice Biometric Lock',
    },
  ];

  const wb = XLSX.utils.book_new();
  const wsLedger = XLSX.utils.json_to_sheet(ledgerRows);
  wsLedger['!cols'] = [
    { wch: 14 },
    { wch: 36 },
    { wch: 16 },
    { wch: 16 },
    { wch: 16 },
    { wch: 14 },
    { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(wb, wsLedger, 'Executive_Ledger');

  const wsTelemetry = XLSX.utils.json_to_sheet(telemetryRows);
  wsTelemetry['!cols'] = [
    { wch: 24 },
    { wch: 28 },
    { wch: 28 },
    { wch: 14 },
    { wch: 30 },
  ];
  XLSX.utils.book_append_sheet(wb, wsTelemetry, 'Hardware_Bridges');

  const fileName = `APEX_Sovereign_Ledger_${dateStr}.xlsx`;
  XLSX.writeFile(wb, fileName);
  return fileName;
}
