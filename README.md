# 🗳️ VotePro: Decentralized Voting Protocol

VotePro is a production-grade, trust-minimized voting protocol designed for decentralized governance and DAO decision-making. Built on Ethereum, it eliminates centralized control by enforcing all election rules, vote counting, and administrative authority directly through smart contract logic.

## 🚀 Key Features

- **Trust-Minimized Architecture**: No centralized database. All election states, candidates, and votes reside permanently on the blockchain.
- **One-Wallet-One-Vote**: Protocol-level enforcement to prevent double-voting.
- **Dynamic Identity**: Uses MetaMask for wallet-based authentication—no passwords or usernames required.
- **On-Chain Admin Sovereignty**: Administrative power is claimed on-chain using a secret key, ensuring only authorized entities can manage elections.
- **Sequential Elections**: Supports multiple rounds of voting with distinct candidate lists and descriptions.
- **Access Control (Whitelisting)**: Admins can restrict specific election rounds to a list of authorized wallet addresses.
- **Premium UI/UX**: A dark-themed, glassmorphic dashboard built with React and Vanilla CSS for a professional enterprise experience.

## 🛠️ Technology Stack

- **Smart Contracts**: Solidity (v0.8.24)
- **Development Environment**: Hardhat
- **Frontend**: React.js (Vite)
- **Blockchain Interaction**: ethers.js (v6)
- **Wallet Integration**: MetaMask
- **Icons**: Lucide React

## 📂 Project Structure

```text
├── contracts/           # Solidity smart contracts
├── scripts/             # Deployment and initialization scripts
├── test/                # Hardhat unit tests
└── frontend/            # React application
    ├── src/
    │   ├── components/  # Admin and Voter dashboards
    │   ├── context/     # Web3 and Contract state management
    │   └── index.css    # Premium Dark Design System
    └── .env             # Environment variables (Admin Key)
```

## ⚙️ Setup Instructions

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [MetaMask](https://metamask.io/) browser extension

### 2. Smart Contract Setup
From the root directory:
```bash
# Install dependencies
npm install

# Start a local Hardhat node
npx hardhat node
```

### 3. Deploy & Initialize
In a new terminal:
```bash
# Deploy to the local network
npx hardhat run scripts/deploy.js --network localhost
```
*Note: Copy the deployed contract address from the console and update `CONTRACT_ADDRESS` in `frontend/src/context/Web3Context.jsx`.*

### 4. Frontend Setup
```bash
cd frontend
npm install

# Configure Admin Key
# Create a .env file or update the existing one:
VITE_ADMIN_KEY=VOTE_SECRET_2026

# Start the development server
npm run dev
```

## 🗳️ How It Works

### Admin Flow
1. **Connect Wallet**: Securely link your MetaMask account.
2. **Login**: Enter the secret admin key to claim administrative rights on the blockchain.
3. **Setup**: Add candidates and configure the election description.
4. **Broadcast**: Start the election to lock the candidate list and enable public voting.
5. **End**: Close the election to finalize results and archive the data.

### Voter Flow
1. **Connect Wallet**: Identify yourself via your Ethereum address.
2. **Vote**: View live candidates and cast a ballot.
3. **Verify**: Receive an on-chain transaction hash as proof of your vote.
4. **Results**: View real-time or final tallies after the election ends.

## 🔒 Security
- **No Private Keys**: The protocol never asks for or stores private keys. All transactions are signed via MetaMask.
- **On-Chain Enforcement**: Election transitions (Setup -> Live -> Ended) are enforced by the smart contract state machine.
- **Hashed Secrets**: The admin secret is never stored in plain text on-chain; it is verified using Keccak256 hashing.


