import { BrainId, LanguageCode, LanguageOption } from '../types/os';

export const LANGUAGES: LanguageOption[] = [
  {
    code: 'zu-ZA',
    name: 'isiZulu',
    region: 'South Africa',
    voiceLangCandidates: ['zu-ZA', 'en-ZA', 'en-GB'],
    greeting: 'Sawubona, ngilungele ukusebenza',
  },
  {
    code: 'xh-ZA',
    name: 'isiXhosa',
    region: 'South Africa',
    voiceLangCandidates: ['xh-ZA', 'en-ZA', 'en-GB'],
    greeting: 'Molo, ndimamele',
  },
  {
    code: 'st-ZA',
    name: 'Sesotho',
    region: 'South Africa',
    voiceLangCandidates: ['st-ZA', 'en-ZA', 'en-GB'],
    greeting: 'Dumela, ke itokiselitse ho sebetsa',
  },
  {
    code: 'tn-ZA',
    name: 'Setswana',
    region: 'South Africa',
    voiceLangCandidates: ['tn-ZA', 'en-ZA', 'en-GB'],
    greeting: 'Dumela, ke ikemiseditse go dira',
  },
  {
    code: 'nso-ZA',
    name: 'Sepedi',
    region: 'South Africa',
    voiceLangCandidates: ['nso-ZA', 'en-ZA', 'en-GB'],
    greeting: 'Thobela, ke loketše go šoma',
  },
  {
    code: 'af-ZA',
    name: 'Afrikaans',
    region: 'South Africa',
    voiceLangCandidates: ['af-ZA', 'nl-NL', 'en-ZA'],
    greeting: 'Goeiedag, die soewereine stelsel is gereed',
  },
  {
    code: 'en-ZA',
    name: 'English (SA)',
    region: 'South Africa',
    voiceLangCandidates: ['en-ZA', 'en-GB', 'en-US'],
    greeting: 'Sovereign systems initialized. Ready for executive directives.',
  },
  {
    code: 'pt-AO',
    name: 'Portuguese',
    region: 'Angola & Mozambique',
    voiceLangCandidates: ['pt-PT', 'pt-BR', 'pt-AO'],
    greeting: 'Olá, sistema pronto',
  },
];

export const QUICK_VOICE_TRIGGERS: Array<{
  label: string;
  languageCode: LanguageCode;
  phrase: string;
}> = [
  {
    label: 'isiZulu Trigger',
    languageCode: 'zu-ZA',
    phrase: 'Sawubona, ngilungele ukusebenza',
  },
  {
    label: 'isiXhosa Trigger',
    languageCode: 'xh-ZA',
    phrase: 'Molo, ndimamele',
  },
  {
    label: 'Portuguese Trigger',
    languageCode: 'pt-AO',
    phrase: 'Olá, sistema pronto',
  },
];

export const BRAINS: Array<{
  id: BrainId;
  specialty: string;
}> = [
  { id: 'DeepSeek-R1', specialty: 'Strategic Reasoning' },
  { id: 'GPT-4o', specialty: 'Multimodal Synthesis' },
  { id: 'Meta Llama', specialty: 'Local Sovereign Edge' },
  { id: 'Claude', specialty: 'Policy & Legal Drafting' },
  { id: 'Perplexity Live Search', specialty: 'Real-Time Intelligence' },
];

export interface VaultFileItem {
  id: string;
  folder: '/Desktop/Gov_Records' | '/Phone/DCIM';
  name: string;
  size: string;
  updated: string;
  classification: string;
  summary: string;
}

export const VIRTUAL_VAULT_FILES: VaultFileItem[] = [
  {
    id: 'gov-1',
    folder: '/Desktop/Gov_Records',
    name: 'National_Grid_Infrastructure_Brief_2026.pdf',
    size: '2.4 MB',
    updated: 'Today, 08:14',
    classification: 'Executive Brief',
    summary: 'Regional grid resilience audit covering Gauteng, Western Cape, and Maputo corridor interconnects.',
  },
  {
    id: 'gov-2',
    folder: '/Desktop/Gov_Records',
    name: 'SADC_CrossBorder_Trade_Ledger_Q4.xlsx',
    size: '840 KB',
    updated: 'Yesterday, 17:40',
    classification: 'Treasury Ledger',
    summary: 'Tariff reconciliation sheet across Durban, Walvis Bay, and Luanda port customs checkpoints.',
  },
  {
    id: 'gov-3',
    folder: '/Desktop/Gov_Records',
    name: 'Municipal_Water_Telemetry_Compliance.docx',
    size: '1.1 MB',
    updated: '14 Dec 2026',
    classification: 'Compliance Record',
    summary: 'Automated sensor calibration summary and municipal pump station maintenance sign-off.',
  },
  {
    id: 'dcim-1',
    folder: '/Phone/DCIM',
    name: 'IMG_20261218_Pretoria_Site_Inspection.jpg',
    size: '4.8 MB',
    updated: 'Today, 09:02',
    classification: 'Field Capture',
    summary: 'High-resolution field inspection capture tagged with GPS coordinates (-25.7479, 28.2293).',
  },
  {
    id: 'dcim-2',
    folder: '/Phone/DCIM',
    name: 'SCAN_Signed_Procurement_Mandate_09.jpg',
    size: '3.1 MB',
    updated: 'Yesterday, 15:18',
    classification: 'Document Scan',
    summary: 'Mobile camera scan of signed ministerial procurement authorization form.',
  },
  {
    id: 'dcim-3',
    folder: '/Phone/DCIM',
    name: 'VID_Luanda_Port_Logistics_Survey.mp4',
    size: '28.6 MB',
    updated: '12 Dec 2026',
    classification: 'Aerial Survey',
    summary: '4K mobile survey clip of container terminal berth throughput and gate automation.',
  },
];
