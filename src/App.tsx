import React, { useState, useEffect } from 'react';
import { 
  Droplet, 
  Moon, 
  Settings, 
  Home, 
  BarChart3, 
  Plus, 
  Minus, 
  Trash2, 
  Heart, 
  Sparkles, 
  Bell,
  Mail,
  Sun,
  Moon as MoonIcon
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

// --- Types ---
interface WaterLog {
  id: string;
  amount: number;
  time: string;
}

interface SleepLog {
  id: string;
  bedtime: string;
  waketime: string;
  quality: number;
  date: string;
}



// --- Utilities ---
const getTodayStr = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD local
const getFormattedTime = (date: Date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const TARGET_EMAIL = 'mayankgarg785mi@gmail.com';

const getDayName = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
};

const getLast7Days = () => {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toLocaleDateString('en-CA'));
  }
  return days;
};

const LuminaSplash = ({ onComplete }: { onComplete: () => void }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = 5000;
    const interval = 50;
    const step = 100 / (duration / interval);
    
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + step;
      });
    }, interval);

    const completeTimer = setTimeout(onComplete, duration);
    return () => {
      clearInterval(timer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-br from-purple-100 via-pink-100 to-blue-100 dark:from-indigo-950 dark:via-purple-950 dark:to-slate-950 flex flex-col items-center justify-center p-6 overflow-hidden">
      <div className="absolute inset-0 overflow-hidden opacity-30 pointer-events-none">
        <div className="absolute top-[10%] left-[20%] animate-float"><Sparkles className="text-purple-400" size={32} /></div>
        <div className="absolute bottom-[15%] right-[25%] animate-float" style={{ animationDelay: '1s' }}><Heart className="text-pink-400" size={40} /></div>
        <div className="absolute top-[40%] right-[10%] animate-float" style={{ animationDelay: '1.5s' }}><Sparkles className="text-blue-400" size={24} /></div>
      </div>
      
      <div className="relative mb-8">
        <div className="w-32 h-32 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-2xl animate-pulse-slow">
          <Sparkles className="text-purple-500" size={64} fill="currentColor" />
        </div>
        <div className="absolute -inset-4 rounded-full border-2 border-dashed border-purple-300 dark:border-purple-700 animate-[spin_10s_linear_infinite]" />
      </div>

      <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2 tracking-tight">
        Lumina
      </h1>
      <p className="text-purple-500/70 font-medium mb-12 italic">Radiate from within...</p>

      <div className="w-full max-w-xs bg-white/50 dark:bg-white/10 h-2 rounded-full overflow-hidden shadow-inner">
        <div 
          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 shadow-[0_0_15px_rgba(139,92,246,0.5)] transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-4 text-xs uppercase tracking-widest text-purple-400/80 font-bold">Initializing your glow</p>
    </div>
  );
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>(() => {
    const saved = localStorage.getItem('lumina_water');
    return saved ? JSON.parse(saved) : [];
  });
  const [sleepLogs, setSleepLogs] = useState<SleepLog[]>(() => {
    const saved = localStorage.getItem('lumina_sleep');
    return saved ? JSON.parse(saved) : [];
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('lumina_dark');
    return saved === 'true';
  });
  
  const dailyGoal = 2500;
  const [reportSentToday, setReportSentToday] = useState(() => {
    const today = new Date().toLocaleDateString('en-CA');
    return localStorage.getItem(`lumina_report_${today}`) === 'true';
  });
  const [showSettings, setShowSettings] = useState(false);

  // Save persistence (When state changes)
  useEffect(() => {
    localStorage.setItem('lumina_water', JSON.stringify(waterLogs));
    localStorage.setItem('lumina_sleep', JSON.stringify(sleepLogs));
    localStorage.setItem('lumina_dark', darkMode.toString());
    
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [waterLogs, sleepLogs, darkMode]);

  // Derived Stats
  const getWeeklyWaterData = () => {
    const last7 = getLast7Days();
    return last7.map(dateStr => {
      const dayLogs = waterLogs.filter(l => new Date(l.time).toLocaleDateString('en-CA') === dateStr);
      const total = dayLogs.reduce((acc, curr) => acc + curr.amount, 0);
      return { name: getDayName(dateStr), val: total };
    });
  };

  const getWeeklySleepData = () => {
    const last7 = getLast7Days();
    return last7.map(dateStr => {
      const log = sleepLogs.find(s => s.date === dateStr);
      return { name: getDayName(dateStr), val: log ? log.quality : 0 };
    });
  };

  const calculateStreak = () => {
    let streak = 0;
    const today = new Date();
    
    // Check back from today
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toLocaleDateString('en-CA');
      
      const hasWater = waterLogs.some(l => new Date(l.time).toLocaleDateString('en-CA') === dateStr);
      const hasSleep = sleepLogs.some(s => s.date === dateStr);
      
      if (hasWater || hasSleep) {
        streak++;
      } else if (i > 0) {
        // Break streak only if not "today" (today might not have data yet)
        break;
      }
    }
    return streak;
  };

  // Automated Report logic (9 PM)
  useEffect(() => {
    if (!loading && !reportSentToday) {
      const now = new Date();
      if (now.getHours() >= 21) {
        sendReport();
      }
    }
  }, [loading, reportSentToday]);

  const addWater = (amount: number) => {
    const now = new Date();
    const newLog: WaterLog = {
      id: Date.now().toString(),
      amount,
      time: now.toISOString() // Keep UTC for consistency
    };
    setWaterLogs([newLog, ...waterLogs]);
  };

  const removeWater = (id: string) => {
    setWaterLogs(waterLogs.filter(log => log.id !== id));
  };

  const isToday = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-CA') === getTodayStr();
  };

  const resetWater = () => {
    if (confirm("Reset today's water intake?")) {
      setWaterLogs(waterLogs.filter(log => !isToday(log.time)));
    }
  };

  const saveSleep = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const date = getTodayStr();
    const newSleep: SleepLog = {
      id: Date.now().toString(),
      bedtime: formData.get('bedtime') as string,
      waketime: formData.get('waketime') as string,
      quality: Number(formData.get('quality')),
      date: date
    };
    // Keep history but update today if already exists
    setSleepLogs([newSleep, ...sleepLogs.filter(s => s.date !== date)]);
    e.currentTarget.reset();
    alert("Sleep logged successfully! 😴");
  };

  const sendReport = () => {
    const todayStr = getTodayStr();
    const todayWater = waterLogs
      .filter(l => isToday(l.time))
      .reduce((acc, curr) => acc + curr.amount, 0);
    const todaySleep = sleepLogs.find(s => s.date === todayStr);

    const body = `
🌸 Daily Wellness Report for ${todayStr} 🌸

💧 Water Intake: ${todayWater}ml / ${dailyGoal}ml (${Math.round((todayWater/dailyGoal)*100)}%)
😴 Sleep Quality: ${todaySleep ? `${todaySleep.quality}/5` : 'Not logged'}
⏰ Rest: ${todaySleep ? `${todaySleep.bedtime} to ${todaySleep.waketime}` : 'N/A'}

Keep going, princess! ✨
    `.trim();

    window.location.href = `mailto:${TARGET_EMAIL}?subject=Daily Wellness Report - ${todayStr}&body=${encodeURIComponent(body)}`;
    setReportSentToday(true);
    localStorage.setItem(`lumina_report_${todayStr}`, 'true');
  };

  const getTodayWater = () => {
    return waterLogs
      .filter(l => isToday(l.time))
      .reduce((acc, curr) => acc + curr.amount, 0);
  };

  if (loading) return <LuminaSplash onComplete={() => setLoading(false)} />;

  return (
    <div className="min-h-screen pb-24 transition-colors duration-500">
      {/* Header */}
      <header className="px-6 pt-12 pb-6 flex justify-between items-end sticky top-0 bg-background/80 backdrop-blur-md z-40">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Lumina</h1>
          <p className="text-purple-500 dark:text-purple-400 font-medium text-sm flex items-center gap-1">
            Hello, Princess <Heart size={14} className="fill-purple-500" />
          </p>
        </div>
        <button 
          onClick={() => setShowSettings(true)}
          className="w-12 h-12 rounded-2xl glass flex items-center justify-center text-purple-600 dark:text-purple-300 shadow-sm active:scale-95 transition-transform"
        >
          <Settings size={24} />
        </button>
      </header>

      <main className="px-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {activeTab === 'home' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-purple-500/20 relative overflow-hidden group">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700" />
              <div className="relative z-10">
                <p className="text-white/80 font-medium mb-1">Current Streak</p>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-5xl font-bold tracking-tighter">{calculateStreak()} Days</span>
                  {calculateStreak() > 0 && (
                    <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest backdrop-blur-sm">
                      {calculateStreak() > 3 ? '🔥 Hot' : '✨ Glow'}
                    </div>
                  )}
                </div>
                <p className="text-sm text-white/90 leading-relaxed italic max-w-[80%]">
                  {calculateStreak() === 0 
                    ? "Start your journey today, princess! ✨" 
                    : "You are doing amazing, keep shining like the star you are!"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="card-cute glass flex flex-col justify-between h-40">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-500">
                  <Droplet size={20} fill="currentColor" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground/50">Water</p>
                  <p className="text-2xl font-bold text-foreground">{Math.round((getTodayWater()/dailyGoal)*100)}%</p>
                </div>
              </div>
              <div className="card-cute glass flex flex-col justify-between h-40">
                <div className="w-10 h-10 rounded-2xl bg-pink-100 dark:bg-pink-900/40 flex items-center justify-center text-pink-500">
                  <Moon size={20} fill="currentColor" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground/50">Sleep</p>
                  <p className="text-2xl font-bold text-foreground">
                    {sleepLogs.find(s => s.date === getTodayStr())?.quality || '--'}/5
                  </p>
                </div>
              </div>
            </div>

            <div className="card-cute glass">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-lg">Weekly Hydration</h3>
                <BarChart3 size={18} className="text-purple-500" />
              </div>
              <div className="h-48 w-full">
                {waterLogs.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-foreground/20 italic text-sm">
                    <Droplet className="mb-2" size={24} />
                    <span>Log water to see trends</span>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={getWeeklyWaterData()}>
                      <defs>
                        <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Area 
                        type="monotone" 
                        dataKey="val" 
                        stroke="#8b5cf6" 
                        strokeWidth={3} 
                        fillOpacity={1} 
                        fill="url(#colorVal)" 
                      />
                      <XAxis dataKey="name" hide />
                      <Tooltip 
                        contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'water' && (
          <div className="space-y-8 pb-10">
            <div className="flex flex-col items-center py-10">
              <div className="relative w-64 h-64 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="128"
                    cy="128"
                    r="110"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    className="text-purple-100 dark:text-slate-800"
                  />
                  <circle
                    cx="128"
                    cy="128"
                    r="110"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    strokeDasharray={691}
                    strokeDashoffset={691 - (691 * Math.min(getTodayWater() / dailyGoal, 1))}
                    strokeLinecap="round"
                    className="text-purple-500 transition-all duration-1000 ease-out shadow-lg"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-full mb-2">
                    <Droplet size={32} className="text-purple-500" fill="currentColor" />
                  </div>
                  <span className="text-4xl font-black text-foreground">{getTodayWater()}</span>
                  <span className="text-foreground/40 font-bold uppercase tracking-widest text-xs">of {dailyGoal}ml</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[150, 250, 500].map(amt => (
                <button
                  key={amt}
                  onClick={() => addWater(amt)}
                  className="card-cute glass flex flex-col items-center gap-2 hover:scale-105 active:scale-95 group"
                >
                  <Plus size={20} className="text-purple-500 group-hover:rotate-90 transition-transform" />
                  <span className="font-bold">{amt}ml</span>
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg">Today's History</h3>
                <button 
                  onClick={resetWater}
                  className="text-xs font-bold text-red-400 uppercase tracking-widest"
                >
                  Reset All
                </button>
              </div>
              <div className="space-y-3">
                {waterLogs.filter(l => isToday(l.time)).length === 0 ? (
                  <div className="text-center py-10 text-foreground/30 italic">No water logged today yet ✨</div>
                ) : (
                  waterLogs
                    .filter(l => isToday(l.time))
                    .map(log => (
                      <div key={log.id} className="glass rounded-[1.5rem] p-4 flex justify-between items-center group">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-500">
                            <Droplet size={14} fill="currentColor" />
                          </div>
                          <div>
                            <p className="font-bold">{log.amount}ml</p>
                            <p className="text-[10px] text-foreground/40 font-medium">{getFormattedTime(new Date(log.time))}</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => removeWater(log.id)}
                          className="opacity-0 group-hover:opacity-100 p-2 text-red-400 transition-opacity"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sleep' && (
          <div className="space-y-8">
            <div className="card-cute glass bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-200/50">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl text-indigo-500">
                  <MoonIcon size={24} fill="currentColor" />
                </div>
                <div>
                  <h3 className="font-bold text-xl">Log Your Night</h3>
                  <p className="text-xs text-foreground/50 font-medium">Capture your beauty sleep ✨</p>
                </div>
              </div>

              <form onSubmit={saveSleep} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-foreground/40 ml-1">Bedtime</label>
                    <input 
                      required
                      name="bedtime"
                      type="time" 
                      className="w-full bg-white/50 dark:bg-slate-800/50 rounded-2xl p-4 border border-purple-200 dark:border-purple-800 outline-none focus:ring-2 ring-purple-400" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-foreground/40 ml-1">Wake up</label>
                    <input 
                      required
                      name="waketime"
                      type="time" 
                      className="w-full bg-white/50 dark:bg-slate-800/50 rounded-2xl p-4 border border-purple-200 dark:border-purple-800 outline-none focus:ring-2 ring-purple-400" 
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-widest text-foreground/40 ml-1">Quality (1-5)</label>
                  <div className="flex justify-between items-center gap-2">
                    {[1, 2, 3, 4, 5].map(num => (
                      <label key={num} className="flex-1 cursor-pointer group">
                        <input required type="radio" name="quality" value={num} className="sr-only peer" />
                        <div className="h-14 rounded-2xl border-2 border-purple-100 dark:border-slate-800 flex items-center justify-center font-bold text-foreground/30 peer-checked:bg-purple-500 peer-checked:border-purple-500 peer-checked:text-white transition-all duration-200 shadow-sm">
                          {num}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-[1.5rem] py-5 font-bold shadow-lg shadow-indigo-500/30 active:scale-[0.98] transition-all"
                >
                  Save Sleep Record
                </button>
              </form>
            </div>

            <div className="space-y-4 pb-10">
              <h3 className="font-bold text-lg px-2">Recent Sleep</h3>
              <div className="space-y-3">
                {sleepLogs.length === 0 ? (
                  <div className="text-center py-10 text-foreground/30 italic">No records found yet 😴</div>
                ) : (
                  sleepLogs.map(log => (
                    <div key={log.id} className="card-cute glass flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-500 font-bold text-sm">
                          {log.quality}
                        </div>
                        <div>
                          <p className="font-bold text-sm">{new Date(log.date).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}</p>
                          <p className="text-[11px] text-foreground/50 font-medium">{log.bedtime} - {log.waketime}</p>
                        </div>
                      </div>
                      <Sparkles size={16} className="text-indigo-400" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-6 pb-10">
            <div className="card-cute glass">
              <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
                <Droplet size={20} className="text-blue-500" fill="currentColor" /> Hydration Trend
              </h3>
              <div className="h-64 w-full">
                {waterLogs.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-foreground/20 italic">
                    No hydration data yet 💧
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={getWeeklyWaterData()}>
                      <defs>
                        <linearGradient id="colorWater" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="val" stroke="#3b82f6" strokeWidth={4} fill="url(#colorWater)" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                      <Tooltip cursor={{ stroke: '#3b82f6', strokeWidth: 2 }} contentStyle={{ borderRadius: '1rem', border: 'none' }} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="card-cute glass">
              <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
                <MoonIcon size={20} className="text-indigo-500" fill="currentColor" /> Sleep Quality
              </h3>
              <div className="h-64 w-full">
                {sleepLogs.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-foreground/20 italic">
                    No sleep records yet 😴
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={getWeeklySleepData()}>
                      <defs>
                        <linearGradient id="colorSleep" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Area type="step" dataKey="val" stroke="#8b5cf6" strokeWidth={4} fill="url(#colorSleep)" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                      <YAxis hide domain={[0, 5]} />
                      <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none' }} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center px-4 pb-10">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowSettings(false)} />
          <div className="w-full max-w-sm glass rounded-[3rem] p-8 space-y-8 animate-in slide-in-from-bottom-20 duration-500 z-10">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-black">Settings</h2>
              <button onClick={() => setShowSettings(false)} className="w-10 h-10 rounded-full bg-foreground/5 flex items-center justify-center">
                <Minus size={20} />
              </button>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600">
                    {darkMode ? <MoonIcon size={20} /> : <Sun size={20} />}
                  </div>
                  <div>
                    <p className="font-bold">Dark Mode</p>
                    <p className="text-[10px] uppercase font-bold text-foreground/30 tracking-widest">Aesthetic Theme</p>
                  </div>
                </div>
                <button 
                  onClick={() => setDarkMode(!darkMode)}
                  className={`w-14 h-8 rounded-full transition-colors relative ${darkMode ? 'bg-purple-500' : 'bg-slate-200'}`}
                >
                  <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-all ${darkMode ? 'right-1' : 'left-1'}`} />
                </button>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                    <Bell size={20} />
                  </div>
                  <div>
                    <p className="font-bold">Reminders</p>
                    <p className="text-[10px] uppercase font-bold text-foreground/30 tracking-widest">Every 2 Hours</p>
                  </div>
                </div>
                <div className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">Active</div>
              </div>

              <div className="pt-4">
                <button 
                  onClick={sendReport}
                  className="w-full card-cute glass border-purple-200/50 flex items-center justify-center gap-3 hover:bg-purple-500 hover:text-white transition-all group"
                >
                  <Mail size={20} className="group-hover:animate-bounce" />
                  <span className="font-bold">{reportSentToday ? '✅ Report Sent' : 'Send Daily Report'}</span>
                </button>
                <p className="text-center text-[10px] mt-3 font-bold text-foreground/30 uppercase tracking-widest">
                  To: {TARGET_EMAIL}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="fixed bottom-6 left-6 right-6 h-20 glass rounded-[2.5rem] flex items-center justify-around px-4 z-50 shadow-2xl">
        {[
          { id: 'home', icon: Home, label: 'Home' },
          { id: 'water', icon: Droplet, label: 'Water' },
          { id: 'sleep', icon: Moon, label: 'Sleep' },
          { id: 'stats', icon: BarChart3, label: 'Stats' },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 relative ${activeTab === item.id ? 'text-purple-600 dark:text-purple-400 scale-110' : 'text-foreground/30 hover:text-foreground/50'}`}
          >
            <item.icon size={24} fill={activeTab === item.id ? 'currentColor' : 'none'} strokeWidth={activeTab === item.id ? 2.5 : 2} />
            <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
            {activeTab === item.id && (
              <div className="absolute -top-12 w-1 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_#8b5cf6]" />
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}
