// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Voting
 * @dev A decentralized voting contract with dynamic admin management and candidate controls.
 */
contract Voting {
    enum State { Created, Active, Ended }

    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }

    struct Election {
        string title;
        string description;
        State state;
        uint256 totalVotes;
    }

    address public admin;
    bytes32 private hashedAdminKey;
    uint256 public electionId;
    Election public election;
    Candidate[] public candidates;
    
    mapping(uint256 => mapping(address => bool)) public isWhitelisted;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    bool public whitelistOnly;

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only authorized admin can call this.");
        _;
    }

    modifier inState(State _state) {
        require(election.state == _state, "Invalid election state");
        _;
    }

    event ElectionCreated(uint256 indexed electionId, string title, string description);
    event CandidateAdded(uint256 id, string name);
    event ElectionStarted();
    event ElectionEnded();
    event VoteCast(address indexed voter, uint256 candidateId);
    event AdminClaimed(address indexed newAdmin);

    constructor(string memory _title, string memory _description, bool _whitelistOnly, bytes32 _hashedKey) {
        admin = msg.sender;
        hashedAdminKey = _hashedKey;
        electionId = 1;
        _setupElection(_title, _description, _whitelistOnly);
    }

    function _setupElection(string memory _title, string memory _description, bool _whitelistOnly) internal {
        election = Election({
            title: _title,
            description: _description,
            state: State.Created,
            totalVotes: 0
        });
        whitelistOnly = _whitelistOnly;
        delete candidates;
        emit ElectionCreated(electionId, _title, _description);
    }

    function becomeAdmin(string memory _key) external {
        require(keccak256(abi.encodePacked(_key)) == hashedAdminKey, "Invalid admin key");
        admin = msg.sender;
        emit AdminClaimed(msg.sender);
    }

    function resetElection(string memory _title, string memory _description, bool _whitelistOnly) external onlyAdmin {
        electionId++;
        _setupElection(_title, _description, _whitelistOnly);
    }

    function addCandidate(string memory _name) external onlyAdmin inState(State.Created) {
        uint256 candidateId = candidates.length;
        candidates.push(Candidate({
            id: candidateId,
            name: _name,
            voteCount: 0
        }));
        emit CandidateAdded(candidateId, _name);
    }

    function removeCandidate(uint256 _index) external onlyAdmin inState(State.Created) {
        require(_index < candidates.length, "Invalid candidate index");
        candidates[_index] = candidates[candidates.length - 1];
        candidates.pop();
        for (uint256 i = 0; i < candidates.length; i++) {
            candidates[i].id = i;
        }
    }

    function addVoters(address[] calldata _voters) external onlyAdmin {
        for (uint256 i = 0; i < _voters.length; i++) {
            isWhitelisted[electionId][_voters[i]] = true;
        }
    }

    function startElection() external onlyAdmin inState(State.Created) {
        require(candidates.length >= 2, "Need at least 2 candidates");
        election.state = State.Active;
        emit ElectionStarted();
    }

    function endElection() external onlyAdmin inState(State.Active) {
        election.state = State.Ended;
        emit ElectionEnded();
    }

    function vote(uint256 _candidateId) external inState(State.Active) {
        require(!hasVoted[electionId][msg.sender], "Already voted");
        if (whitelistOnly) {
            require(isWhitelisted[electionId][msg.sender], "Not whitelisted");
        }
        require(_candidateId < candidates.length, "Invalid candidate");

        hasVoted[electionId][msg.sender] = true;
        candidates[_candidateId].voteCount++;
        election.totalVotes++;

        emit VoteCast(msg.sender, _candidateId);
    }

    function getCandidates() external view returns (Candidate[] memory) {
        return candidates;
    }

    function getElectionDetails() external view returns (
        string memory title, 
        string memory description, 
        State state, 
        uint256 totalVotes,
        bool isWhitelistOnly,
        uint256 currentElectionId
    ) {
        return (
            election.title, 
            election.description, 
            election.state, 
            election.totalVotes,
            whitelistOnly,
            electionId
        );
    }

    function checkHasVoted(address _voter) external view returns (bool) {
        return hasVoted[electionId][_voter];
    }
}
