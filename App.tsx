import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sprout, Scan, BookOpen, BarChart3, CalendarDays, Bell, LogOut, ShieldCheck, Wifi, WifiOff 
} from 'lucide-react';

import Login from './components/Login';
import Crops from './components/Crops';
import Scanner from './components/Scanner';
import Stats from './components/Stats';
import Alerts from './components/Alerts';
import Notifs from './components/Notifs';

import { User, ScanHistoryItem, ReminderSchedule, NotificationItem } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'scanner' | 'catalog' | 'reports' | 'reminders'>('scanner');
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  // States for logged database cache
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [reminders, setReminders] = useState<ReminderSchedule[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Monitor offline network status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Check for existing session on mount
  useEffect(() => {
    const session = localStorage.getItem('current_crop_user');
    if (session) {
      setCurrentUser(JSON.parse(session));
    }
  }, []);

  // Load and seed initial database once a user session starts
  useEffect(() => {
    if (!currentUser) return;

    const keyHistory = `crop_history_${currentUser.id}`;
    const keyReminders = `crop_reminders_${currentUser.id}`;
    const keyNotifications = `crop_notifications_${currentUser.id}`;

    // Load History
    const localHistory = localStorage.getItem(keyHistory);
    let loadedHistory: ScanHistoryItem[] = localHistory ? JSON.parse(localHistory) : [];

    // Add some default scan records if history is currently empty
    if (loadedHistory.length === 0) {
      loadedHistory = [
        {
          id: 'seed-1',
          userId: currentUser.id,
          cropId: 'rice',
          cropName: 'Rice',
          diseaseName: 'Rice Blast (Fungal)',
          healthy: false,
          confidence: '95%',
          symptoms: ['Diamond-shaped leaf spots with gray centers', 'Brownish-red borders around lesions', 'Wilting tips'],
          recommendations: {
            pesticides: ['Tricyclazole 75% WP', 'Azoxystrobin 25% SC'],
            treatments: ['Halt nitrogen application', 'Maintain shallow water levels', 'Prune dead foliage'],
            prevention: ['Alternate wetting/drying watering', 'Plant resistant seeds next season']
          },
          detailedInsights: 'A classic Rice Blast infection. Thrives in highly humid conditions with warm nights.',
          scannedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
          imageUrl: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&q=80&w=150'
        },
        {
          id: 'seed-2',
          userId: currentUser.id,
          cropId: 'tomato',
          cropName: 'Tomato',
          diseaseName: 'None - Healthy Foliage',
          healthy: true,
          confidence: '98%',
          symptoms: ['Lush dark green pigmentation', 'Turgid stem node structures', 'Clear cell walls'],
          recommendations: {
            pesticides: ['None required'],
            treatments: ['Maintain standard drip water scheduling', 'Keep weed boundaries cleared'],
            prevention: ['Incorporate organic compost to bolster soil microbes', 'Sanitize shears between pruning']
          },
          detailedInsights: 'Foliage demonstrates superb chlorophyll health and cell structures.',
          scannedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
          imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=150'
        },
        {
          id: 'seed-3',
          userId: currentUser.id,
          cropId: 'potato',
          cropName: 'Potato',
          diseaseName: 'Late Blight (Fungal)',
          healthy: false,
          confidence: '92%',
          symptoms: ['Irregular dark spots near lower leaf rims', 'Velvety mildew on leaf undersides'],
          recommendations: {
            pesticides: ['Metalaxyl + Mancozeb', 'Copper Hydroxide'],
            treatments: ['Prune lowest 10 inches of branches', 'Mound soil high to cover potatoes'],
            prevention: ['Rotate potato crops yearly', 'Ensure certified pathogen-free seeds']
          },
          detailedInsights: 'Severe blight threat. Airborne spores reproduce rapidly in foggy or cold climates.',
          scannedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
          imageUrl: 'https://images.unsplash.com/photo-1598902108854-10e335adac99?auto=format&fit=crop&q=80&w=150'
        }
      ];
      localStorage.setItem(keyHistory, JSON.stringify(loadedHistory));
    }
    setHistory(loadedHistory);

    // Load Reminders
    const localReminders = localStorage.getItem(keyReminders);
    let loadedReminders: ReminderSchedule[] = localReminders ? JSON.parse(localReminders) : [];
    if (loadedReminders.length === 0) {
      // Setup default reminders for rice and tomato
      loadedReminders = [
        {
          id: 'rem-seed-1',
          userId: currentUser.id,
          cropId: 'tomato',
          cropName: 'Tomato',
          type: 'watering',
          frequencyDays: 3,
          timeOfDay: '08:00',
          lastTriggered: null,
          nextTriggered: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
          active: true
        },
        {
          id: 'rem-seed-2',
          userId: currentUser.id,
          cropId: 'rice',
          cropName: 'Rice',
          type: 'fertilization',
          frequencyDays: 14,
          timeOfDay: '18:00',
          lastTriggered: null,
          nextTriggered: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          active: true
        }
      ];
      localStorage.setItem(keyReminders, JSON.stringify(loadedReminders));
    }
    setReminders(loadedReminders);

    // Load Notifications
    const localNotifications = localStorage.getItem(keyNotifications);
    let loadedNotifications: NotificationItem[] = localNotifications ? JSON.parse(localNotifications) : [];
    if (loadedNotifications.length === 0) {
      loadedNotifications = [
        {
          id: 'notif-seed-1',
          userId: currentUser.id,
          title: 'Welcome to Smart Farming!',
          body: 'Your offline-capable AI crop monitor is fully set up. Check out the crop catalog to plan growth stages.',
          type: 'system',
          read: false,
          createdAt: new Date().toISOString()
        }
      ];
      localStorage.setItem(keyNotifications, JSON.stringify(loadedNotifications));
    }
    setNotifications(loadedNotifications);

  }, [currentUser]);

  // Auth logout helper
  const handleLogout = () => {
    localStorage.removeItem('current_crop_user');
    setCurrentUser(null);
    setHistory([]);
    setReminders([]);
    setNotifications([]);
    setIsNotifOpen(false);
  };

  // State handlers to bubble up database updates
  const handleScanCompleted = (newItem: ScanHistoryItem) => {
    if (!currentUser) return;
    const updated = [newItem, ...history];
    setHistory(updated);
    localStorage.setItem(`crop_history_${currentUser.id}`, JSON.stringify(updated));

    // Also inject notification for the scan
    const title = newItem.healthy ? 'Leaf Scan Completed' : 'Pathogen Infection Detected!';
    const body = newItem.healthy 
      ? `Your ${newItem.cropName} crop leaf was evaluated 100% healthy.`
      : `High probability of ${newItem.diseaseName} spotted in your ${newItem.cropName} crop. Review treatment plan!`;
    
    addNotification(title, body, newItem.healthy ? 'system' : 'warning');
  };

  const handleDeleteHistoryItem = (id: string) => {
    if (!currentUser) return;
    const updated = history.filter(h => h.id !== id);
    setHistory(updated);
    localStorage.setItem(`crop_history_${currentUser.id}`, JSON.stringify(updated));
  };

  const handleAddReminder = (reminder: ReminderSchedule) => {
    if (!currentUser) return;
    const updated = [reminder, ...reminders];
    setReminders(updated);
    localStorage.setItem(`crop_reminders_${currentUser.id}`, JSON.stringify(updated));
  };

  const handleToggleReminder = (id: string) => {
    if (!currentUser) return;
    const updated = reminders.map((rem) => {
      if (rem.id === id) {
        return { ...rem, active: !rem.active };
      }
      return rem;
    });
    setReminders(updated);
    localStorage.setItem(`crop_reminders_${currentUser.id}`, JSON.stringify(updated));
  };

  const handleDeleteReminder = (id: string) => {
    if (!currentUser) return;
    const updated = reminders.filter(r => r.id !== id);
    setReminders(updated);
    localStorage.setItem(`crop_reminders_${currentUser.id}`, JSON.stringify(updated));
  };

  // Notification helpers
  const addNotification = (title: string, body: string, type: 'system' | 'reminder' | 'warning') => {
    if (!currentUser) return;
    const newNotif: NotificationItem = {
      id: Date.now().toString(),
      userId: currentUser.id,
      title,
      body,
      type,
      read: false,
      createdAt: new Date().toISOString()
    };
    const updated = [newNotif, ...notifications];
    setNotifications(updated);
    localStorage.setItem(`crop_notifications_${currentUser.id}`, JSON.stringify(updated));
  };

  const handleMarkNotificationRead = (id: string) => {
    if (!currentUser) return;
    const updated = notifications.map((n) => {
      if (n.id === id) return { ...n, read: true };
      return n;
    });
    setNotifications(updated);
    localStorage.setItem(`crop_notifications_${currentUser.id}`, JSON.stringify(updated));
  };

  const handleMarkAllNotificationsRead = () => {
    if (!currentUser) return;
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    localStorage.setItem(`crop_notifications_${currentUser.id}`, JSON.stringify(updated));
  };

  const handleClearNotifications = () => {
    if (!currentUser) return;
    setNotifications([]);
    localStorage.setItem(`crop_notifications_${currentUser.id}`, JSON.stringify([]));
  };

  if (!currentUser) {
    return <Login onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  const unreadNotifsCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
      
      {/* Top Header Panel */}
      <header className="bg-slate-900/80 border-b border-slate-800 sticky top-0 z-50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-xl flex items-center justify-center shadow shadow-emerald-500/10">
              <Sprout className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <span className="font-bold text-white tracking-tight text-sm block">Crop Health AI</span>
              <span className="text-[10px] text-slate-400 font-medium">Smart Farm Diagnostics</span>
            </div>
          </div>

          {/* Right actions: Online Status, Bell, Profile logout */}
          <div className="flex items-center gap-4">
            
            {/* Online/Offline Status Badge */}
            <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              isOnline 
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
            }`}>
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5" />
                  Online
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5" />
                  Offline Cache active
                </>
              )}
            </div>

            {/* Notification Bell Trigger */}
            <div className="relative">
              <button
                id="header-notif-btn"
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="w-10 h-10 rounded-xl bg-slate-800/60 border border-slate-700/40 hover:border-slate-600/80 hover:text-white flex items-center justify-center relative cursor-pointer"
                title="View notification feed"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 rounded-full text-[9px] font-extrabold text-white flex items-center justify-center animate-pulse">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>

              {/* Notification Center Dropdown panel */}
              <AnimatePresence>
                {isNotifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-80 sm:w-96 z-50 origin-top-right"
                  >
                    <Notifs
                      notifications={notifications}
                      onMarkRead={handleMarkNotificationRead}
                      onMarkAllRead={handleMarkAllNotificationsRead}
                      onClearAll={handleClearNotifications}
                      onClose={() => setIsNotifOpen(false)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile greeting & logout */}
            <div className="flex items-center gap-3 border-l border-slate-800 pl-4">
              <div className="hidden md:block text-right">
                <span className="text-xs font-semibold text-slate-300 block">{currentUser.name}</span>
                <span className="text-[10px] text-slate-500 font-medium block">Owner</span>
              </div>
              <button
                id="header-logout-btn"
                onClick={handleLogout}
                className="w-10 h-10 rounded-xl bg-slate-850 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/20 hover:text-rose-400 flex items-center justify-center transition-all cursor-pointer"
                title="Log out of app"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
            </div>

          </div>

        </div>
      </header>

      {/* Navigation Sub-menu Tabs */}
      <nav className="bg-slate-900 border-b border-slate-850 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex">
          <div className="flex space-x-6 py-3">
            
            <button
              id="tab-scanner-btn"
              onClick={() => { setActiveTab('scanner'); setIsNotifOpen(false); }}
              className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider py-2 px-3 rounded-lg cursor-pointer transition-all ${
                activeTab === 'scanner'
                  ? 'bg-emerald-500 text-slate-950 font-extrabold shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Scan className="w-4.5 h-4.5" />
              Leaf Scanner
            </button>

            <button
              id="tab-catalog-btn"
              onClick={() => { setActiveTab('catalog'); setIsNotifOpen(false); }}
              className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider py-2 px-3 rounded-lg cursor-pointer transition-all ${
                activeTab === 'catalog'
                  ? 'bg-emerald-500 text-slate-950 font-extrabold shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-4.5 h-4.5" />
              Crop Catalog
            </button>

            <button
              id="tab-reports-btn"
              onClick={() => { setActiveTab('reports'); setIsNotifOpen(false); }}
              className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider py-2 px-3 rounded-lg cursor-pointer transition-all ${
                activeTab === 'reports'
                  ? 'bg-emerald-500 text-slate-950 font-extrabold shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart3 className="w-4.5 h-4.5" />
              Evaluation Trends
            </button>

            <button
              id="tab-reminders-btn"
              onClick={() => { setActiveTab('reminders'); setIsNotifOpen(false); }}
              className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider py-2 px-3 rounded-lg cursor-pointer transition-all ${
                activeTab === 'reminders'
                  ? 'bg-emerald-500 text-slate-950 font-extrabold shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CalendarDays className="w-4.5 h-4.5" />
              Scheduler Reminders
            </button>

          </div>
        </div>
      </nav>

      {/* Main Content Pane */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
          >
            {activeTab === 'scanner' && (
              <Scanner
                userId={currentUser.id}
                onScanCompleted={handleScanCompleted}
              />
            )}

            {activeTab === 'catalog' && (
              <Crops />
            )}

            {activeTab === 'reports' && (
              <Stats
                history={history}
                onDeleteItem={handleDeleteHistoryItem}
              />
            )}

            {activeTab === 'reminders' && (
              <Alerts
                userId={currentUser.id}
                reminders={reminders}
                onAddReminder={handleAddReminder}
                onToggleReminder={handleToggleReminder}
                onDeleteReminder={handleDeleteReminder}
                onTriggerNotification={addNotification}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Minimal Footer */}
      <footer className="bg-slate-900 border-t border-slate-850 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between flex-wrap gap-4 text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-1.5">
            <Sprout className="w-4 h-4 text-emerald-500" />
            <span>AI Crop Health Monitoring System — Empowering Smart Agriculture</span>
          </div>
          <div>
            <span>Offline-enabled • High-contrast Slate theme</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
