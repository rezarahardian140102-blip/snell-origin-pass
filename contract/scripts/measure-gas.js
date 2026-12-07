// Local-only gas measurement on Hardhat's in-process chain (chainId 31337).
// Deploys the mock registry + SnellOriginPass, then measures gasUsed for
// deploy, claimFree() and checkIn(). No live network, no real funds.
// Usage: npx hardhat run scripts/measure-gas.js
const hre = require("hardhat");

async function main() {
  const { ethers } = hre;
  const [deployer, alice] = await ethers.getSigners();

  const Mock = await ethers.getContractFactory("MockAgentIdRegistry");
  const registry = await Mock.deploy();
  await registry.waitForDeployment();
  await (await registry.mint(alice.address)).wait();

  const Pass = await ethers.getContractFactory("SnellOriginPass");
  const pass = await Pass.deploy("https://example.test/", await registry.getAddress());
  const deployReceipt = await pass.deploymentTransaction().wait();
  console.log(`deploy gasUsed: ${deployReceipt.gasUsed.toString()}`);

  const claimReceipt = await (await pass.connect(alice).claimFree()).wait();
  console.log(`claimFree gasUsed: ${claimReceipt.gasUsed.toString()}`);

  const checkInReceipt = await (await pass.connect(alice).checkIn()).wait();
  console.log(`checkIn gasUsed: ${checkInReceipt.gasUsed.toString()}`);

  const extraReceipt = await (await pass.connect(alice).mintExtra(1, { value: ethers.parseEther("0.0004") })).wait();
  console.log(`mintExtra(1) gasUsed: ${extraReceipt.gasUsed.toString()}`);

  console.log(`deployer: ${deployer.address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
