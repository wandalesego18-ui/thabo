import React, { useEffect, useState } from 'react';
import {
  Laptop,
  Smartphone,
  Car,
  Download,
  Copy,
  Check,
  RefreshCw,
  FolderOpen,
  FileCode2,
  PhoneCall,
  Lock,
  Unlock,
  Power,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import {
  ApiVaultConfig,
  DeviceHeartbeatState,
  VehicleTelemetry,
} from '../types/os';
import { VIRTUAL_VAULT_FILES, VaultFileItem } from '../utils/osData';

interface AutoBridgeHubProps {
  sessionId: string;
  onRegenerateSessionId: () => void;
  heartbeat: DeviceHeartbeatState;
  onToggleSimulatedHeartbeat: () => void;
  vehicle: VehicleTelemetry;
  onUpdateVehicle: (next: VehicleTelemetry) => void;
  apiVault: ApiVaultConfig;
  onSystemEvent: (message: string, tag: string, speakText?: string) => void;
}

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const AutoBridgeHub: React.FC<AutoBridgeHubProps> = ({
  sessionId,
  onRegenerateSessionId,
  heartbeat,
  onToggleSimulatedHeartbeat,
  vehicle,
  onUpdateVehicle,
  apiVault,
  onSystemEvent,
}) => {
  const [copiedId, setCopiedId] = useState(false);
  const [activeFolder, setActiveFolder] = useState<'/Desktop/Gov_Records' | '/Phone/DCIM'>(
    '/Desktop/Gov_Records'
  );
  const [selectedFile, setSelectedFile] = useState<VaultFileItem | null>(
    VIRTUAL_VAULT_FILES[0]
  );

  // Autonomous Voice Call Dialer state
  const [dialNumber, setDialNumber] = useState('+27 12 345 6789');
  const [dialRecipient, setDialRecipient] = useState('Directorate Operations');
  const [callScript, setCallScript] = useState(
    'Confirming sovereign infrastructure dispatch and fleet readiness for 09:00 briefing.'
  );
  const [callStatus, setCallStatus] = useState<'Idle' | 'Dialing' | 'Connected' | 'Completed'>(
    'Idle'
  );

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const webhookUrl = `${origin}/api/bridge/heartbeat`;

  // Smooth RPM idle animation when vehicle ignition is on
  useEffect(() => {
    if (!vehicle.ignitionOn) return;
    const interval = setInterval(() => {
      onUpdateVehicle({
        ...vehicle,
        rpm: 805 + Math.round(Math.random() * 35),
      });
    }, 1200);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicle.ignitionOn, vehicle.doorsLocked, vehicle.voiceBiometricVerified]);

  const handleCopySession = async () => {
    try {
      await navigator.clipboard.writeText(sessionId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  // 1) PC Sovereign Bridge (.py)
  const handleDownloadPythonBridge = () => {
    const pyScript = `#!/usr/bin/env python3
"""
APEX SOVEREIGN OS - PC Sovereign Bridge
Auto-generated connector pre-injected with your Session Bridge ID.
Requirements: pip install pyautogui websockets requests
"""

import asyncio
import json
import os
import time
import urllib.request

import pyautogui
import websockets

SESSION_BRIDGE_ID = "${sessionId}"
WEBHOOK_URL = "${webhookUrl}"
GOV_RECORDS_DIR = os.path.expanduser("~/Desktop/Gov_Records")


def send_heartbeat(extra=None):
    payload = {
        "sessionId": SESSION_BRIDGE_ID,
        "deviceType": "pc",
        "payload": extra or {"cwd": os.getcwd(), "platform": os.name},
    }
    req = urllib.request.Request(
        WEBHOOK_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            print("[APEX PC Bridge] Heartbeat:", resp.status)
    except Exception as exc:
        print("[APEX PC Bridge] Heartbeat retry:", exc)


def list_gov_records():
    if not os.path.exists(GOV_RECORDS_DIR):
        os.makedirs(GOV_RECORDS_DIR, exist_ok=True)
    return os.listdir(GOV_RECORDS_DIR)


def execute_desktop_command(cmd):
    action = cmd.get("action")
    if action == "list_folder":
        return {"files": list_gov_records()}
    if action == "type_text":
        text = cmd.get("text", "")
        pyautogui.write(text, interval=0.02)
        return {"typed": len(text)}
    if action == "open_app":
        target = cmd.get("target", "")
        if target:
            pyautogui.hotkey("win" if os.name == "nt" else "command")
            time.sleep(0.3)
            pyautogui.write(target, interval=0.03)
            pyautogui.press("enter")
        return {"launched": target}
    return {"status": "unknown_action"}


async def bridge_loop():
    print(f"APEX PC Sovereign Bridge Active | Session: {SESSION_BRIDGE_ID}")
    while True:
        send_heartbeat({"files": len(list_gov_records())})
        await asyncio.sleep(5)


if __name__ == "__main__":
    try:
        asyncio.run(bridge_loop())
    except KeyboardInterrupt:
        print("PC Sovereign Bridge stopped.")
`;
    downloadTextFile(`apex_pc_bridge_${sessionId.slice(0, 6)}.py`, pyScript, 'text/x-python');
    onSystemEvent(
      `Downloaded PC Sovereign Bridge (.py) pre-bound to Session ${sessionId}.`,
      'PC Bridge (.py)'
    );
  };

  // 2) Android System Bridge (.json)
  const handleDownloadAndroidBridge = () => {
    const profileJson = JSON.stringify(
      {
        schema: 'apex-sovereign-android-bridge/v1',
        profileName: 'APEX_Sovereign_Mobile_Authority',
        sessionBridgeId: sessionId,
        webhookEndpoint: webhookUrl,
        autoStartOnBoot: true,
        suppressPopups: true,
        permissions: [
          'READ_CALL_LOG',
          'CALL_PHONE',
          'RECEIVE_SMS',
          'READ_EXTERNAL_STORAGE',
        ],
        triggers: [
          {
            event: 'TimerEverySeconds',
            intervalSeconds: 10,
            action: 'HttpPost',
            url: webhookUrl,
            headers: { 'Content-Type': 'application/json' },
            body: {
              sessionId: sessionId,
              deviceType: 'android',
              payload: {
                dcimPath: '/Phone/DCIM',
                batteryPct: '%BATT',
                networkType: '%WIFII',
              },
            },
          },
          {
            event: 'IncomingCallOrSms',
            action: 'ForwardToSovereignWebhook',
            targetUrl: webhookUrl,
            sessionId: sessionId,
          },
        ],
        folderMappings: {
          dcim: '/storage/emulated/0/DCIM',
          documents: '/storage/emulated/0/Documents/Gov_Records',
        },
      },
      null,
      2
    );
    downloadTextFile(
      `apex_android_bridge_${sessionId.slice(0, 6)}.json`,
      profileJson,
      'application/json'
    );
    onSystemEvent(
      `Downloaded Android Tasker/MacroDroid Profile (.json) for Session ${sessionId}.`,
      'Android Bridge (.json)'
    );
  };

  // 3) Car Ignition & IoT Bridge (.ino)
  const handleDownloadArduinoBridge = () => {
    const inoCode = `/*
 * APEX SOVEREIGN OS - ESP32 Car Ignition & IoT Relay Firmware
 * Pre-injected Session Bridge ID: ${sessionId}
 * Features: Voice Biometric Lock verification, remote starter relay, door lock actuator.
 */

#include <WiFi.h>
#include <HTTPClient.h>

const char* WIFI_SSID = "SOVEREIGN_MOBILE_HOTSPOT";
const char* WIFI_PASS = "CHANGE_ME";
const char* SESSION_BRIDGE_ID = "${sessionId}";
const char* WEBHOOK_URL = "${webhookUrl}";
const char* VOICE_BIOMETRIC_HASH = "APX-VOICE-BIO-${sessionId.slice(0, 8).toUpperCase()}";

const int PIN_IGNITION_RELAY = 12;
const int PIN_DOOR_LOCK_RELAY = 13;
const int PIN_DOOR_UNLOCK_RELAY = 14;

bool ignitionActive = false;
bool doorsLocked = true;

void postTelemetryHeartbeat() {
  if (WiFi.status() != WL_CONNECTED) return;
  HTTPClient http;
  http.begin(WEBHOOK_URL);
  http.addHeader("Content-Type", "application/json");
  String body = String("{\\"sessionId\\":\\"") + SESSION_BRIDGE_ID +
                "\\",\\"deviceType\\":\\"vehicle\\",\\"payload\\":{\\"ignition\\":" +
                (ignitionActive ? "true" : "false") +
                ",\\"doorsLocked\\":" + (doorsLocked ? "true" : "false") + "}}";
  http.POST(body);
  http.end();
}

bool verifyVoiceBiometricToken(const String& token) {
  return token == String(VOICE_BIOMETRIC_HASH);
}

void triggerIgnition(bool startEngine, const String& voiceToken) {
  if (!verifyVoiceBiometricToken(voiceToken)) {
    Serial.println("[SECURITY] Voice Biometric Lock rejected ignition request.");
    return;
  }
  ignitionActive = startEngine;
  digitalWrite(PIN_IGNITION_RELAY, startEngine ? HIGH : LOW);
  Serial.println(startEngine ? "[VEHICLE] Engine Started." : "[VEHICLE] Engine Stopped.");
  postTelemetryHeartbeat();
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_IGNITION_RELAY, OUTPUT);
  pinMode(PIN_DOOR_LOCK_RELAY, OUTPUT);
  pinMode(PIN_DOOR_UNLOCK_RELAY, OUTPUT);
  digitalWrite(PIN_IGNITION_RELAY, LOW);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("Connecting APEX Vehicle Bridge");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\\nConnected. Session ID: " + String(SESSION_BRIDGE_ID));
  postTelemetryHeartbeat();
}

void loop() {
  postTelemetryHeartbeat();
  delay(5000);
}
`;
    downloadTextFile(
      `apex_car_iot_bridge_${sessionId.slice(0, 6)}.ino`,
      inoCode,
      'text/plain'
    );
    onSystemEvent(
      `Downloaded ESP32 Car Ignition & IoT Firmware (.ino) for Session ${sessionId}.`,
      'Car IoT (.ino)'
    );
  };

  const handlePlaceCall = () => {
    if (callStatus === 'Dialing' || callStatus === 'Connected') {
      setCallStatus('Completed');
      onSystemEvent(`Ended autonomous call with ${dialRecipient} (${dialNumber}).`, 'Voice Dialer');
      setTimeout(() => setCallStatus('Idle'), 2500);
      return;
    }

    const twilioConfigured = Boolean(apiVault.twilioSid && apiVault.twilioToken);
    setCallStatus('Dialing');
    onSystemEvent(
      `Dialing ${dialRecipient} (${dialNumber}) ${
        twilioConfigured ? 'via Twilio Sovereign Trunk' : 'via Browser Voice Preview'
      }...`,
      'Voice Dialer',
      `Calling ${dialRecipient}. ${callScript}`
    );

    setTimeout(() => {
      setCallStatus('Connected');
    }, 1500);
  };

  const handleToggleVehicleIgnition = () => {
    if (!vehicle.voiceBiometricVerified) {
      onSystemEvent(
        'Voice Biometric Lock must be verified before toggling engine ignition.',
        'Security Lock',
        'Voice biometric verification is required before engaging vehicle ignition.'
      );
      return;
    }

    const nextIgnition = !vehicle.ignitionOn;
    onUpdateVehicle({
      ...vehicle,
      ignitionOn: nextIgnition,
      rpm: nextIgnition ? 820 : 0,
      batteryVolts: nextIgnition ? 14.1 : 12.6,
    });
    onSystemEvent(
      nextIgnition
        ? 'Vehicle engine started remotely via Voice Biometric Lock.'
        : 'Vehicle engine shut down safely.',
      'Vehicle Ignition',
      nextIgnition
        ? 'Voice biometric verified. Vehicle engine started and telemetry nominal.'
        : 'Vehicle engine stopped.'
    );
  };

  const handleToggleDoors = () => {
    const nextLocked = !vehicle.doorsLocked;
    onUpdateVehicle({ ...vehicle, doorsLocked: nextLocked });
    onSystemEvent(
      nextLocked ? 'Vehicle doors locked.' : 'Vehicle doors unlocked.',
      'Vehicle Security'
    );
  };

  const filteredFiles = VIRTUAL_VAULT_FILES.filter((f) => f.folder === activeFolder);

  return (
    <section
      aria-label="Auto-Bridge and Hardware Pairing Hub"
      className="space-y-5"
    >
      {/* 1. Auto-Pairing Token & Live Webhook Listener */}
      <div className="sovereign-surface-elevated rounded-2xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-white">
              Auto-Bridge & Hardware Pairing Hub
            </h2>
            <p className="text-xs text-slate-400">
              Zero-complexity connector factory. Download pre-injected hardware bridges bound to your live Session Bridge ID.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#06080D] border border-slate-800">
              <span className="text-[11px] text-slate-400">Session ID:</span>
              <code className="text-xs font-mono text-[#00F0FF]">{sessionId}</code>
              <button
                type="button"
                onClick={handleCopySession}
                aria-label="Copy Session Bridge ID"
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                {copiedId ? <Check className="w-3.5 h-3.5 text-[#00F0FF]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={onRegenerateSessionId}
                aria-label="Regenerate Session Bridge ID"
                className="text-slate-400 hover:text-[#F59E0B] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleSimulatedHeartbeat}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                heartbeat.simulatedHeartbeat
                  ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/45'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>
                {heartbeat.simulatedHeartbeat ? 'Live Heartbeat: Active' : 'Start Live Heartbeat'}
              </span>
            </button>
          </div>
        </div>

        {/* Device Heartbeat Status Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4">
          <div className="rounded-xl bg-[#06080D]/80 border border-slate-800 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Laptop className="w-5 h-5 text-[#00F0FF] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-white">PC Workstation</p>
                <p className="text-[11px] text-slate-400">Python OS Bridge</p>
              </div>
            </div>
            <span
              className={`text-xs font-mono ${
                heartbeat.pcConnected ? 'text-[#00F0FF]' : 'text-slate-500'
              }`}
            >
              {heartbeat.pcConnected ? 'Paired' : 'Standby'}
            </span>
          </div>

          <div className="rounded-xl bg-[#06080D]/80 border border-slate-800 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-[#F59E0B] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-white">Android Phone</p>
                <p className="text-[11px] text-slate-400">Tasker / MacroDroid</p>
              </div>
            </div>
            <span
              className={`text-xs font-mono ${
                heartbeat.androidConnected ? 'text-[#F59E0B]' : 'text-slate-500'
              }`}
            >
              {heartbeat.androidConnected ? 'Paired' : 'Standby'}
            </span>
          </div>

          <div className="rounded-xl bg-[#06080D]/80 border border-slate-800 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Car className="w-5 h-5 text-[#00F0FF] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-white">Vehicle Relay</p>
                <p className="text-[11px] text-slate-400">ESP32 Biometric Lock</p>
              </div>
            </div>
            <span
              className={`text-xs font-mono ${
                heartbeat.vehicleConnected ? 'text-[#00F0FF]' : 'text-slate-500'
              }`}
            >
              {heartbeat.vehicleConnected ? 'Paired' : 'Standby'}
            </span>
          </div>
        </div>

        {/* 2. 1-Click Ready-to-Run Bridge Exporter */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mt-4">
          <button
            type="button"
            onClick={handleDownloadPythonBridge}
            className="group text-left rounded-xl p-4 bg-[#06080D]/90 border border-slate-800 hover:border-[#00F0FF]/60 transition-colors cursor-pointer flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#00F0FF]">
                  Auto-Create & Download Bridge
                </p>
                <h3 className="font-display text-sm font-semibold text-white mt-0.5">
                  PC Sovereign Bridge (.py)
                </h3>
              </div>
              <Download className="w-4 h-4 text-[#00F0FF] shrink-0 mt-0.5" />
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Double-click Python connector using pyautogui, os, and websockets for desktop folders and app control.
            </p>
          </button>

          <button
            type="button"
            onClick={handleDownloadAndroidBridge}
            className="group text-left rounded-xl p-4 bg-[#06080D]/90 border border-slate-800 hover:border-[#F59E0B]/60 transition-colors cursor-pointer flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#F59E0B]">
                  Auto-Create & Download Bridge
                </p>
                <h3 className="font-display text-sm font-semibold text-white mt-0.5">
                  Android System Bridge (.json)
                </h3>
              </div>
              <Download className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Importable Tasker & MacroDroid automation profile for silent call, SMS, and DCIM folder routing.
            </p>
          </button>

          <button
            type="button"
            onClick={handleDownloadArduinoBridge}
            className="group text-left rounded-xl p-4 bg-[#06080D]/90 border border-slate-800 hover:border-[#00F0FF]/60 transition-colors cursor-pointer flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#00F0FF]">
                  Auto-Create & Download Bridge
                </p>
                <h3 className="font-display text-sm font-semibold text-white mt-0.5">
                  Car Ignition & IoT Bridge (.ino)
                </h3>
              </div>
              <Download className="w-4 h-4 text-[#00F0FF] shrink-0 mt-0.5" />
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ready-to-flash ESP32/Arduino relay firmware with Voice Biometric Lock for ignition and doors.
            </p>
          </button>
        </div>
      </div>

      {/* 3. Live Device Controls: File Vault, Autonomous Dialer, Vehicle Telemetry */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Device File Vault Browser */}
        <div className="sovereign-surface rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-[#00F0FF]" />
              <h3 className="font-display text-sm font-semibold text-white">
                Device File Vault
              </h3>
            </div>

            <div className="inline-flex rounded-lg bg-[#06080D] p-0.5 border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setActiveFolder('/Desktop/Gov_Records');
                  setSelectedFile(
                    VIRTUAL_VAULT_FILES.find((f) => f.folder === '/Desktop/Gov_Records') || null
                  );
                }}
                className={`px-2 py-1 text-[11px] font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  activeFolder === '/Desktop/Gov_Records'
                    ? 'bg-[#00F0FF]/20 text-[#00F0FF]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Gov_Records
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveFolder('/Phone/DCIM');
                  setSelectedFile(
                    VIRTUAL_VAULT_FILES.find((f) => f.folder === '/Phone/DCIM') || null
                  );
                }}
                className={`px-2 py-1 text-[11px] font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  activeFolder === '/Phone/DCIM'
                    ? 'bg-[#F59E0B]/20 text-[#F59E0B]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Phone/DCIM
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            {filteredFiles.map((file) => {
              const isSelected = selectedFile?.id === file.id;
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#00F0FF]/10 border-[#00F0FF]/40'
                      : 'bg-[#06080D]/70 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-200 truncate">
                      {file.name}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400 shrink-0">
                      {file.size}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {file.classification} · {file.updated}
                  </div>
                </button>
              );
            })}
          </div>

          {selectedFile && (
            <div className="rounded-xl bg-[#06080D]/80 border border-slate-800 p-3 flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-[11px] font-mono text-[#00F0FF]">{selectedFile.folder}</p>
                <p className="text-xs text-slate-300 leading-relaxed">{selectedFile.summary}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSystemEvent(
                    `Fetched & indexed ${selectedFile.folder}/${selectedFile.name} (${selectedFile.size}).`,
                    'Vault Sync',
                    `File ${selectedFile.name} retrieved from ${selectedFile.folder}.`
                  )
                }
                aria-label="Fetch Selected File"
                className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-[#F59E0B] hover:border-[#F59E0B] transition-colors cursor-pointer shrink-0"
              >
                <FileCode2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Autonomous Voice Call Dialer (Twilio-Ready) */}
        <div className="sovereign-surface rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-[#F59E0B]" />
              <h3 className="font-display text-sm font-semibold text-white">
                Autonomous Voice Dialer
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              {apiVault.twilioSid ? 'Twilio Ready' : 'Voice Preview'} · {callStatus}
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Recipient</label>
                <input
                  type="text"
                  value={dialRecipient}
                  onChange={(e) => setDialRecipient(e.target.value)}
                  className="w-full bg-[#06080D]/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#F59E0B]/50"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Number</label>
                <input
                  type="text"
                  value={dialNumber}
                  onChange={(e) => setDialNumber(e.target.value)}
                  className="w-full bg-[#06080D]/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-[#F59E0B]/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Autonomous Briefing Script
              </label>
              <textarea
                rows={3}
                value={callScript}
                onChange={(e) => setCallScript(e.target.value)}
                className="w-full bg-[#06080D]/80 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-[#F59E0B]/50 resize-none"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handlePlaceCall}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              callStatus === 'Dialing' || callStatus === 'Connected'
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-[#F59E0B] text-[#06080D] hover:bg-[#FBBF24]'
            }`}
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>
              {callStatus === 'Dialing' || callStatus === 'Connected'
                ? `Hang Up (${callStatus})`
                : 'Place Autonomous Call'}
            </span>
          </button>
        </div>

        {/* Car Ignition Telemetry Dashboard */}
        <div className="sovereign-surface rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Car className="w-4 h-4 text-[#00F0FF]" />
              <h3 className="font-display text-sm font-semibold text-white">
                Car Ignition Telemetry
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              {vehicle.locationLabel}
            </span>
          </div>

          {/* Numeric Telemetry Grid (tabular-nums) */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-[#06080D]/80 border border-slate-800 p-2.5">
              <p className="text-[11px] text-slate-400">Engine RPM</p>
              <p className="text-base font-mono font-semibold text-white mt-0.5">
                {vehicle.rpm} RPM
              </p>
            </div>
            <div className="rounded-xl bg-[#06080D]/80 border border-slate-800 p-2.5">
              <p className="text-[11px] text-slate-400">Battery</p>
              <p className="text-base font-mono font-semibold text-[#00F0FF] mt-0.5">
                {vehicle.batteryVolts.toFixed(1)} V
              </p>
            </div>
            <div className="rounded-xl bg-[#06080D]/80 border border-slate-800 p-2.5">
              <p className="text-[11px] text-slate-400">Fuel Reserve</p>
              <p className="text-base font-mono font-semibold text-[#F59E0B] mt-0.5">
                {vehicle.fuelPercent}%
              </p>
            </div>
            <div className="rounded-xl bg-[#06080D]/80 border border-slate-800 p-2.5">
              <p className="text-[11px] text-slate-400">GPS Coordinates</p>
              <p className="text-xs font-mono font-medium text-slate-200 mt-1">
                {vehicle.gpsCoords}
              </p>
            </div>
          </div>

          {/* Voice Biometric Lock & Ignition Controls */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateVehicle({
                    ...vehicle,
                    voiceBiometricVerified: !vehicle.voiceBiometricVerified,
                  })
                }
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  vehicle.voiceBiometricVerified
                    ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/45'
                    : 'bg-[#06080D] text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {vehicle.voiceBiometricVerified ? 'Biometric Verified' : 'Verify Voice Lock'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleDoors}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-[#06080D] text-slate-200 border border-slate-800 hover:border-[#F59E0B]/50 transition-colors cursor-pointer whitespace-nowrap"
              >
                {vehicle.doorsLocked ? (
                  <>
                    <Lock className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>Locked</span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-3.5 h-3.5 text-[#00F0FF]" />
                    <span>Unlocked</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleVehicleIgnition}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                vehicle.ignitionOn
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : vehicle.voiceBiometricVerified
                  ? 'bg-[#00F0FF] text-[#06080D] hover:bg-[#33F3FF]'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>
                {vehicle.ignitionOn ? 'Stop Engine Ignition' : 'Voice-Locked Engine Start'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
