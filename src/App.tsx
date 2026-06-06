/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import KioskFlow from './components/KioskFlow';
import ManagerDashboard from './components/ManagerDashboard';

export default function App() {
  const [view, setView] = useState<'kiosk' | 'manager'>('kiosk');

  useEffect(() => {
    // Check if there is an active valid admin session on startup
    const activeRole = localStorage.getItem('tuckshop_admin_role');
    const activeExpiry = localStorage.getItem('tuckshop_admin_expires');
    if (activeRole && activeExpiry && new Date() < new Date(activeExpiry)) {
      setView('manager');
    }
  }, []);

  return (
    <div className={view === 'kiosk'
      ? "min-h-screen w-full bg-[#1A1F2C] py-8 px-4 flex items-center justify-center font-sans overflow-y-auto"
      : "w-full h-screen bg-[#F5F7FA] font-sans overflow-hidden flex"
    }>
      {view === 'kiosk' ? (
        <KioskFlow onBackToManager={() => setView('manager')} />
      ) : (
        <ManagerDashboard onBackToKiosk={() => setView('kiosk')} />
      )}
    </div>
  );
}
