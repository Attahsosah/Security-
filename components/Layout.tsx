import React from 'react';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  BookOpen, 
  Trophy,
  Menu,
  X
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const NavItem = ({ id, label, icon: Icon }: { id: string, label: string, icon: any }) => (
    <button
      onClick={() => {
        onTabChange(id);
        setMobileMenuOpen(false);
      }}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
        activeTab === id 
          ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-600/30' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-950 flex text-slate-200 font-sans">
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 right-4 z-50">
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 bg-slate-800 rounded-md border border-slate-700"
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800 transform transition-transform duration-200 ease-in-out
        lg:translate-x-0 lg:static lg:block
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
          <ShieldCheck className="text-emerald-500" size={32} />
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Security+</h1>
            <p className="text-xs text-slate-500">21 Day Challenge</p>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          <NavItem id="dashboard" label="Dashboard" icon={LayoutDashboard} />
          <NavItem id="study" label="Daily Study" icon={BookOpen} />
          <NavItem id="practice" label="Review & Practice" icon={Trophy} />
        </nav>
        
        <div className="absolute bottom-0 left-0 w-full p-6 border-t border-slate-800">
           <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
             <p className="text-xs text-slate-400 mb-2">Exam Countdown</p>
             <div className="text-2xl font-bold text-white">21 Days</div>
             <div className="w-full bg-slate-700 h-1 mt-2 rounded-full overflow-hidden">
               <div className="bg-emerald-500 h-full w-[5%]"></div>
             </div>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen p-4 lg:p-8 relative">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
