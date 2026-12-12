// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title BugBountyX - bug bounty challenges paid in BBX (ERC-20)
/// @dev The owner of this contract is the platform admin who reviews reports.
contract BugBountyX is Ownable, ReentrancyGuard {
    enum Status { Pending, Accepted, Rejected }

    struct Challenge {
        address company;
        string title;
        string description;
        uint256 pool;      // BBX tokens still available as rewards
        bool open;
    }

    struct Report {
        uint256 challengeId;
        address hacker;
        string details;
        uint256 reward;
        Status status;
    }

    IERC20 public immutable token;
    Challenge[] public challenges;
    Report[] public reports;

    mapping(uint256 => mapping(address => bool)) public joined;
    mapping(address => uint256) public earned;      // total BBX earned (leaderboard)
    mapping(address => uint256) public bugsFound;   // accepted reports
    address[] private hackers;
    mapping(address => bool) private isHacker;

    event ChallengeCreated(uint256 indexed id, address indexed company, string title);
    event ChallengeFunded(uint256 indexed id, address indexed from, uint256 amount);
    event ChallengeJoined(uint256 indexed id, address indexed hacker);
    event ReportSubmitted(uint256 indexed reportId, uint256 indexed challengeId, address indexed hacker);
    event ReportReviewed(uint256 indexed reportId, bool accepted, uint256 reward);
    event ChallengeClosed(uint256 indexed id, uint256 refunded);

    constructor(address token_) Ownable(msg.sender) {
        require(token_ != address(0), "Bad token");
        token = IERC20(token_);
    }

    // ---------- Company ----------
    function createChallenge(string calldata title, string calldata description) external returns (uint256 id) {
        require(bytes(title).length > 0, "Title required");
        challenges.push(Challenge(msg.sender, title, description, 0, true));
        id = challenges.length - 1;
        emit ChallengeCreated(id, msg.sender, title);
    }

    /// @notice Add BBX to a challenge. Caller must first approve() this contract on the token.
    function fundChallenge(uint256 id, uint256 amount) external nonReentrant {
        Challenge storage c = _open(id);
        require(msg.sender == c.company, "Only company");
        require(amount > 0, "Amount is 0");
        c.pool += amount;
        require(token.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        emit ChallengeFunded(id, msg.sender, amount);
    }

    /// @notice Close a challenge and refund the unspent pool to the company.
    function closeChallenge(uint256 id) external nonReentrant {
        Challenge storage c = _open(id);
        require(msg.sender == c.company, "Only company");
        uint256 refund = c.pool;
        c.pool = 0;
        c.open = false;
        if (refund > 0) require(token.transfer(c.company, refund), "Refund failed");
        emit ChallengeClosed(id, refund);
    }

    // ---------- Hacker ----------
    function joinChallenge(uint256 id) external {
        _open(id);
        require(!joined[id][msg.sender], "Already joined");
        joined[id][msg.sender] = true;
        emit ChallengeJoined(id, msg.sender);
    }

    function submitReport(uint256 id, string calldata details) external returns (uint256 reportId) {
        _open(id);
        require(joined[id][msg.sender], "Join first");
        require(bytes(details).length > 0, "Details required");
        reports.push(Report(id, msg.sender, details, 0, Status.Pending));
        reportId = reports.length - 1;
        emit ReportSubmitted(reportId, id, msg.sender);
    }

    // ---------- Admin ----------
    /// @notice Accept (and pay `reward` BBX from the challenge pool) or reject a report.
    function reviewReport(uint256 reportId, bool accept, uint256 reward) external onlyOwner nonReentrant {
        require(reportId < reports.length, "No such report");
        Report storage r = reports[reportId];
        require(r.status == Status.Pending, "Already reviewed");

        if (accept) {
            Challenge storage c = challenges[r.challengeId];
            require(reward > 0 && reward <= c.pool, "Reward exceeds pool");
            c.pool -= reward;
            r.status = Status.Accepted;
            r.reward = reward;
            if (!isHacker[r.hacker]) { isHacker[r.hacker] = true; hackers.push(r.hacker); }
            earned[r.hacker] += reward;
            bugsFound[r.hacker] += 1;
            require(token.transfer(r.hacker, reward), "Payout failed");
        } else {
            r.status = Status.Rejected;
        }
        emit ReportReviewed(reportId, accept, accept ? reward : 0);
    }

    // ---------- Views ----------
    function challengeCount() external view returns (uint256) { return challenges.length; }
    function reportCount() external view returns (uint256) { return reports.length; }

    function getLeaderboard() external view returns (address[] memory, uint256[] memory, uint256[] memory) {
        uint256 n = hackers.length;
        address[] memory a = new address[](n);
        uint256[] memory e = new uint256[](n);
        uint256[] memory b = new uint256[](n);
        for (uint256 i = 0; i < n; i++) { a[i] = hackers[i]; e[i] = earned[a[i]]; b[i] = bugsFound[a[i]]; }
        return (a, e, b); // sorted by earnings in the frontend
    }

    function _open(uint256 id) internal view returns (Challenge storage c) {
        require(id < challenges.length, "No such challenge");
        c = challenges[id];
        require(c.open, "Challenge closed");
    }
}
