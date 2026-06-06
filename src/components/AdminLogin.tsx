/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ShieldAlert, X, Sparkles } from 'lucide-react';
import { LocalDb, hashPin } from '../db/localDb';

interface AdminLoginProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (role: 'owner' | 'manager') => void;
}

export default function AdminLogin({ isOpen, onClose, onLoginSuccess }: AdminLoginProps) {
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(3);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  // Load cooldown if exists in session or local storage
  useEffect(() => {
    const activeCooldownEnd = localStorage.getItem('tuckshop_admin_cooldown_end');
    if (activeCooldownEnd) {
      const endMs = parseInt(activeCooldownEnd, 10);
      const remaining = Math.ceil((endMs - Date.now()) / 1000);
      if (remaining > 0) {
        setCooldownSeconds(remaining);
        setAttemptsLeft(0);
      }
    }
  }, []);

  // Cooldown countdown timer
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const interval = setInterval(() => {
      setCooldownSeconds(prev => {
        if (prev <= 1) {
          localStorage.removeItem('tuckshop_admin_cooldown_end');
          setAttemptsLeft(3);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldownSeconds]);

  if (!isOpen) return null;

  const handleNumClick = (num: string) => {
    if (cooldownSeconds > 0) return;
    if (pin.length < 6) {
      setPin(prev => prev + num);
      setErrorMsg('');
    }
  };

  const handleBackspace = () => {
    setPin(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    setPin('');
  };

  const handleVerify = async () => {
    if (cooldownSeconds > 0) return;
    if (pin.length < 6) {
      setErrorMsg('Please enter a full 6-digit PIN.');
      return;
    }

    const settings = LocalDb.getSettings();
    const enteredHash = await hashPin(pin);

    if (enteredHash === settings.owner_pin_hash) {
      LocalDb.addSecurityLog('Successful Manager Session Login', { role: 'owner' });
      LocalDb.triggerResendNotification('Owner Authorized', 'An owner has logged in to the POS manager dashboard.', 'info');
      setPin('');
      setErrorMsg('');
      setAttemptsLeft(3);
      onLoginSuccess('owner');
      onClose();
    } else if (enteredHash === settings.manager_pin_hash) {
      LocalDb.addSecurityLog('Successful Manager Session Login', { role: 'manager' });
      LocalDb.triggerResendNotification('Manager Authorized', 'A store manager has logged in to the POS dashboard.', 'info');
      setPin('');
      setErrorMsg('');
      setAttemptsLeft(3);
      onLoginSuccess('manager');
      onClose();
    } else {
      const nextAttempts = attemptsLeft - 1;
      setAttemptsLeft(nextAttempts);
      setPin('');

      if (nextAttempts <= 0) {
        const endMs = Date.now() + 5 * 60 * 1000; // 5 minute cooldown
        localStorage.setItem('tuckshop_admin_cooldown_end', String(endMs));
        setCooldownSeconds(300);
        setErrorMsg('Too many failed attempts. PIN Pad locked for 5 minutes.');
        LocalDb.addSecurityLog('Admin PIN Lockout Triggered', { reason: '3 consecutive failed verification attempts' });
      } else {
        setErrorMsg(`Incorrect PIN. ${nextAttempts} attempt(s) remaining.`);
      }
    }
  };

  const minutes = Math.floor(cooldownSeconds / 60);
  const seconds = cooldownSeconds % 60;

  return (
    <div id="admin-login-overlay" className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-55 animate-fade-in pointer-events-auto">
      <div 
        id="admin-login-card"
        className="bg-white rounded-[24px] shadow-2xl w-full max-w-md p-6 border border-slate-100 flex flex-col relative"
      >
        <button 
          id="admin-login-close"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-12 h-12 bg-cyan-50 rounded-full flex items-center justify-center text-[#00B8CC] mb-3">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight">Manager Authentication</h2>
          <p className="text-xs text-slate-500 mt-1 uppercase font-semibold tracking-wider">
            Enter 6-digit dashboard passcode
          </p>
        </div>

        {/* PIN Display Circles */}
        <div id="pin-display-container" className="flex justify-center gap-3 mb-6">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-150 ${
                i < pin.length 
                  ? 'bg-[#00B8CC] border-[#00B8CC] scale-110 shadow-sm shadow-cyan-200' 
                  : 'bg-slate-50 border-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Dynamic Error or Cooldown Bar */}
        {errorMsg && (
          <div className="text-center py-2 px-4 rounded-lg bg-rose-50 text-rose-600 text-sm font-semibold mb-4 animate-shake">
            {errorMsg}
          </div>
        )}

        {cooldownSeconds > 0 && (
          <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl mb-4 text-center border border-slate-100">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">cooldown period</span>
            <span className="text-2xl font-black mt-1 text-[#00B8CC] font-mono">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
          </div>
        )}

        {/* Keypad Bento Grid */}
        <div id="pin-keypad-grid" className="grid grid-cols-3 gap-3 mb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button
              key={num}
              onClick={() => handleNumClick(num)}
              disabled={cooldownSeconds > 0}
              className="h-16 rounded-[16px] bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 text-xl font-bold flex items-center justify-center border border-slate-100/50 hover:scale-[0.98] active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {num}
            </button>
          ))}
          <button
            onClick={handleClear}
            className="h-16 rounded-[16px] bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold active:scale-95 transition-all cursor-pointer"
          >
            Clear
          </button>
          <button
            onClick={() => handleNumClick('0')}
            disabled={cooldownSeconds > 0}
            className="h-16 rounded-[16px] bg-slate-50 hover:bg-slate-100 text-slate-700 text-xl font-bold flex items-center justify-center border border-slate-100/50 hover:scale-[0.98] active:scale-95 transition-all cursor-pointer disabled:opacity-40"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            className="h-16 rounded-[16px] bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold flex items-center justify-center active:scale-95 transition-all cursor-pointer"
          >
            ⌫
          </button>
        </div>

        {/* Confirm Action Button */}
        <button
          onClick={handleVerify}
          disabled={cooldownSeconds > 0 || pin.length < 6}
          className="w-full py-4 bg-[#00B8CC] hover:bg-[#009aaa] text-white rounded-full font-bold text-lg shadow-lg shadow-cyan-100 hover:shadow-cyan-200 transition-all active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          Verify credential
        </button>
      </div>
    </div>
  );
}
