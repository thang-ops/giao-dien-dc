import React from 'react';
import { Bell, CheckCheck, X } from 'lucide-react';
import { NotificationItem } from '../types';
import { ParchmentScrollBox } from './ParchmentUI';

interface NotificationsDrawerProps {
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  notifications,
  onClose,
  onMarkAllRead,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-xs sm:items-start sm:justify-end sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Thông báo"
    >
      <div className="parchment-canvas flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl border-2 border-[#2a241e] shadow-2xl sm:mt-14 sm:rounded-lg">
        <div className="flex items-center justify-between border-b border-[#2a241e]/20 px-4 py-3">
          <div className="flex items-center gap-2">
            <Bell className="h-4.5 w-4.5 text-[#1e1b18]" />
            <h2 className="font-serif-literary text-[17px] font-bold text-[#1e1b18]">
              Thông báo từ InkBay
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#8e1711] hover:underline cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Đã đọc hết</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng thông báo"
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#1e1b18]/10 cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {notifications.map((item) => (
            <ParchmentScrollBox
              key={item.id}
              className={`p-3 ${item.read ? 'opacity-80' : 'border-[#8e1711]'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-serif-literary text-[14.5px] font-semibold text-[#1e1b18]">
                  {item.title}
                </p>
                <span className="shrink-0 text-[11px] text-[#6d6253]">{item.time}</span>
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#3a332b]">
                {item.detail}
              </p>
            </ParchmentScrollBox>
          ))}
        </div>
      </div>
    </div>
  );
};
