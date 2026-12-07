// Deploy SnellOriginPass to a live network (BSC mainnet 56 / BSC testnet 97).
//
// !!! DO NOT RUN without Rizky's explicit deploy tap (Safety Rails). !!!
// This script is prepared for the deploy runbook (see ../DEPLOY_RUNBOOK.md).
// It performs NO action unless explicitly invoked with a funded deployer key.
//
// Required env:
//   DEPLOYER_PRIVATE_KEY  deployer wallet key (owner = deployer). Never commit.
//   BASE_URI              metadata base URI, e.g. https://<host>/metadata/
//                         tokenURI = BASE_URI + tokenId + ".json"
// Optional env:
//   AGENT_ID_REGISTRY     Agent ID registry address.
//                         Default mainnet (56): 0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F
//                         On testnet (97) this MUST be set to the mock registry.
//   BSC_RPC_URL           RPC endpoint override.
//
// Usage (when authorised):
//   npx hardhat run scripts/deploy.js --network bsc
const hre = require("hardhat");

const MAINNET_REGISTRY = "0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F";

async function main() {
  const { ethers, network } = hre;
  const chainId = Number((await ethers.provider.getNetwork()).chainId);

  const baseURI = process.env.BASE_URI;
  if (!baseURI) throw new Error("BASE_URI env is required");

  let registry = process.env.AGENT_ID_REGISTRY;
  if (!registry) {
    if (chainId === 56) {
      registry = MAINNET_REGISTRY;
    } else {
      throw new Error("AGENT_ID_REGISTRY env is required on non-mainnet networks");
    }
  }
  if (!ethers.isAddress(registry)) throw new Error(`Invalid registry address: ${registry}`);

  // Constructor reverts on a codeless registry; fail early with a clear message.
  const code = await ethers.provider.getCode(registry);
  if (code === "0x") throw new Error(`Registry ${registry} has no code on chain ${chainId}`);

  const [deployer] = await ethers.getSigners();
  if (!deployer) throw new Error("No deployer signer configured (set DEPLOYER_PRIVATE_KEY)");
  const balance = await ethers.provider.getBalance(deployer.address);

  console.log(`Network: ${network.name} (chainId ${chainId})`);
  console.log(`Deployer (becomes owner): ${deployer.address}`);
  console.log(`Deployer balance: ${ethers.formatEther(balance)} BNB`);
  console.log(`baseURI: ${baseURI}`);
  console.log(`Agent ID registry: ${registry}`);

  const factory = await ethers.getContractFactory("SnellOriginPass");
  const contract = await factory.deploy(baseURI, registry);
  const deployTx = contract.deploymentTransaction();
  await contract.waitForDeployment();
  const receipt = await deployTx.wait();

  const address = await contract.getAddress();
  console.log(`SnellOriginPass deployed: ${address}`);
  console.log(`Deploy tx: ${receipt.hash}`);
  console.log(`Deploy gas used: ${receipt.gasUsed.toString()}`);
  console.log(`Treasury (hardcoded): ${await contract.TREASURY()}`);
  console.log(`Owner: ${await contract.owner()}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
