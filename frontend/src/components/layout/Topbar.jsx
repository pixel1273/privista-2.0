import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Search, 
  ChevronDown, 
  ShieldCheck, 
  Plus, 
  Layers
} from 'lucide-react';

export default function Topbar() {
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const notifications = [
    { id: 1, title: 'New evidence gap detected', desc: 'Unassigned retention on S3 underwriting docs', time: '12m ago', unread: true },
    { id: 2, title: 'Scheduled audit scan complete', desc: 'PostgreSQL KYC tables scanned: 98 Aadhaar fields confirmed', time: '1h ago', unread: true },
    { id: 3, title: 'Compliance benchmark updated', desc: 'Detection recall improved to 91.2% with latest classifier', time: '4h ago', unread: false },
  ];

  return (
    <header className="h-16 bg-[#0F172A] border-b border-slate-800 px-6 flex items-center justify-between shrink-0 relative z-20 text-slate-200">
      {/* Left: Project Context & Quick Navigation */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-slate-100">Acme Global Data Fiduciary</span>
          <span className="text-slate-600">/</span>
          <span className="text-blue-300 bg-blue-950/70 px-2 py-0.5 rounded-md font-medium text-xs border border-blue-800/80 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
            Production Cluster
          </span>
        </div>
      </div>

      {/* Right: Search, Actions, Indicators, and Profile */}
      <div className="flex items-center gap-4">
        {/* Global Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search PII fields, tables, rules (e.g. aadhaar, pan)..." 
            className="pl-9 pr-14 py-2 bg-slate-800/80 border border-slate-700/80 rounded-lg text-sm w-80 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 focus:bg-slate-800 transition-all"
          />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-300 bg-slate-700/80 border border-slate-600 px-1.5 py-0.5 rounded shadow-2xs">
            ⌘K
          </kbd>
        </div>

        {/* Quick Action Button */}
        <button 
          onClick={() => navigate('/scan')}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white px-3.5 py-2 rounded-lg text-sm font-semibold shadow-sm shadow-blue-600/30 transition-all cursor-pointer"
        >
          <Plus size={16} className="stroke-[2.5]" />
          <span>Start Scan</span>
        </button>

        {/* Vertical Divider */}
        <div className="h-6 w-px bg-slate-800 mx-1"></div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-lg transition-colors cursor-pointer"
            aria-label="View notifications"
          >
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500 ring-2 ring-slate-900"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-slate-900 rounded-xl shadow-2xl border border-slate-800 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">Notifications</span>
                <span className="text-[11px] text-blue-400 font-medium cursor-pointer hover:underline">Mark all read</span>
              </div>
              <div className="space-y-2">
                {notifications.map((n) => (
                  <div key={n.id} className={`p-2.5 rounded-lg text-left text-xs ${n.unread ? 'bg-blue-950/40 border border-blue-900/60' : 'hover:bg-slate-800/50'}`}>
                    <p className="font-semibold text-slate-100 mb-0.5">{n.title}</p>
                    <p className="text-slate-400 text-[11px] leading-tight">{n.desc}</p>
                    <span className="text-[10px] text-slate-500 mt-1 block">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2.5 p-1 pl-2 bg-slate-900/50 hover:bg-slate-800 border border-slate-700/80 rounded-lg transition-colors cursor-pointer"
          >
            <div className="w-7 h-7 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
              PV
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-semibold text-slate-200 leading-none">Security Admin</p>
              <p className="text-[10px] text-slate-400 leading-none mt-1">DPO / Compliance</p>
            </div>
            <ChevronDown size={14} className="text-slate-400 mr-1" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-slate-900 rounded-xl shadow-2xl border border-slate-800 py-1.5 z-50 text-xs">
              <div className="px-3 py-2 border-b border-slate-800">
                <p className="font-semibold text-slate-100">Admin Account</p>
                <p className="text-slate-400 text-[11px]">admin@privista.internal</p>
              </div>
              <button 
                onClick={() => navigate('/rules')} 
                className="w-full text-left px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white flex items-center gap-2 transition-colors"
              >
                <ShieldCheck size={14} className="text-blue-400" />
                Security Policies
              </button>
              <button 
                onClick={() => navigate('/reports')} 
                className="w-full text-left px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white flex items-center gap-2 transition-colors"
              >
                <Layers size={14} className="text-blue-400" />
                Audit Logs
              </button>
              <div className="border-t border-slate-800 mt-1 pt-1">
                <button className="w-full text-left px-3 py-2 text-red-400 hover:bg-red-950/40 transition-colors">
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}