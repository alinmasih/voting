// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title VotingProtocol
 * @dev A production-grade, trust-minimized voting protocol for DAOs and elections.
 */
contract VotingProtocol {
    enum State { Created, Active, Ended }

    struct Candidate {
        uint256 id;
        string name;
        string manifest; // Link to candidate details or manifesto
        uint256 voteCount;
    }

    struct Voter {
        bool isRegistered;
        bool hasVoted;
        uint256 votedCandidateId;
    }

    string public electionTitle;
    string public electionDescription;
    address public admin;
    State public state;
    bool public useWhitelist;

    Candidate[] public candidates;
    mapping(address => Voter) public voters;
    address[] public registeredVoters; // For enumeration if needed

    event ElectionCreated(string title, string description, address admin);
    event CandidateAdded(uint256 id, string name);
    event VoterWhitelisted(address voter);
    event ElectionStarted();
    event ElectionEnded();
    event VoteCast(address indexed voter, uint256 candidateId);

    modifier onlyAdmin() {
        require(msg.sender == admin, "AccessControl: restricted to admin");
        _;
    }

    modifier inState(State _state) {
        require(state == _state, "Lifecycle: invalid state for this action");
        _;
    }

    /**
     * @dev Initializes the election with title, description, and settings.
     */
    constructor(string memory _title, string memory _description, bool _useWhitelist) {
        admin = msg.sender;
        electionTitle = _title;
        electionDescription = _description;
        useWhitelist = _useWhitelist;
        state = State.Created;
        
        emit ElectionCreated(_title, _description, msg.sender);
    }

    /**
     * @dev Add a new candidate. Can only be done before election starts.
     */
    function addCandidate(string memory _name, string memory _manifest) external onlyAdmin inState(State.Created) {
        uint256 candidateId = candidates.length;
        candidates.push(Candidate({
            id: candidateId,
            name: _name,
            manifest: _manifest,
            voteCount: 0
        }));
        
        emit CandidateAdded(candidateId, _name);
    }

    /**
     * @dev Whitelist a voter. Only relevant if useWhitelist is true.
     */
    function whitelistVoter(address _voter) external onlyAdmin inState(State.Created) {
        require(!voters[_voter].isRegistered, "Voter already registered");
        voters[_voter].isRegistered = true;
        registeredVoters.push(_voter);
        
        emit VoterWhitelisted(_voter);
    }

    /**
     * @dev Transition election to Active. Locks configuration.
     */
    function startElection() external onlyAdmin inState(State.Created) {
        require(candidates.length >= 2, "Setup: At least 2 candidates required");
        state = State.Active;
        
        emit ElectionStarted();
    }

    /**
     * @dev End the election. Results are final.
     */
    function endElection() external onlyAdmin inState(State.Active) {
        state = State.Ended;
        
        emit ElectionEnded();
    }

    /**
     * @dev Cast a vote for a candidate.
     */
    function vote(uint256 _candidateId) external inState(State.Active) {
        Voter storage sender = voters[msg.sender];
        
        if (useWhitelist) {
            require(sender.isRegistered, "Auth: Voter not whitelisted");
        }
        
        require(!sender.hasVoted, "Security: Already voted");
        require(_candidateId < candidates.length, "Data: Invalid candidate ID");

        sender.hasVoted = true;
        sender.votedCandidateId = _candidateId;
        candidates[_candidateId].voteCount++;

        emit VoteCast(msg.sender, _candidateId);
    }

    /**
     * @dev Get total candidates.
     */
    function getCandidatesCount() external view returns (uint256) {
        return candidates.length;
    }

    /**
     * @dev Get candidate details.
     */
    function getCandidate(uint256 _id) external view returns (string memory name, string memory manifest, uint256 voteCount) {
        require(_id < candidates.length, "Data: Not found");
        Candidate memory c = candidates[_id];
        return (c.name, c.manifest, c.voteCount);
    }

    /**
     * @dev Remove a candidate. Can only be done before election starts.
     */
    function removeCandidate(uint256 _id) external onlyAdmin inState(State.Created) {
        require(_id < candidates.length, "Data: Not found");
        
        // Move the last element to the deleted spot and pop
        candidates[_id] = candidates[candidates.length - 1];
        candidates[_id].id = _id; // Update the ID of the moved candidate
        candidates.pop();
    }

    /**
     * @dev Reset the election to start a new cycle.
     */
    function resetElection(string memory _newTitle, string memory _newDescription) external onlyAdmin inState(State.Ended) {
        electionTitle = _newTitle;
        electionDescription = _newDescription;
        state = State.Created;
        
        // Clear candidates
        delete candidates;
        
        // Note: Clearing voters in a mapping is complex in Solidity without a tracking array.
        // We will use the registeredVoters array to clear the voters mapping.
        for (uint256 i = 0; i < registeredVoters.length; i++) {
            delete voters[registeredVoters[i]];
        }
        delete registeredVoters;
        
        emit ElectionCreated(_newTitle, _newDescription, msg.sender);
    }
    /**
     * @dev Reset the election but KEEP the candidate list.
     */
    function restartElection() external onlyAdmin inState(State.Ended) {
        state = State.Created;
        
        // Reset vote counts for all candidates
        for (uint256 i = 0; i < candidates.length; i++) {
            candidates[i].voteCount = 0;
        }
        
        // Clear voters
        for (uint256 i = 0; i < registeredVoters.length; i++) {
            delete voters[registeredVoters[i]];
        }
        delete registeredVoters;
        
        emit ElectionStarted();
    }
}
