export type PersonaId = 'ZURI' | 'THABO';

export type LanguageCode =
  | 'zu-ZA'
  | 'xh-ZA'
  | 'st-ZA'
  | 'tn-ZA'
  | 'nso-ZA'
  | 'af-ZA'
  | 'en-ZA'
  | 'pt-AO';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  region: string;
  voiceLangCandidates: string[];
  greeting: string;
  sampleLabel?: string;
}

export type BrainId =
  | 'DeepSeek-R1'
  | 'GPT-4o'
  | 'Meta Llama'
  | 'Claude'
  | 'Perplexity Live Search';

export interface CommandEntry {
  id: string;
  timestamp: number;
  role: 'user' | 'assistant' | 'system';
  text: string;
  brain?: BrainId;
  languageCode?: LanguageCode;
  artifactTag?: string;
}

export interface ApiVaultConfig {
  lelapaVulavulaKey: string;
  elevenLabsKey: string;
  elevenLabsVoiceId: string;
  openAiWhisperKey: string;
  twilioSid: string;
  twilioToken: string;
  deepSeekKey: string;
  perplexityKey: string;
}

export interface VehicleTelemetry {
  ignitionOn: boolean;
  doorsLocked: boolean;
  voiceBiometricVerified: boolean;
  rpm: number;
  batteryVolts: number;
  cabinTempC: number;
  fuelPercent: number;
  gpsCoords: string;
  locationLabel: string;
}

export interface DeviceHeartbeatState {
  pcConnected: boolean;
  androidConnected: boolean;
  vehicleConnected: boolean;
  lastHeartbeatAt: number;
  simulatedHeartbeat: boolean;
}

export type ActiveWorkspaceTab = 'command' | 'studio' | 'bridge';
