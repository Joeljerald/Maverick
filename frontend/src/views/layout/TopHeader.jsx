import React from 'react';
import { User, ChevronDown, Settings } from 'lucide-react';

export default function TopHeader({ onOpenSettings }) {
  return (
    <header className="top-header">
      <button type="button" className="header-rate-btn" onClick={onOpenSettings}>
        <Settings size={13} />
        Metal Rate Settings
      </button>
      <div className="user-badge">
        <span>Welcome, admin</span>
        <User size={15} />
        <ChevronDown size={13} />
      </div>
    </header>
  );
}
