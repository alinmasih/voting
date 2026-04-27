import hre from "hardhat";

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  const title = "DAO Governance 2026";
  const description = "Annual budget approval and leadership election.";
  const whitelistOnly = false;
  const adminKey = "VOTE_SECRET_2026";
  const hashedKey = hre.ethers.keccak256(hre.ethers.toUtf8Bytes(adminKey));

  const Voting = await hre.ethers.getContractFactory("Voting");
  const voting = await Voting.deploy(title, description, whitelistOnly, hashedKey);

  await voting.waitForDeployment();

  const address = await voting.getAddress();
  console.log("Voting contract deployed to:", address);

  // Add some dummy candidates
  const candidates = ["Approve Budget Proposal", "Reject Budget Proposal", "Abstain"];
  for (const name of candidates) {
    const tx = await voting.addCandidate(name);
    await tx.wait();
    console.log(`Added candidate: ${name}`);
  }

  console.log("Deployment and initialization complete.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
