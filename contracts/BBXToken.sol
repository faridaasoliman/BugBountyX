// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title BugBountyX Token (BBX) - ERC-20 reward currency of the platform
contract BBXToken is ERC20 {
    uint256 public constant FAUCET_AMOUNT = 1000 ether;
    mapping(address => uint256) public lastClaim;

    constructor() ERC20("BugBountyX Token", "BBX") {
        _mint(msg.sender, 1_000_000 ether);
    }

    /// @notice Testnet faucet so companies can get tokens to fund challenges (once per day).
    function faucet() external {
        require(block.timestamp >= lastClaim[msg.sender] + 1 days, "Faucet: wait 24h");
        lastClaim[msg.sender] = block.timestamp;
        _mint(msg.sender, FAUCET_AMOUNT);
    }
}
