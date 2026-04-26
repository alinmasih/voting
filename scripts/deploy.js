import pkg from "hardhat";
const { ethers } = pkg;

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);

  const VotingProtocol = await ethers.getContractFactory("VotingProtocol");
  
  // Example initialization parameters
  const title = "DAO Governance 2026";
  const description = "Vote on the next major protocol upgrade and treasury allocation.";
  const useWhitelist = false; // Set to false for open voting (one-wallet-one-vote)

  const contract = await VotingProtocol.deploy(title, description, useWhitelist);

  await contract.waitForDeployment();

  console.log("VotingProtocol deployed to:", await contract.getAddress());
  
  // Add some sample candidates
  console.log("Adding sample candidates...");
  await contract.addCandidate("Upgrade A: Scalability Focus", "Focus on L2 integration and gas optimization.");
  await contract.addCandidate("Upgrade B: Privacy Focus", "Focus on zero-knowledge proofs and anonymous transactions.");
  
  console.log("Deployment and initialization complete.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
