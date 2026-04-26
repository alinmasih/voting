# 🗳️ Decentralized Voting Protocol

A production-grade, trust-minimized voting system built on Ethereum. This project enables secure, transparent, and immutable elections for DAOs, organizations, or private groups using smart contracts to ensure mathematical integrity.

![Blockchain Integration](https://img.shields.io/badge/Blockchain-Ethereum-blue)
![Smart Contract](https://img.shields.io/badge/Solidity-^0.8.20-lightgrey)
![Frontend](https://img.shields.io/badge/React-19.2.5-blue)
![Styling](https://img.shields.io/badge/Framer--Motion-Animated-brightgreen)

---

## 🌟 Key Features

- **🛡️ Trust-Minimized Governance**: All voting logic is handled by a Solidity smart contract, ensuring no central authority can temper with results.
- **👨‍💼 Admin Command Center**: Specialized dashboard for administrators to:
  - Create and configure elections.
  - Manage candidate list (add/remove candidates before starting).
  - Control election lifecycle (Start, End, Reset, Restart).
  - Manage voter whitelisting (optional mode).
- **🗳️ Secure Voter Panel**: 
  - One-wallet-one-vote mechanism.
  - Real-time candidate manifestos.
  - Interactive voting interface with premium animations.
- **📊 Live Results Visualization**: Real-time vote counting and outcome display once the election ends.
- **🔄 Multi-Cycle Elections**: Ability to reset the entire protocol or restart with the same candidates for new voting rounds.

---

## 🛠️ Tech Stack

### Backend (Blockchain)
- **Solidity**: Smart contract language for the core protocol.
- **Hardhat**: Development environment for compiling, testing, and deploying.
- **Ethers.js**: Library for interacting with the Ethereum blockchain.

### Frontend
- **React**: Modern SPA framework.
- **Framer Motion**: Smooth, high-performance animations and transitions.
- **Lucide React**: Clean, consistent iconography.
- **Vanilla CSS**: Custom premium styling with glassmorphism and dark mode.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [MetaMask](https://metamask.io/) browser extension
- [Hardhat](https://hardhat.org/) (installed via npm)

### 1. Blockchain Setup (Hardhat)
Open a terminal in the root directory:

```bash
# Install dependencies
npm install

# Start a local Hardhat node
npx hardhat node
```

In a **separate** terminal:

```bash
# Deploy the contract to the local network
npx hardhat run scripts/deploy.js --network localhost
```
*Note: Copy the deployed contract address from the console output.*

### 2. Frontend Setup (React)
Navigate to the `client` directory:

```bash
cd client

# Install dependencies
npm install

# Start the development server
npm start
```

---

## 📂 Project Structure

```text
Voting_system/
├── contracts/             # Solidity Smart Contracts
│   └── VotingProtocol.sol # Core voting logic
├── scripts/               # Deployment and task scripts
│   └── deploy.js          # Deployment script with sample data
├── client/                # React Frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── App.js         # Main application logic
│   │   └── Voting.json    # Compiled Contract ABI
│   └── public/            # Static assets
├── test/                  # Contract test suites
└── hardhat.config.js      # Hardhat configuration
```

---

## 🔐 Security Considerations

- **Access Control**: Administrative functions are protected by the `onlyAdmin` modifier.
- **Lifecycle Protection**: Actions like adding candidates or voting are strictly checked against the current election state (`Created`, `Active`, `Ended`).
- **One Vote per Wallet**: The `voters` mapping prevents duplicate votes from the same Ethereum address.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

Designed with ❤️ for the Decentralized Web.
