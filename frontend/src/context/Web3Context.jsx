import React, { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';
import VotingABI from '../contracts/Voting.json';

const Web3Context = createContext();

export const useWeb3 = () => useContext(Web3Context);

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export const Web3Provider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [role, setRole] = useState(null); // 'admin' or 'voter'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const verifyAdminKey = async (key) => {
    const adminKey = import.meta.env.VITE_ADMIN_KEY;
    if (key === adminKey) {
      try {
        // CALL ON-CHAIN: Become Admin
        const tx = await contract.becomeAdmin(key);
        await tx.wait();
        setRole('admin');
        return true;
      } catch (err) {
        console.error("Failed to claim admin on-chain:", err);
        setError("Admin key correct, but on-chain claim failed.");
        return false;
      }
    } else {
      setRole('voter');
      return false;
    }
  };

  const logout = () => {
    setAccount(null);
    setContract(null);
    setRole(null);
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setAccount(accounts[0]);
        await initContract(accounts[0]);
      } catch (err) {
        setError("User denied account access");
      }
    } else {
      setError("Please install MetaMask");
    }
  };

  const initContract = async (userAccount) => {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const votingContract = new ethers.Contract(CONTRACT_ADDRESS, VotingABI.abi, signer);

      setContract(votingContract);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Failed to initialize contract");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          initContract(accounts[0]);
        } else {
          setAccount(null);
          setContract(null);
          setIsAdmin(false);
        }
      });
    }
  }, []);

  return (
    <Web3Context.Provider value={{ account, contract, role, setRole, loading, error, connectWallet, verifyAdminKey, logout }}>
      {children}
    </Web3Context.Provider>
  );
};
