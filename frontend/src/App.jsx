import React, { useState } from 'react';
import { Web3Provider, useWeb3 } from './context/Web3Context';
import AdminDashboard from './components/AdminDashboard';
import VoterDashboard from './components/VoterDashboard';
import { Wallet, ShieldCheck, Lock, LogOut, ChevronRight, Fingerprint } from 'lucide-react';

const AppContent = () => {
  const { account, role, setRole, connectWallet, verifyAdminKey, logout, error } = useWeb3();
  const [adminKey, setAdminKey] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerify = async () => {
    setIsVerifying(true);
    await verifyAdminKey(adminKey);
    setIsVerifying(false);
  };

  if (!account) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="glass card max-w-md w-full p-12 text-center space-y-10 animate-in">
          <div className="relative mx-auto w-28 h-28">
            <div className="absolute inset-0 bg-indigo-500 blur-3xl opacity-30 animate-pulse"></div>
            <div className="relative w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[2.5rem] flex items-center justify-center shadow-2xl">
              <ShieldCheck className="w-14 h-14 text-white" />
            </div>
          </div>
          <div className="space-y-3">
            <h1 className="text-5xl font-black text-gradient tracking-tight">VOTEPRO</h1>
            <p className="text-slate-400 font-medium text-lg leading-relaxed">Easy and secure voting for everyone.</p>
          </div>
          
          <button onClick={connectWallet} className="btn-primary w-full py-5 text-xl">
            <Wallet size={24} /> Connect Wallet
          </button>
          
          {error && <div className="p-4 bg-red-500/10 text-red-400 rounded-2xl text-sm font-bold border border-red-500/20">{error}</div>}
        </div>
      </div>
    );
  }

  if (role === null) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="glass card max-w-lg w-full p-16 space-y-10 animate-in">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
              <Fingerprint className="text-indigo-400 w-10 h-10" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-white tracking-tight">Admin Login</h2>
              <p className="text-slate-400 font-medium">Enter your key to access admin settings.</p>
            </div>
          </div>
          
          <div className="space-y-8">
            <div className="space-y-3">
              <label className="block text-xs font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Admin Key</label>
              <input
                type="password"
                placeholder="ENTER KEY"
                className="w-full text-center tracking-[0.5em] text-3xl font-bold py-6"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
              />
            </div>

            <div className="grid gap-4">
              <button onClick={handleVerify} disabled={isVerifying} className="btn-primary w-full py-5 text-xl">
                <Lock size={20} /> {isVerifying ? "Logging in..." : "Login"}
              </button>
              <button onClick={() => setRole('voter')} className="btn-outline w-full py-4 text-slate-400">
                Continue as Voter <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <nav className="glass sticky top-0 z-50">
        <div className="container flex justify-between items-center h-full">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
              <ShieldCheck size={28} className="text-white" />
            </div>
            <span className="font-black text-3xl text-white tracking-tight">VOTEPRO</span>
          </div>
          
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-4">
              <span className={`badge ${role === 'admin' ? 'badge-setup' : 'bg-slate-800 text-slate-400'}`}>
                {role === 'admin' ? 'Admin Mode' : 'Voter Mode'}
              </span>
              <button onClick={logout} className="btn-danger" title="Logout">
                <LogOut size={20} />
              </button>
            </div>
            
            <div className="hidden md:flex flex-col items-end">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-1">CONNECTED WALLET</span>
              <span className="text-sm font-mono font-bold text-indigo-400 bg-indigo-500/10 px-4 py-2 rounded-xl border border-indigo-500/20">
                {account.slice(0, 6)}...{account.slice(-4)}
              </span>
            </div>
          </div>
        </div>
      </nav>

      <main className="container pb-24">
        {role === 'admin' ? <AdminDashboard /> : <VoterDashboard />}
      </main>
    </div>
  );
};

function App() {
  return (
    <Web3Provider>
      <AppContent />
    </Web3Provider>
  );
}

export default App;
