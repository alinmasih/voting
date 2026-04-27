import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { Plus, Play, Square, Users, Info, RotateCcw, Trash2, LayoutDashboard, UserCheck, ShieldAlert, Award } from 'lucide-react';

const AdminDashboard = () => {
  const { contract, account } = useWeb3();
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [newCandidate, setNewCandidate] = useState("");
  const [voterAddresses, setVoterAddresses] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchElectionData = async () => {
    if (!contract) return;
    try {
      const details = await contract.getElectionDetails();
      setElection({
        title: details[0],
        description: details[1],
        state: Number(details[2]),
        totalVotes: Number(details[3]),
        whitelistOnly: details[4],
        currentElectionId: Number(details[5])
      });

      const candList = await contract.getCandidates();
      if (candList) {
        setCandidates(candList.map(c => ({
          id: Number(c.id),
          name: c.name,
          voteCount: Number(c.voteCount)
        })));
      }
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  useEffect(() => {
    fetchElectionData();
    const interval = setInterval(fetchElectionData, 5000);
    return () => clearInterval(interval);
  }, [contract]);

  const addCandidate = async () => {
    if (!newCandidate) return;
    setLoading(true);
    try {
      const tx = await contract.addCandidate(newCandidate);
      await tx.wait();
      setNewCandidate("");
      fetchElectionData();
    } catch (err) {
      alert(err.reason || "Error adding candidate");
    }
    setLoading(false);
  };

  const removeCandidate = async (index) => {
    setLoading(true);
    try {
      const tx = await contract.removeCandidate(index);
      await tx.wait();
      fetchElectionData();
    } catch (err) {
      alert(err.reason || "Error removing candidate");
    }
    setLoading(false);
  };

  const startElection = async () => {
    setLoading(true);
    try {
      const tx = await contract.startElection();
      await tx.wait();
      fetchElectionData();
    } catch (err) {
      alert(err.reason || "Error starting election");
    }
    setLoading(false);
  };

  const endElection = async () => {
    setLoading(true);
    try {
      const tx = await contract.endElection();
      await tx.wait();
      fetchElectionData();
    } catch (err) {
      alert(err.reason || "Error ending election");
    }
    setLoading(false);
  };

  const startNewElection = async () => {
    const title = prompt("Enter Election Name:", "Annual Vote");
    const desc = prompt("Enter Description:", "Vote for the new members.");
    if (!title || !desc) return;
    
    setLoading(true);
    try {
      const tx = await contract.resetElection(title, desc, election.whitelistOnly);
      await tx.wait();
      fetchElectionData();
    } catch (err) {
      alert(err.reason || "Error resetting election");
    }
    setLoading(false);
  };

  const whitelistVoters = async () => {
    const addresses = voterAddresses.split(',').map(a => a.trim()).filter(a => a);
    if (addresses.length === 0) return;
    setLoading(true);
    try {
      const tx = await contract.addVoters(addresses);
      await tx.wait();
      setVoterAddresses("");
      alert("Voters added!");
    } catch (err) {
      alert(err.reason || "Error adding voters");
    }
    setLoading(false);
  };

  if (!election) return <div className="text-center py-24 text-slate-500 font-bold tracking-widest uppercase">Loading...</div>;

  return (
    <div className="space-y-10 animate-in">
      <header className="glass card flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="space-y-4 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-4">
            <LayoutDashboard className="text-indigo-500" size={40} />
            <h2 className="text-4xl font-black text-white tracking-tight">{election.title}</h2>
          </div>
          <p className="text-slate-400 font-medium max-w-2xl text-lg">{election.description}</p>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 pt-2">
            <span className={`badge ${
              election.state === 0 ? 'badge-setup' : 
              election.state === 1 ? 'badge-live' : 
              'badge-ended'
            }`}>
              {election.state === 0 ? 'Setup' : election.state === 1 ? 'Live' : 'Ended'}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-slate-500 uppercase tracking-widest">ID</span>
              <span className="text-lg font-black text-white">#{election.currentElectionId}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Total Votes</span>
              <span className="text-lg font-black text-indigo-400">{election.totalVotes}</span>
            </div>
          </div>
        </div>
        
        <button onClick={startNewElection} className="btn-outline">
          <RotateCcw size={20} /> New Election
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Candidates Section */}
        <div className="space-y-10">
          <section className="glass card">
            <h3 className="text-2xl font-black flex items-center gap-3 mb-10">
              <Users className="text-indigo-500" /> Candidates
            </h3>
            
            {election.state === 0 && (
              <div className="flex gap-4 mb-10">
                <input
                  type="text"
                  placeholder="Enter name"
                  className="flex-1 text-lg"
                  value={newCandidate}
                  onChange={(e) => setNewCandidate(e.target.value)}
                />
                <button onClick={addCandidate} disabled={loading} className="btn-primary px-8">
                  <Plus size={28} />
                </button>
              </div>
            )}

            <div className="space-y-6">
              {Array.isArray(candidates) && candidates.map((c, idx) => (
                <div key={c.id} className="voter-card group relative">
                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-8">
                      <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center font-black text-slate-500 text-xl border border-white/5 shadow-inner">
                        {idx + 1}
                      </div>
                      <div className="space-y-2">
                        <span className="text-2xl font-bold text-white block tracking-tight leading-none">{c.name}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400/80">{c.voteCount} Votes</span>
                        </div>
                      </div>
                    </div>
                    {election.state === 0 && (
                      <button 
                        onClick={() => removeCandidate(idx)} 
                        className="btn-danger opacity-40 group-hover:opacity-100 transition-all"
                        title="Remove"
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {candidates.length === 0 && (
                <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-[2.5rem] text-slate-500 flex flex-col items-center gap-4">
                  <ShieldAlert size={48} className="opacity-20" />
                  <p className="font-bold tracking-widest text-xs uppercase">No candidates yet</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Status Section */}
        <div className="space-y-10">
          <section className="glass card">
            <h3 className="text-2xl font-black flex items-center gap-3 mb-10">
              <Info className="text-indigo-500" /> Election Status
            </h3>
            <div className="space-y-6">
              {election.state === 0 && (
                <div className="space-y-6">
                  <div className="p-6 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl">
                    <p className="text-slate-400 text-sm font-medium leading-relaxed">
                      Review your candidates. Once you start the election, you cannot change them.
                    </p>
                  </div>
                  <button
                    onClick={startElection}
                    disabled={loading || candidates.length < 2}
                    className="w-full btn-primary py-6 text-xl"
                  >
                    <Play size={24} className="fill-white" /> Start Election
                  </button>
                </div>
              )}
              {election.state === 1 && (
                <div className="space-y-6">
                  <div className="p-8 bg-green-500/5 border border-green-500/20 rounded-3xl">
                    <div className="flex items-center gap-3 text-green-400 font-black text-sm uppercase tracking-widest mb-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
                      Voting is Live
                    </div>
                    <p className="text-slate-400 text-sm leading-relaxed">The election is currently open. People are casting their votes.</p>
                  </div>
                  <button
                    onClick={endElection}
                    disabled={loading}
                    className="btn-danger-big"
                  >
                    <Square size={24} className="fill-white" /> End Election
                  </button>
                </div>
              )}
              {election.state === 2 && (
                <div className="p-12 bg-indigo-500/5 border border-indigo-500/20 rounded-[2.5rem] text-center space-y-4">
                  <Award size={48} className="text-indigo-400 mx-auto" />
                  <h4 className="text-indigo-400 font-black text-2xl tracking-widest">Ended</h4>
                  <p className="text-slate-500 font-medium text-sm">The results are final and saved.</p>
                </div>
              )}
            </div>
          </section>

          {election.whitelistOnly && election.state !== 2 && (
            <section className="glass card">
              <h3 className="text-2xl font-black flex items-center gap-3 mb-10">
                <UserCheck className="text-indigo-500" /> Access List
              </h3>
              <p className="text-xs text-slate-500 mb-6 font-bold uppercase tracking-widest">Approved Voter List</p>
              <textarea
                placeholder="0x..., 0x..."
                className="h-40 mb-6 font-mono text-sm tracking-wider"
                value={voterAddresses}
                onChange={(e) => setVoterAddresses(e.target.value)}
              />
              <button
                onClick={whitelistVoters}
                disabled={loading}
                className="w-full btn-outline py-5 text-lg"
              >
                Update List
              </button>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
