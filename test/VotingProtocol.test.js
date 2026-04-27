import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;

describe("VotingProtocol", function () {
  let VotingProtocol;
  let contract;
  let admin;
  let voter1;
  let voter2;
  let candidate1Name = "Alice";
  let candidate2Name = "Bob";

  beforeEach(async function () {
    [admin, voter1, voter2] = await ethers.getSigners();
    VotingProtocol = await ethers.getContractFactory("VotingProtocol");
    contract = await VotingProtocol.deploy("General Election", "Testing the voting system", true);
  });

  describe("Deployment", function () {
    it("Should set the correct admin", async function () {
      expect(await contract.admin()).to.equal(admin.address);
    });

    it("Should start in Created state", async function () {
      expect(await contract.state()).to.equal(0); // State.Created
    });
  });

  describe("Candidate Management", function () {
    it("Should allow admin to add candidates in Created state", async function () {
      await contract.addCandidate(candidate1Name, "Manifesto Alice");
      expect(await contract.getCandidatesCount()).to.equal(1);
      const [name] = await contract.getCandidate(0);
      expect(name).to.equal(candidate1Name);
    });

    it("Should prevent non-admins from adding candidates", async function () {
      await expect(
        contract.connect(voter1).addCandidate(candidate1Name, "Manifesto Alice")
      ).to.be.revertedWith("AccessControl: restricted to admin");
    });
  });

  describe("Voting Logic", function () {
    beforeEach(async function () {
      await contract.addCandidate(candidate1Name, "Manifesto Alice");
      await contract.addCandidate(candidate2Name, "Manifesto Bob");
      await contract.whitelistVoter(voter1.address);
    });

    it("Should prevent voting when state is Created", async function () {
      await expect(contract.connect(voter1).vote(0)).to.be.revertedWith(
        "Lifecycle: invalid state for this action"
      );
    });

    it("Should allow whitelisted voters to vote in Active state", async function () {
      await contract.startElection();
      await contract.connect(voter1).vote(0);
      const [, , voteCount] = await contract.getCandidate(0);
      expect(voteCount).to.equal(1);
    });

    it("Should prevent double voting", async function () {
      await contract.startElection();
      await contract.connect(voter1).vote(0);
      await expect(contract.connect(voter1).vote(0)).to.be.revertedWith(
        "Security: Already voted"
      );
    });

    it("Should prevent non-whitelisted voters from voting", async function () {
      await contract.startElection();
      await expect(contract.connect(voter2).vote(0)).to.be.revertedWith(
        "Auth: Voter not whitelisted"
      );
    });
  });

  describe("Lifecycle", function () {
    it("Should lock candidate addition after start", async function () {
      await contract.addCandidate(candidate1Name, "Manifesto Alice");
      await contract.addCandidate(candidate2Name, "Manifesto Bob");
      await contract.startElection();
      await expect(
        contract.addCandidate("Charlie", "Manifesto Charlie")
      ).to.be.revertedWith("Lifecycle: invalid state for this action");
    });

    it("Should prevent voting after election ends", async function () {
      await contract.addCandidate(candidate1Name, "Manifesto Alice");
      await contract.addCandidate(candidate2Name, "Manifesto Bob");
      await contract.whitelistVoter(voter1.address);
      await contract.startElection();
      await contract.endElection();
      await expect(contract.connect(voter1).vote(0)).to.be.revertedWith(
        "Lifecycle: invalid state for this action"
      );
    });
  });
});
