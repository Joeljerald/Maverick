import React from 'react';
import {
  LayoutGrid,
  ShoppingCart,
  User,
  Tag,
  Sliders,
  Boxes,
  Ticket,
  Palette,
  FileBarChart2,
  Settings,
  ChevronLeft,
} from 'lucide-react';
import { SIDEBAR_MENU } from '../../config/constants';

const ICONS = {
  dashboard: LayoutGrid,
  orders: ShoppingCart,
  customer: User,
  category: Tag,
  attributes: Sliders,
  products: Boxes,
  promo: Ticket,
  cms: Palette,
  reports: FileBarChart2,
  settings: Settings,
};

export default function Sidebar({ activeMenu, onSelectMenu }) {
  return (
    <aside className="sidebar">
      <ul className="sidebar-nav">
        {SIDEBAR_MENU.map((item) => {
          const Icon = ICONS[item.id] || LayoutGrid;
          const isActive = activeMenu === item.id;
          return (
            <li
              key={item.id}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
              onClick={() => onSelectMenu(item.id)}
            >
              <div className="sidebar-item-left">
                <Icon size={15} />
                <span>{item.label}</span>
              </div>
              {item.expandable && <ChevronLeft size={14} />}
            </li>
          );
        })}
      </ul>

      <div className="sidebar-footer">
        Copyright © 2026 All rights reserved | Design By{' '}
        <span>Yetlo Tech Pvt Ltd</span>
      </div>
    </aside>
  );
}
