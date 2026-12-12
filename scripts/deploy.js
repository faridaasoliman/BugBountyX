const hre = require("hardhat");
const fs = require("fs");
async function main() {
  const token = await hre.ethers.deployContract("BBXToken");
  await token.waitForDeployment();
  const bounty = await hre.ethers.deployContract("BugBountyX", [await token.getAddress()]);
  await bounty.waitForDeployment();
  const out = `VITE_TOKEN=${await token.getAddress()}\nVITE_BOUNTY=${await bounty.getAddress()}\n`;
  fs.writeFileSync("frontend/.env", out);
  console.log("Deployed on", hre.network.name, "\n" + out, "(saved to frontend/.env)");
}
main().catch((e) => { console.error(e); process.exit(1); });
