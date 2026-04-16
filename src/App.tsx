import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  BarChart3, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  ChevronRight,
  User as UserIcon,
  Bell,
  LogIn,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Toaster } from '@/components/ui/sonner';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { api } from './lib/api';
import { SKPManager } from './components/SKPManager';
import { ActivityLog } from './components/ActivityLog';
import { ReportGenerator } from './components/ReportGenerator';
import { AdminDashboard } from './components/AdminDashboard';
import { ApprovalManager } from './components/ApprovalManager';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { formatDistanceToNow } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

// Dashboard Component
const Dashboard = ({ user }: { user: any }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className="space-y-6"
  >
    <div className="flex items-center justify-between">
      <motion.h2 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
        className="text-3xl font-bold tracking-tight text-slate-900"
      >
        Selamat Datang, {user.name}
      </motion.h2>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Button className="bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 hover:shadow-lg hover:shadow-emerald-600/30 transition-all rounded-full px-6">
          <PlusCircle className="mr-2 h-4 w-4" />
          Catat Aktivitas
        </Button>
      </motion.div>
    </div>

    {/* Petunjuk Penggunaan */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="bg-gradient-to-br from-emerald-50/80 to-teal-50/50 border-emerald-100/60 overflow-hidden relative shadow-sm">
        <div className="absolute -top-12 -right-12 opacity-[0.03] text-emerald-900">
          <AlertCircle className="w-64 h-64" />
        </div>
        <CardHeader>
          <CardTitle className="text-emerald-800 flex items-center gap-2 relative z-10">
            <AlertCircle className="h-5 w-5 text-emerald-600" />
            Petunjuk Penggunaan Aplikasi LANCAR
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3 relative z-10">
          {[
            { step: 1, title: "Upload SKP", desc: "Masuk ke menu Manajemen SKP, tempelkan RHK Anda, dan biarkan AI mendeteksi poin IK & SK." },
            { step: 2, title: "Catat Aktivitas", desc: "Setelah SKP disetujui, catat pekerjaan harian Anda dengan memilih poin SK yang relevan." },
            { step: 3, title: "Cetak Laporan", desc: "Gunakan menu Laporan Bulanan untuk mengunduh atau mencetak rekap kinerja bulanan Anda." }
          ].map((item) => (
            <motion.div 
              key={item.step}
              whileHover={{ y: -4, boxShadow: "0 10px 30px -10px rgba(16, 185, 129, 0.15)" }}
              className="bg-white/80 backdrop-blur-sm p-5 rounded-xl shadow-sm border border-emerald-100/50 transition-all duration-300"
            >
              <div className="h-10 w-10 bg-gradient-to-br from-emerald-400 to-teal-500 text-white rounded-full flex items-center justify-center font-bold mb-3 shadow-md shadow-emerald-500/20">
                {item.step}
              </div>
              <h4 className="font-semibold text-slate-800 mb-2">{item.title}</h4>
              <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </CardContent>
      </Card>
    </motion.div>
    
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[
        { title: "Total Aktivitas", value: "24", desc: "+4 dari minggu lalu", icon: FileText, color: "text-blue-500", bg: "bg-blue-50 border-blue-100" },
        { title: "SKP Aktif", value: "2024", desc: "Tahun Berjalan", icon: BarChart3, color: "text-emerald-500", bg: "bg-emerald-50 border-emerald-100" },
        { title: "Poin RHK", value: "12", desc: "8 IK, 4 SK", icon: LayoutDashboard, color: "text-amber-500", bg: "bg-amber-50 border-amber-100" },
        { title: "Status Laporan", value: "Draft", desc: "Bulan April", icon: Bell, color: "text-rose-500", bg: "bg-rose-50 border-rose-100" },
      ].map((stat, i) => (
        <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + (i * 0.1) }}
        >
          <Card className="hover:shadow-lg transition-all duration-300 hover:border-slate-300 group h-full overflow-hidden relative">
            <div className={cn("absolute inset-0 bg-gradient-to-br from-transparent to-white/50 opacity-0 group-hover:opacity-100 transition-opacity", stat.bg)}></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-slate-600">{stat.title}</CardTitle>
              <div className={cn("p-2 rounded-lg transition-all duration-300 group-hover:scale-110 border", stat.bg)}>
                <stat.icon className={cn("h-4 w-4", stat.color)} />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-slate-800">{stat.value}</div>
              <p className="text-xs text-slate-500 mt-1 font-medium">{stat.desc}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  </motion.div>
);

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<string>('pegawai');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [nip, setNip] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  
  // Notifications state
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const data = await api.getMe();
        if (data) {
          setUser(data);
          setUserRole(data.role);
          fetchNotifications();
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const fetchNotifications = async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      await api.markNotificationRead(id);
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: 1 } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const data = await api.login(nip, password);
      setUser(data.user);
      setUserRole(data.user.role);
      setIsLoginOpen(false);
      setNip('');
      setPassword('');
      fetchNotifications();
    } catch (err: any) {
      setLoginError(err.message || 'Login gagal');
    }
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Animated Background Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.25, 0.15], x: [0, 60, 0], y: [0, -60, 0] }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-emerald-600/30 blur-[100px]"
          />
          <motion.div 
            animate={{ scale: [1, 1.3, 1], opacity: [0.1, 0.2, 0.1], x: [0, -70, 0], y: [0, 70, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute bottom-[-10%] right-[-10%] w-[800px] h-[800px] rounded-full bg-teal-600/20 blur-[120px]"
          />
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none"></div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, staggerChildren: 0.15 }}
          className="z-10 w-full max-w-4xl px-4 flex flex-col items-center text-center"
        >
          {/* Logo */}
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 150, damping: 20 }}
            className="mb-8 relative"
          >
            <div className="absolute inset-0 bg-white/20 blur-2xl rounded-full scale-[1.8] opacity-50"></div>
            <img 
              src="/kemenagbaru.png" 
              alt="Logo Kemenag" 
              className="h-36 w-auto drop-shadow-[0_20px_35px_rgba(0,0,0,0.5)] relative z-10"
            />
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-4xl md:text-7xl font-extrabold text-white mb-4 tracking-tight"
          >
            Sistem Pencatatan Kinerja <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-300 italic">LANCAR</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-slate-300 text-lg md:text-xl mb-12 max-w-2xl font-light"
          >
            Kantor Kementerian Agama Kab. Kulon Progo <br />
            Tahun <span className="text-emerald-400 font-semibold">2026</span>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button 
              onClick={() => setIsLoginOpen(true)}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md font-bold px-12 py-8 text-xl rounded-full shadow-2xl transition-all group overflow-hidden relative"
            >
              <div className="absolute inset-0 w-1/4 h-full bg-white/20 skew-x-[-20deg] group-hover:translate-x-[400%] transition-transform duration-700 ease-out"></div>
              <LogIn className="mr-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
              <span className="relative z-10">MASUK SEKARANG</span>
            </Button>
          </motion.div>

          <Dialog open={isLoginOpen} onOpenChange={setIsLoginOpen}>
            <DialogContent className="sm:max-w-[425px] bg-slate-900/80 backdrop-blur-2xl border-white/10 shadow-2xl text-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-white text-center tracking-tight">Login Pegawai</DialogTitle>
                <DialogDescription className="text-center text-slate-400">
                  Masukkan NIP dan Password Anda untuk melanjutkan
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleLogin} className="space-y-5 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Nomor Induk Pegawai</label>
                  <Input 
                    placeholder="Masukkan NIP" 
                    className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-emerald-500/50 focus:ring-emerald-500/50 h-12"
                    value={nip}
                    onChange={(e) => setNip(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Password</label>
                  <div className="relative">
                    <Input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="Masukkan Password" 
                      className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-emerald-500/50 focus:ring-emerald-500/50 pr-10 h-12"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-400 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                {loginError && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-rose-500/10 text-rose-400 text-xs p-3 rounded-md border border-rose-500/20 flex items-center gap-2"
                  >
                    <AlertCircle className="h-4 w-4" />
                    {loginError}
                  </motion.div>
                )}
                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-12 mt-4 rounded-lg shadow-[0_0_20px_rgba(52,211,153,0.3)] hover:shadow-[0_0_25px_rgba(52,211,153,0.5)] transition-all">
                  LOGIN
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <motion.footer 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-20 text-slate-500 text-xs uppercase tracking-[0.2em]"
          >
            HAK CIPTA © 2026 KEMENAG KULON PROGO
          </motion.footer>
        </motion.div>
      </div>
    );
  }

  const isSupervisor = ['kasi', 'kasatker', 'kakan', 'admin'].includes(userRole);
  const isAdmin = userRole === 'admin';

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { id: 'admin-dashboard', label: 'Statistik Kinerja', icon: BarChart3, show: isSupervisor },
    { id: 'skp', label: 'Manajemen SKP', icon: BarChart3, show: userRole === 'pegawai' || isAdmin },
    { id: 'approvals', label: 'Persetujuan', icon: CheckCircle2, show: isSupervisor },
    { id: 'activities', label: 'Catatan Harian', icon: FileText, show: userRole === 'pegawai' || isAdmin },
    { id: 'reports', label: 'Laporan Bulanan', icon: BarChart3, show: true },
    { id: 'settings', label: 'Pengaturan', icon: Settings, show: isAdmin },
  ].filter(item => item.show);

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Sidebar */}
      <aside 
        className={cn(
          "bg-slate-900 text-slate-300 w-64 flex-shrink-0 transition-all duration-300 flex flex-col z-20",
          !isSidebarOpen && "w-20"
        )}
      >        <div className="p-6 flex items-center gap-3 relative z-10">
          <motion.div
            initial={{ rotate: -180, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          >
            <img 
              src="/kemenagbaru.png" 
              alt="Logo" 
              className="h-10 w-auto drop-shadow-md"
            />
          </motion.div>
          
          <AnimatePresence>
            {isSidebarOpen && (
              <motion.div 
                initial={{ opacity: 0, x: -10, width: 0 }}
                animate={{ opacity: 1, x: 0, width: 'auto' }}
                exit={{ opacity: 0, x: -10, width: 0 }}
                className="flex flex-col whitespace-nowrap overflow-hidden"
              >
                <h1 className="text-xl font-extrabold text-white tracking-tight leading-none">LANCAR</h1>
                <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-widest mt-1 opacity-90">{userRole}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-1 px-3 space-y-2 mt-4 z-10 relative">
          {menuItems.map((item, index) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="w-full relative group"
              >
                <div className={cn(
                  "absolute inset-0 rounded-lg transition-all duration-300",
                  isActive ? "bg-gradient-to-r from-emerald-600 to-emerald-500 shadow-md shadow-emerald-600/20" : "group-hover:bg-slate-800/80"
                )}></div>
                <div className="relative flex items-center gap-3 px-3 py-3 z-10">
                  <item.icon className={cn(
                    "h-5 w-5 flex-shrink-0 transition-colors duration-300",
                    isActive ? "text-white" : "text-slate-400 group-hover:text-emerald-300"
                  )} />
                  <AnimatePresence>
                    {isSidebarOpen && (
                      <motion.span 
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        className={cn(
                          "whitespace-nowrap font-medium transition-colors duration-300",
                          isActive ? "text-white" : "text-slate-300 group-hover:text-white"
                        )}
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className={cn("flex items-center gap-3", !isSidebarOpen && "justify-center")}>
            <div className="h-8 w-8 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden">
              <UserIcon className="h-4 w-4" />
            </div>
            {isSidebarOpen && (
              <div className="flex-1 overflow-hidden text-left">
                <p className="text-sm font-medium text-white truncate">{user.name}</p>
                <p className="text-xs text-slate-500 truncate">{user.nip}</p>
              </div>
            )}
            {isSidebarOpen && (
              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 bg-white border-b flex items-center justify-between px-8 shadow-sm z-10 print:hidden">
          <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          
          <div className="flex items-center gap-4 relative">
            <Button variant="ghost" size="icon" className="relative" onClick={() => setIsNotifOpen(!isNotifOpen)}>
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 h-2 w-2 bg-rose-500 rounded-full border-2 border-white"></span>
              )}
            </Button>
            
            {/* Notifications Dropdown */}
            <AnimatePresence>
              {isNotifOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-12 right-40 w-80 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden z-50"
                >
                  <div className="p-3 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                    <h3 className="font-semibold text-sm text-slate-800">Notifikasi</h3>
                    {unreadCount > 0 && <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">{unreadCount} baru</span>}
                  </div>
                  <div className="max-h-[300px] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-sm text-slate-500">Tidak ada notifikasi</div>
                    ) : (
                      notifications.map(notif => (
                        <div 
                          key={notif.id} 
                          className={cn(
                            "p-3 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors",
                            !notif.is_read && "bg-emerald-50/30"
                          )}
                          onClick={() => handleMarkAsRead(notif.id)}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <h4 className={cn("text-sm font-medium", !notif.is_read ? "text-slate-900" : "text-slate-600")}>
                              {notif.title}
                            </h4>
                            <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">
                              {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true, locale: idLocale })}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-2">{notif.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="h-8 w-px bg-slate-200 mx-2"></div>
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-slate-900">{user.department || 'Kemenag Kulon Progo'}</p>
              <p className="text-xs text-slate-500">{user.satker_seksi || 'Kantor Kabupaten'}</p>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 print:p-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && <Dashboard user={user} />}
              {activeTab === 'admin-dashboard' && <AdminDashboard />}
              {activeTab === 'skp' && <SKPManager />}
              {activeTab === 'approvals' && <ApprovalManager />}
              {activeTab === 'activities' && <ActivityLog />}
              {activeTab === 'reports' && <ReportGenerator />}
              {activeTab === 'settings' && (
                <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400">
                  <Settings className="h-16 w-16 mb-4 opacity-20" />
                  <p className="text-xl font-medium">Halaman Pengaturan sedang dikembangkan</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <Toaster />
    </div>
  );
}
