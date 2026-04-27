import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { CheckCircle2, ShieldAlert, Award, Hash, Zap, Trophy, Timer } from 'lucide-react';

const VoterDashboard = () => {
  const { contract, account } = useWeb3();
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [isWhitelisted, setIsWhitelisted] = useState(true);
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState(null);

  const fetchVoterStatus = async () => {
    if (!contract || !account) return;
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

      const voted = await contract.checkHasVoted(account);
      setHasVoted(voted);

      if (details[4]) {
        const whitelisted = await contract.isWhitelisted(Number(details[5]), account);
        setIsWhitelisted(whitelisted);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  useEffect(() => {
    fetchVoterStatus();
    const interval = setInterval(fetchVoterStatus, 5000);
    return () => clearInterval(interval);
  }, [contract, account]);

  const castVote = async (candidateId) => {
    setLoading(true);
    try {
      const tx = await contract.vote(candidateId);
      setTxHash(tx.hash);
      await tx.wait();
      setHasVoted(true);
      fetchVoterStatus();
    } catch (err) {
      alert(err.reason || "Error casting vote");
    }
    setLoading(false);
  };

  if (!election) return <div className="text-center py-32 text-slate-500 font-black tracking-[0.3em] animate-pulse">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-16 animate-in">
      <header className="glass card text-center space-y-8 p-10 md:p-16 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500"></div>
        <div className="mx-auto w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[2rem] flex items-center justify-center shadow-2xl mb-4">
          <Zap className="w-12 h-12 text-white fill-white" />
        </div>
        <div className="space-y-4">
          <h2 className="text-4xl md:text-6xl font-black text-gradient tracking-tight leading-none">{election.title}</h2>
          <p className="text-slate-400 text-lg md:text-2xl max-w-2xl mx-auto font-medium leading-relaxed">{election.description}</p>
        </div>
        
        <div className="flex justify-center flex-wrap gap-8 pt-6">
          <span className={`badge ${election.state === 1 ? 'badge-live' : 'badge-ended'}`}>
            {election.state === 0 ? 'Upcoming' : election.state === 1 ? 'Voting Live' : 'Election Ended'}
          </span>
          <div className="flex items-center gap-3">
            <Hash size={18} className="text-slate-500" />
            <span className="text-sm font-black text-slate-300 uppercase tracking-[0.2em]">ID #{election.currentElectionId}</span>
          </div>
          {hasVoted && (
            <div className="flex items-center gap-3 text-indigo-400">
              <CheckCircle2 size={20} />
              <span className="text-sm font-black uppercase tracking-[0.2em]">Voted</span>
            </div>
          )}
        </div>
      </header>

      {election.state === 1 && !isWhitelisted && (
        <div className="glass card border-amber-500/20 bg-amber-500/5 p-12 flex items-center gap-10">
          <ShieldAlert size={48} className="text-amber-500" />
          <div>
            <h4 className="text-amber-500 font-black text-3xl tracking-tight mb-2 uppercase">Access Denied</h4>
            <p className="text-slate-400 font-medium text-lg">You are not on the approved list for this vote.</p>
          </div>
        </div>
      )}

      <div className="space-y-8">
        {Array.isArray(candidates) && candidates.map((c) => {
          const percentage = election.totalVotes > 0 ? (c.voteCount / election.totalVotes) * 100 : 0;
          const isWinner = election.state === 2 && percentage === Math.max(...candidates.map(x => (x.voteCount / election.totalVotes) * 100));
          
          return (
            <div key={c.id} className="voter-card relative group p-10 md:p-12">
              <div className="flex flex-col md:flex-row justify-between items-center gap-10 relative z-10">
                <div className="flex-1 w-full space-y-6 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-6">
                    <h3 className="text-3xl md:text-4xl font-black text-white tracking-tight">{c.name}</h3>
                    {isWinner && <Trophy size={32} className="text-amber-500 animate-bounce" />}
                  </div>
                  
                  {(election.state === 2 || hasVoted) && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-end">
                        <span className="text-3xl font-black text-indigo-400">{percentage.toFixed(1)}%</span>
                        <span className="text-sm font-black text-slate-500 uppercase tracking-[0.2em]">{c.voteCount} Votes</span>
                      </div>
                      <div className="vote-bar-bg h-3 shadow-inner">
                        <div className="vote-bar-fill" style={{ width: `${percentage}%` }} />
                      </div>
                    </div>
                  )}
                </div>
                
                {election.state === 1 && !hasVoted && isWhitelisted && (
                  <button
                    onClick={() => castVote(c.id)}
                    disabled={loading}
                    className="btn-primary w-full md:w-auto min-w-[240px] py-6 text-2xl font-black tracking-widest"
                  >
                    {loading ? "..." : "Vote Now"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {txHash && (
        <div className="glass card border-indigo-500/20 bg-indigo-500/5 p-12 relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3 text-indigo-400 font-black text-sm uppercase tracking-[0.3em]">
              <Zap size={24} className="fill-indigo-400" /> Vote Confirmed
            </div>
            <p className="text-xs md:text-sm font-mono text-slate-400 break-all bg-black/40 p-6 rounded-2xl border border-white/5 leading-relaxed">
              Receipt ID: {txHash}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoterDashboard;
