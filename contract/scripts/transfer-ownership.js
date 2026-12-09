// One-off: transfer SnellOriginPass ownership from the one-time deployer EOA
// to the Binance Agentic Wallet (Option A, runbook §5 follow-up).
const hre = require("hardhat");

const CONTRACT = "0x8d537EC9b43Da7cAe47BeFDCB7CF837162EF215f";
const NEW_OWNER = "0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9";

async function main() {
  const { ethers } = hre;
  const [signer] = await ethers.getSigners();
  const c = await ethers.getContractAt("SnellOriginPass", CONTRACT, signer);
  console.log("Signer:", signer.address);
  console.log("Current owner:", await c.owner());
  const tx = await c.transferOwnership(NEW_OWNER);
  console.log("transferOwnership tx:", tx.hash);
  const receipt = await tx.wait();
  console.log("status:", receipt.status, "gasUsed:", receipt.gasUsed.toString());
  console.log("New owner:", await c.owner());
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
