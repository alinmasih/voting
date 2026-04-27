# ProtoVote Protocol - Technical Walkthrough

ProtoVote is a production-grade, trust-minimized voting system built on Ethereum. It eliminates centralized authorities from the election process, ensuring that results are verifiable, immutable, and resistant to administrative tampering.

## 🏗️ Architecture Overiew

### 1. The Trust Ledger (Solidity)
The core logic resides in `VotingProtocol.sol`. It is designed as a strict state machine:
- **Created**: Configuration phase. Admin adds candidates and optionally whitelists voters.
- **Active**: Voting phase. Logic is locked; admin cannot add candidates or change settings.
- **Ended**: Result phase. Voting is disabled; final counts are publicly accessible.

### 2. The Verification Interface (React)
The frontend communicates directly with the blockchain via `ethers.js`. 
- **No Private Backend**: All data is fetched from the smart contract events and state.
- **Wallet Auth**: Users connect via MetaMask. The "identities" are cryptographic addresses, ensuring one-wallet-one-vote at the protocol level.
- **Session Management**: Users can disconnect their wallet session using the built-in "Log Out" button, which clears the local dapp state.

## 🛡️ Security & Threat Model

### Double Voting Prevention
Enforced at the smart contract level using a `mapping(address => Voter)`. Once a vote is cast, the `hasVoted` flag is set to `true`. Re-voting is impossible even if the frontend is bypassed.

### Admin Abuse Mitigation
- **Logic Locking**: Once the admin calls `startElection()`, they can no longer add candidates or modify the whitelist.
- **Result Integrity**: The `vote()` function incrementing the `voteCount` is public and strictly logic-bound. Admins have no "edit vote" function.

### Trust Assumptions
- **Sybil Resistance**: In this MVP, we assume one wallet = one person. In production, this would be tied to a DID (Decentralized ID) or Proof of Personhood (e.g., Worldcoin, Gitcoin Passport).
- **Blockchain Liveness**: The system assumes the underlying Ethereum-compatible network is operational.

## 🚀 Deployment Guide

### Prerequisites
- Node.js v18+
- MetaMask Extension

### 1. Start Blockchain
- **Hardhat Node**: `npx hardhat node` (Port 8545)
- **Ganache**: Open Ganache UI or run `ganache-cli` (Port 7545)

### 2. Deploy Smart Contract
```bash
# For Hardhat Node
npx hardhat run scripts/deploy.js --network localhost

# For Ganache
npx hardhat run scripts/deploy.js --network ganache
```
*Note: Copy the deployed contract address and update it in `client/src/hooks/useWeb3.js`.*

### 3. Start Frontend
```bash
cd client
npm start
```

## 📂 Project Structure
```text
.
├── contracts/
│   └── VotingProtocol.sol      # Core election logic
├── scripts/
│   └── deploy.js               # Deployment & initialization
├── test/
│   └── VotingProtocol.test.js  # Security & logic verification
├── client/                     # React Frontend
│   ├── src/
│   │   ├── hooks/useWeb3.js    # Ethereum interaction layer
│   │   ├── components/         # Admin & Voter Dashboards
│   │   └── contracts/          # ABI definitions
└── hardhat.config.js           # Network settings
```

---

## 💡 Technical Interview Notes
- **Why no database?**: A database is a central point of failure. By using the blockchain, we ensure "Data Availability" and "Immutability".
- **Gas Optimization**: We use `Candidate` structs to minimize storage slots. Mapping is used for voters for O(1) lookup.
- **State Machine**: This pattern is used to prevent "Illegal State Transitions" (e.g., voting before candidates are finalized).
