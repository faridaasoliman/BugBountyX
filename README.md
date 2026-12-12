# BugBountyX 🐛

### Decentralized Bug Bounty Platform Powered by Ethereum & ERC-20

BugBountyX is a blockchain-based bug bounty platform that connects companies with ethical hackers through a transparent reward system powered by smart contracts.

Companies can create vulnerability bounty challenges and fund reward pools using **BBX (BugBountyX Token)**. Ethical hackers can join challenges, submit vulnerability reports, and earn cryptocurrency rewards when their reports are accepted by the platform administrator.

All bounty funding and reward payments are managed through Ethereum smart contracts, providing transparent and verifiable transactions.

---

## 🚀 Key Features

### 🏢 For Companies
- Create bug bounty challenges with titles and descriptions.
- Fund challenges using BBX ERC-20 tokens.
- View available bounty pools.
- Manage and close their own challenges.
- Receive refunds for unspent bounty funds when closing a challenge.

### 🧑‍💻 For Ethical Hackers
- Connect using MetaMask.
- Claim free test BBX tokens.
- Browse available bug bounty challenges.
- Join challenges.
- Submit vulnerability reports.
- Track report statuses.
- Receive BBX cryptocurrency rewards for accepted reports.
- View leaderboard rankings and total earnings.

### 🛡️ For Administrators
- Review submitted vulnerability reports.
- Accept valid reports and distribute rewards.
- Reject invalid reports.
- Manage report validation through administrator-only access.

### 💰 BBX Token System
- Custom ERC-20 token: BugBountyX Token.
- Token symbol: BBX.
- Initial supply: 1,000,000 BBX.
- Testnet faucet: 1,000 BBX per wallet every 24 hours.
- Smart-contract-managed bounty funding and reward distribution.

### 🔗 Blockchain Transparency
- Bounty pools are funded through ERC-20 transactions.
- Rewards are transferred automatically after report approval.
- Smart contracts enforce permissions and reward limits.
- Transactions can be independently verified on Etherscan.

---

## 🏗️ System Architecture

BugBountyX consists of three main components:

1. **Frontend:** React application providing the user interface.
2. **Wallet Integration:** MetaMask and Ethers.js for blockchain interaction.
3. **Smart Contracts:** Solidity contracts deployed on the Ethereum Sepolia test network.

```mermaid
flowchart TD
    A[Users] --> B[React Frontend]
    B --> C[MetaMask]
    C --> D[Ethers.js]
    D --> E[Sepolia Ethereum Network]

    E --> F[BBXToken.sol]
    E --> G[BugBountyX.sol]

    F --> H[ERC-20 Token and Faucet]
    G --> I[Challenges and Funding]
    G --> J[Reports and Review]
    G --> K[Reward Distribution]
    G --> L[Leaderboard]
```

### Smart Contracts

| Contract | Description |
|---|---|
| `BBXToken.sol` | Implements the BBX ERC-20 token, initial supply, and testnet faucet. |
| `BugBountyX.sol` | Handles challenges, funding, participation, reports, reviews, rewards, and leaderboard tracking. |

### Main Technologies

| Technology | Purpose |
|---|---|
| Solidity | Smart contract development |
| ERC-20 | BBX cryptocurrency standard |
| Ethereum Sepolia | Blockchain deployment and testing |
| Hardhat | Development, compilation, deployment, and testing |
| OpenZeppelin | ERC-20, access control, and reentrancy protection |
| React | Frontend application |
| Vite | Frontend development and build tool |
| Ethers.js v6 | Smart contract interaction |
| MetaMask | Wallet connection and transaction signing |

---

## 🔄 How It Works

The platform follows a company-to-hacker-to-admin workflow.

**1. Company Creates a Challenge**

A company connects its wallet and creates a bug bounty challenge describing the vulnerability it wants researchers to find.

**2. Company Funds the Challenge**

The company approves the BugBountyX contract to spend its BBX tokens and deposits the desired amount into the challenge reward pool.

**3. Hacker Joins**

An ethical hacker connects a different wallet, browses available challenges, and joins a selected program.

**4. Hacker Submits a Report**

The hacker submits vulnerability details through the frontend.

**5. Admin Reviews the Report**

The platform administrator examines the report and decides whether to accept or reject it.

**6. Cryptocurrency Reward Distribution**

If accepted, the smart contract transfers the approved BBX reward directly to the hacker's wallet and updates the leaderboard.

If rejected, no reward is transferred.

**7. Blockchain Verification**

All relevant transactions can be inspected on the Sepolia Etherscan network.

---

## 📂 Project Structure

```text
bugbountyx/
│
├── contracts/
│   ├── BBXToken.sol
│   └── BugBountyX.sol
│
├── scripts/
│   └── deploy.js
│
├── test/
│   └── BugBountyX.test.js
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .env.example
├── hardhat.config.js
├── package.json
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have:

- Node.js and npm installed.
- MetaMask browser extension.
- A MetaMask wallet configured for Ethereum Sepolia.
- Sepolia test ETH for deployment and transaction gas fees.
- An Ethereum RPC provider URL, such as Infura.

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd bugbountyx
```

### 2. Install Dependencies

Install the smart contract dependencies:

```bash
npm install
```

Install the frontend dependencies:

```bash
cd frontend
npm install
cd ..
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using the provided example:

```bash
cp .env.example .env
```

Add your Sepolia RPC URL and deployment wallet private key:

```env
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
PRIVATE_KEY=your_deployer_wallet_private_key
```

**Important:** Never commit your `.env` file or expose your wallet private key. Use a dedicated test wallet for deployment.

---

## 🧪 Smart Contract Compilation and Testing

Compile the Solidity contracts:

```bash
npx hardhat compile
```

Run the automated test suite:

```bash
npx hardhat test
```

The existing test suite includes nine test cases covering:

| Test Scenario | Expected Behavior |
|---|---|
| Challenge creation and funding | BBX tokens are deposited successfully. |
| Unauthorized funding | Transactions from unauthorized users are rejected. |
| Insufficient allowance | Funding fails when token approval is insufficient. |
| Joining and report submission | Hackers must join before submitting reports. |
| Accepted report | The hacker receives the approved reward. |
| Rejected report | No reward is transferred. |
| Unauthorized report review | Only the administrator can review reports. |
| Reward validation | Rewards cannot exceed the available bounty pool. |
| Leaderboard | Accepted reports update hacker earnings and bug counts. |
| Challenge closure | Remaining funds are refunded to the company. |
| Faucet restriction | A wallet cannot claim again within 24 hours. |

---

## 🌐 Blockchain Deployment

BugBountyX uses Hardhat for deployment.

### Deploy to Sepolia

Make sure your `.env` file contains valid deployment credentials and sufficient Sepolia ETH.

Run:

```bash
npm run deploy:sepolia
```

The deployment script:

1. Deploys `BBXToken.sol`.
2. Waits for token deployment.
3. Deploys `BugBountyX.sol` using the token contract address.
4. Waits for bounty contract deployment.
5. Saves both contract addresses in `frontend/.env`.

The generated frontend environment file contains:

```env
VITE_TOKEN=YOUR_BBX_TOKEN_ADDRESS
VITE_BOUNTY=YOUR_BOUNTY_CONTRACT_ADDRESS
```

The deployer wallet becomes the administrator of the BugBountyX contract.

### Verify Deployment

You can inspect deployed contracts and transactions using:

[Sepolia Etherscan](https://sepolia.etherscan.io/)

---

## 💻 Running the Frontend

After deployment and generation of `frontend/.env`, navigate to the frontend directory:

```bash
cd frontend
npm run dev
```

Open the local URL displayed by Vite in your browser.

Connect MetaMask using the Sepolia network and interact with the deployed contracts.

To create a production frontend build:

```bash
npm run build
```

---

## 🧩 Smart Contract Security

The project incorporates several security mechanisms:

- **OpenZeppelin ERC-20:** Standardized token implementation.
- **Ownable:** Restricts administrative operations to the contract owner.
- **ReentrancyGuard:** Protects important functions involving external token transfers.
- **Input Validation:** Checks challenge identifiers, titles, report details, and reward amounts.
- **Access Control:** Restricts challenge funding and closure to the owning company.
- **Reward Validation:** Prevents reward payments from exceeding the available challenge pool.
- **Transaction-based State Changes:** Important operations are recorded on the blockchain.

**Note:** BBX faucet functionality is intended for testnet use. The faucet mints 1,000 BBX per wallet every 24 hours.

---

## 📸 Application Demonstration

The application demonstrates the complete bounty lifecycle:

```text
Company
   |
   v
Create Challenge
   |
   v
Fund Challenge with BBX
   |
   v
Hacker Joins Challenge
   |
   v
Submit Vulnerability Report
   |
   v
Admin Reviews Report
   |
   +------ Rejected
   |          |
   |          v
   |      No Reward
   |
   +------ Accepted
              |
              v
        BBX Reward Payment
              |
              v
        Leaderboard Update
```

The demonstration includes wallet connection, challenge management, report submission, administrative review, and cryptocurrency reward distribution.

---

## 🎯 Project Objectives

BugBountyX aims to demonstrate how blockchain technology can improve traditional bug bounty processes through:

- Transparent cryptocurrency-based reward distribution.
- Smart-contract-managed bounty funding.
- Automated reward transfers.
- Role-based platform interactions.
- Verifiable blockchain transactions.
- A decentralized foundation for connecting companies with ethical hackers.

---

## 🔮 Future Improvements

Potential future enhancements include:

- AI-assisted vulnerability report assessment.
- Automated duplicate vulnerability detection.
- On-chain hacker reputation and achievement systems.
- Decentralized dispute resolution.
- Advanced vulnerability severity and reward calculations.
- Support for additional ERC-20 reward tokens.

---

## 👥 Project Information

**Project Name:** BugBountyX  
**Category:** Blockchain / Cybersecurity / Decentralized Applications  
**Blockchain:** Ethereum Sepolia  
**Token Standard:** ERC-20  
**Token Name:** BugBountyX Token  
**Token Symbol:** BBX

---

## 📜 License

This project is developed for educational and academic purposes.
