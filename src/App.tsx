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
  Sun,
  Moon as MoonIcon,
  Send,
  Link as LinkIcon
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
const getTodayStr = () => new Date().toLocaleDateString('en-CA');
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

// --- Splash Screen ---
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

// --- Main App ---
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
  const [webhookUrl, setWebhookUrl] = useState<string>(() => {
    return localStorage.getItem('lumina_webhook') || '';
  });
  
  const dailyGoal = 2500;
  const [reportSentToday, setReportSentToday] = useState(() => {
    const today = getTodayStr();
    return localStorage.getItem(`lumina_report_${today}`) === 'true';
  });
  const [showSettings, setShowSettings] = useState(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('lumina_water', JSON.stringify(waterLogs));
    localStorage.setItem('lumina_sleep', JSON.stringify(sleepLogs));
    localStorage.setItem('lumina_dark', darkMode.toString());
    localStorage.setItem('lumina_webhook', webhookUrl);
    
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [waterLogs, sleepLogs, darkMode, webhookUrl]);

  // Derived Stats
  const getTodayWater = () => waterLogs.filter(l => isToday(l.time)).reduce((acc, curr) => acc + curr.amount, 0);
  
  const isToday = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-CA') === getTodayStr();
    } catch {
      return false;
    }
  };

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
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toLocaleDateString('en-CA');
      const hasWater = waterLogs.some(l => new Date(l.time).toLocaleDateString('en-CA') === dateStr);
      const hasSleep = sleepLogs.some(s => s.date === dateStr);
      if (hasWater || hasSleep) streak++;
      else if (i > 0) break;
    }
    return streak;
  };

  // Automated Reporting (Silent if Webhook exists)
  useEffect(() => {
    if (!loading && !reportSentToday) {
      const now = new Date();
      if (now.getHours() >= 21) {
        sendReport(true); // Silent attempt
      }
    }
  }, [loading, reportSentToday]);

  const sendReport = async (silent: boolean = false) => {
    const todayStr = getTodayStr();
    const todayWater = getTodayWater();
    const todaySleep = sleepLogs.find(s => s.date === todayStr);

    const reportContent = `
🌸 *Lumina Daily Report* 🌸
📅 Date: ${todayStr}

💧 *Water Intake:*
• Total: ${todayWater}ml / ${dailyGoal}ml (${Math.round((todayWater/dailyGoal)*100)}%)
• Status: ${todayWater >= dailyGoal ? "Goal Reached! 👑" : "Progressing ✨"}

😴 *Sleep tracking:*
• Quality: ${todaySleep ? "⭐".repeat(todaySleep.quality) : 'Not logged'}
• Time: ${todaySleep ? `${todaySleep.bedtime} to ${todaySleep.waketime}` : 'N/A'}

✨ *Keep shining, Princess!* ✨
    `.trim();

    // Try Webhook (Silent)
    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            content: reportContent,
            username: "Lumina Wellness",
            avatar_url: "https://emojicdn.elk.sh/🌸"
          })
        });
        setReportSentToday(true);
        localStorage.setItem(`lumina_report_${todayStr}`, 'true');
        return;
      } catch (error) {
        console.error("Silent send failed:", error);
      }
    }

    // Fallback to Email if not silent or webhook failed
    if (!silent) {
      window.location.href = `mailto:${TARGET_EMAIL}?subject=Lumina Report - ${todayStr}&body=${encodeURIComponent(reportContent)}`;
      setReportSentToday(true);
      localStorage.setItem(`lumina_report_${todayStr}`, 'true');
    }
  };

  const addWater = (amount: number) => {
    setWaterLogs([{ id: Date.now().toString(), amount, time: new Date().toISOString() }, ...waterLogs]);
  };

  const resetWater = () => {
    if (confirm("Reset today's water progress?")) {
      setWaterLogs(waterLogs.filter(l => !isToday(l.time)));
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
    setSleepLogs([newSleep, ...sleepLogs.filter(s => s.date !== date)]);
    alert("Sleep logged! Sweet dreams ✨");
  };

  if (loading) return <LuminaSplash onComplete={() => setLoading(false)} />;

  return (
    <div className="min-h-screen pb-24 transition-colors duration-500 bg-background">
      {/* Top Header */}
      <header className="px-6 pt-12 pb-6 flex justify-between items-end sticky top-0 bg-background/80 backdrop-blur-md z-40">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Lumina</h1>
          <p className="text-purple-500 dark:text-purple-400 font-bold text-xs flex items-center gap-1 uppercase tracking-widest">
            Princess Mode <Heart size={12} className="fill-purple-500" />
          </p>
        </div>
        <button 
          onClick={() => setShowSettings(true)}
          className="w-12 h-12 rounded-2xl glass flex items-center justify-center text-purple-600 dark:text-purple-300 shadow-sm active:scale-95 transition-transform"
        >
          <Settings size={22} />
        </button>
      </header>

      {/* Main Content */}
      <main className="px-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {activeTab === 'home' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-purple-500 via-pink-500 to-rose-400 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-purple-500/20 relative overflow-hidden group">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
              <div className="relative z-10">
                <p className="text-white/80 font-bold text-xs uppercase tracking-widest mb-1">Glow Streak</p>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-5xl font-black tracking-tighter">{calculateStreak()} Days</span>
                  <div className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-sm">
                    {calculateStreak() > 5 ? 'Legendary ✨' : 'Glowing 🌸'}
                  </div>
                </div>
                <p className="text-sm text-white/90 leading-relaxed font-medium italic">
                  "You radiate beauty from within. Keep taking care of yourself, princess."
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="card-cute glass flex flex-col justify-between h-40 border-blue-100 dark:border-blue-900/30">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-500">
                  <Droplet size={20} fill="currentColor" />
                </div>
                <div>
                  <p className="text-xs font-black text-foreground/30 uppercase tracking-widest">Hydration</p>
                  <p className="text-2xl font-black text-foreground">{Math.round((getTodayWater()/dailyGoal)*100)}%</p>
                </div>
              </div>
              <div className="card-cute glass flex flex-col justify-between h-40 border-pink-100 dark:border-pink-900/30">
                <div className="w-10 h-10 rounded-2xl bg-pink-100 dark:bg-pink-900/40 flex items-center justify-center text-pink-500">
                  <Moon size={20} fill="currentColor" />
                </div>
                <div>
                  <p className="text-xs font-black text-foreground/30 uppercase tracking-widest">Sleep Qual</p>
                  <p className="text-2xl font-black text-foreground">
                    {sleepLogs.find(s => s.date === getTodayStr())?.quality || '--'}/5
                  </p>
                </div>
              </div>
            </div>

            <div className="card-cute glass">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black text-sm uppercase tracking-widest text-foreground/40">Weekly Trend</h3>
                <BarChart3 size={18} className="text-purple-500" />
              </div>
              <div className="h-48 w-full">
                {waterLogs.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-foreground/20 italic text-sm">
                    <span>Log your first drop to see stats ✨</span>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={getWeeklyWaterData()}>
                      <defs>
                        <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="val" stroke="#a855f7" strokeWidth={4} fill="url(#colorVal)" />
                      <XAxis dataKey="name" hide />
                      <Tooltip contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)', fontWeight: 'bold' }} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'water' && (
          <div className="space-y-8 pb-10">
            <div className="flex flex-col items-center py-6">
              <div className="relative w-64 h-64 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="128" cy="128" r="110" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-purple-100 dark:text-slate-800" />
                  <circle cx="128" cy="128" r="110" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray={691} strokeDashoffset={691 - (691 * Math.min(getTodayWater() / dailyGoal, 1))} strokeLinecap="round" className="text-purple-500 transition-all duration-1000 ease-out" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-full mb-2 animate-bounce-slow">
                    <Droplet size={32} className="text-purple-500" fill="currentColor" />
                  </div>
                  <span className="text-5xl font-black text-foreground tracking-tighter">{getTodayWater()}</span>
                  <span className="text-foreground/40 font-black uppercase tracking-widest text-[10px]">Goal: {dailyGoal}ml</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[150, 250, 500].map(amt => (
                <button key={amt} onClick={() => addWater(amt)} className="card-cute glass flex flex-col items-center gap-2 active:scale-90 transition-transform group">
                  <Plus size={20} className="text-purple-500" />
                  <span className="font-black text-sm">{amt}ml</span>
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center px-2">
                <h3 className="font-black text-xs uppercase tracking-widest text-foreground/40">Today's Logs</h3>
                <button onClick={resetWater} className="text-[10px] font-black text-rose-500 uppercase tracking-widest bg-rose-50 dark:bg-rose-950/30 px-3 py-1 rounded-full">Reset</button>
              </div>
              <div className="space-y-3">
                {waterLogs.filter(l => isToday(l.time)).length === 0 ? (
                  <div className="text-center py-10 text-foreground/20 italic text-sm">Drink some water, princess! 💧</div>
                ) : (
                  waterLogs.filter(l => isToday(l.time)).map(log => (
                    <div key={log.id} className="glass rounded-[1.5rem] p-4 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-500">
                          <Droplet size={14} fill="currentColor" />
                        </div>
                        <div>
                          <p className="font-black text-sm">{log.amount}ml</p>
                          <p className="text-[10px] text-foreground/40 font-bold">{getFormattedTime(new Date(log.time))}</p>
                        </div>
                      </div>
                      <button onClick={() => setWaterLogs(waterLogs.filter(l => l.id !== log.id))} className="p-2 text-rose-400"><Trash2 size={16} /></button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sleep' && (
          <div className="space-y-8">
            <div className="card-cute glass bg-gradient-to-br from-indigo-500/5 to-purple-500/5">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl text-indigo-500"><MoonIcon size={24} fill="currentColor" /></div>
                <div>
                  <h3 className="font-black text-lg">Sleep Log</h3>
                  <p className="text-[10px] text-foreground/40 font-black uppercase tracking-widest">Restore your energy</p>
                </div>
              </div>

              <form onSubmit={saveSleep} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-1">Bedtime</label>
                    <input required name="bedtime" type="time" className="w-full bg-background/50 rounded-2xl p-4 border border-indigo-100 dark:border-indigo-900/50 outline-none focus:ring-2 ring-indigo-400 font-bold" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-1">Wake up</label>
                    <input required name="waketime" type="time" className="w-full bg-background/50 rounded-2xl p-4 border border-indigo-100 dark:border-indigo-900/50 outline-none focus:ring-2 ring-indigo-400 font-bold" />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-1 text-center block">Morning Quality</label>
                  <div className="flex justify-between items-center gap-2">
                    {[1, 2, 3, 4, 5].map(num => (
                      <label key={num} className="flex-1 cursor-pointer">
                        <input required type="radio" name="quality" value={num} className="sr-only peer" />
                        <div className="h-12 rounded-2xl border-2 border-indigo-50 dark:border-slate-800 flex items-center justify-center font-black text-foreground/20 peer-checked:bg-indigo-500 peer-checked:border-indigo-500 peer-checked:text-white transition-all shadow-sm">
                          {num}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <button type="submit" className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-[1.5rem] py-5 font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 active:scale-95 transition-all">Save Sleep ✨</button>
              </form>
            </div>

            <div className="space-y-4 pb-10">
              <h3 className="font-black text-xs uppercase tracking-widest text-foreground/40 px-2">Recent Nights</h3>
              <div className="space-y-3">
                {sleepLogs.length === 0 ? (
                  <div className="text-center py-10 text-foreground/20 italic text-sm">No records yet 😴</div>
                ) : (
                  sleepLogs.map(log => (
                    <div key={log.id} className="card-cute glass flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-500 font-black text-xs">{log.quality}</div>
                        <div>
                          <p className="font-black text-sm">{new Date(log.date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                          <p className="text-[10px] text-foreground/40 font-bold uppercase">{log.bedtime} - {log.waketime}</p>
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
              <h3 className="font-black text-sm uppercase tracking-widest text-foreground/40 mb-6 flex items-center gap-2">
                <Droplet size={16} className="text-blue-500" fill="currentColor" /> Hydration Trend
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={getWeeklyWaterData()}>
                    <Area type="monotone" dataKey="val" stroke="#3b82f6" strokeWidth={4} fill="#3b82f6" fillOpacity={0.1} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                    <Tooltip contentStyle={{ borderRadius: '1.5rem', border: 'none', fontWeight: 'bold' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="card-cute glass">
              <h3 className="font-black text-sm uppercase tracking-widest text-foreground/40 mb-6 flex items-center gap-2">
                <MoonIcon size={16} className="text-purple-500" fill="currentColor" /> Sleep Quality
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={getWeeklySleepData()}>
                    <Area type="step" dataKey="val" stroke="#a855f7" strokeWidth={4} fill="#a855f7" fillOpacity={0.1} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                    <YAxis hide domain={[0, 5]} />
                    <Tooltip contentStyle={{ borderRadius: '1.5rem', border: 'none', fontWeight: 'bold' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center px-4 pb-10">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-md animate-fade-in" onClick={() => setShowSettings(false)} />
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-[3rem] p-8 space-y-8 animate-in slide-in-from-bottom-20 duration-500 z-10 shadow-2xl overflow-y-auto max-h-[85vh]">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-black tracking-tight">Settings</h2>
              <button onClick={() => setShowSettings(false)} className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center"><Minus size={20} /></button>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between items-center p-4 rounded-3xl bg-slate-50 dark:bg-slate-800/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600">
                    {darkMode ? <MoonIcon size={20} /> : <Sun size={20} />}
                  </div>
                  <div>
                    <p className="font-black text-sm uppercase tracking-tight">Appearance</p>
                    <p className="text-[10px] uppercase font-black text-foreground/30 tracking-widest">{darkMode ? 'Dark' : 'Light'} Mode</p>
                  </div>
                </div>
                <button onClick={() => setDarkMode(!darkMode)} className={`w-14 h-8 rounded-full transition-colors relative ${darkMode ? 'bg-purple-500' : 'bg-slate-200 dark:bg-slate-700'}`}>
                  <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-all ${darkMode ? 'right-1' : 'left-1'}`} />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-1 flex items-center gap-1">
                  <LinkIcon size={12} /> Auto-Report Webhook (Optional)
                </label>
                <input 
                  type="text" 
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder="Paste Discord/Telegram URL" 
                  className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 outline-none focus:ring-2 ring-purple-400 text-xs font-bold" 
                />
                <p className="text-[9px] text-foreground/30 font-bold px-1">Adding a Webhook makes reports silent & automatic!</p>
              </div>

              <div className="pt-4 space-y-3">
                <button onClick={() => sendReport(false)} className="w-full card-cute glass border-purple-200/50 flex items-center justify-center gap-3 active:scale-95 transition-all py-5">
                  <Send size={18} className="text-purple-500" />
                  <span className="font-black text-sm uppercase tracking-widest">{reportSentToday ? '✅ Report Sent' : 'Send Manual Report'}</span>
                </button>
                <p className="text-center text-[9px] font-black text-foreground/20 uppercase tracking-widest">Reports to: {TARGET_EMAIL}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="fixed bottom-6 left-6 right-6 h-20 glass rounded-[2.5rem] flex items-center justify-around px-4 z-50 shadow-2xl border-white/50 dark:border-white/5">
        {[
          { id: 'home', icon: Home, label: 'Home' },
          { id: 'water', icon: Droplet, label: 'Water' },
          { id: 'sleep', icon: Moon, label: 'Sleep' },
          { id: 'stats', icon: BarChart3, label: 'Stats' },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 ${activeTab === item.id ? 'text-purple-600 dark:text-purple-400 scale-110' : 'text-foreground/20 hover:text-foreground/40'}`}
          >
            <item.icon size={24} fill={activeTab === item.id ? 'currentColor' : 'none'} strokeWidth={3} />
            <span className="text-[9px] font-black uppercase tracking-widest">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
