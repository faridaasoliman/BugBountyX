const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("BugBountyX", () => {
  let token, bounty, admin, company, hacker, other;
  const E = ethers.parseEther;

  beforeEach(async () => {
    [admin, company, hacker, other] = await ethers.getSigners();
    token = await ethers.deployContract("BBXToken");
    bounty = await ethers.deployContract("BugBountyX", [await token.getAddress()]);
    await token.transfer(company.address, E("1000"));
    await bounty.connect(company).createChallenge("Find XSS", "Test our login page");
    await token.connect(company).approve(await bounty.getAddress(), E("500"));
    await bounty.connect(company).fundChallenge(0, E("500"));
  });

  it("creates and funds a challenge with ERC-20 tokens", async () => {
    expect((await bounty.challenges(0)).pool).to.equal(E("500"));
    expect(await token.balanceOf(await bounty.getAddress())).to.equal(E("500"));
  });

  it("rejects funding by non-company or without allowance", async () => {
    await expect(bounty.connect(hacker).fundChallenge(0, E("1"))).to.be.revertedWith("Only company");
    await expect(bounty.connect(company).fundChallenge(0, E("501"))).to.be.reverted;
  });

  it("requires joining before submitting a report", async () => {
    await expect(bounty.connect(hacker).submitReport(0, "XSS in /login")).to.be.revertedWith("Join first");
    await bounty.connect(hacker).joinChallenge(0);
    await expect(bounty.connect(hacker).joinChallenge(0)).to.be.revertedWith("Already joined");
    await expect(bounty.connect(hacker).submitReport(0, "XSS in /login")).to.emit(bounty, "ReportSubmitted");
  });

  it("pays the hacker when admin accepts", async () => {
    await bounty.connect(hacker).joinChallenge(0);
    await bounty.connect(hacker).submitReport(0, "XSS in /login");
    await bounty.reviewReport(0, true, E("200"));
    expect(await token.balanceOf(hacker.address)).to.equal(E("200"));
    expect((await bounty.challenges(0)).pool).to.equal(E("300"));
    expect((await bounty.reports(0)).status).to.equal(1);
  });

  it("does not pay when admin rejects", async () => {
    await bounty.connect(hacker).joinChallenge(0);
    await bounty.connect(hacker).submitReport(0, "not a bug");
    await bounty.reviewReport(0, false, 0);
    expect(await token.balanceOf(hacker.address)).to.equal(0);
    expect((await bounty.reports(0)).status).to.equal(2);
  });

  it("only admin can review; no double review; reward capped by pool", async () => {
    await bounty.connect(hacker).joinChallenge(0);
    await bounty.connect(hacker).submitReport(0, "bug");
    await expect(bounty.connect(company).reviewReport(0, true, E("10"))).to.be.reverted;
    await expect(bounty.reviewReport(0, true, E("501"))).to.be.revertedWith("Reward exceeds pool");
    await bounty.reviewReport(0, true, E("10"));
    await expect(bounty.reviewReport(0, true, E("10"))).to.be.revertedWith("Already reviewed");
  });

  it("builds the leaderboard from accepted reports", async () => {
    await bounty.connect(hacker).joinChallenge(0);
    await bounty.connect(other).joinChallenge(0);
    await bounty.connect(hacker).submitReport(0, "a");
    await bounty.connect(other).submitReport(0, "b");
    await bounty.reviewReport(0, true, E("50"));
    await bounty.reviewReport(1, true, E("100"));
    const [addrs, earned, bugs] = await bounty.getLeaderboard();
    expect(addrs.length).to.equal(2);
    expect(earned[1]).to.equal(E("100"));
    expect(bugs[0]).to.equal(1);
  });

  it("refunds the remaining pool when the company closes a challenge", async () => {
    await bounty.connect(company).closeChallenge(0);
    expect(await token.balanceOf(company.address)).to.equal(E("1000"));
    await expect(bounty.connect(hacker).joinChallenge(0)).to.be.revertedWith("Challenge closed");
  });

  it("faucet mints once per day", async () => {
    await token.connect(other).faucet();
    expect(await token.balanceOf(other.address)).to.equal(E("1000"));
    await expect(token.connect(other).faucet()).to.be.revertedWith("Faucet: wait 24h");
  });
});
