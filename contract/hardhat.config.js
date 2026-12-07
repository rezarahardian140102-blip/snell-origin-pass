require('@nomicfoundation/hardhat-ethers');
require('@nomicfoundation/hardhat-chai-matchers');
const { subtask } = require('hardhat/config');
const { TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD } = require('hardhat/builtin-tasks/task-names');
subtask(TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD).setAction(async ({ solcVersion }, hre, runSuper) => {
  if (solcVersion === '0.8.24') return { compilerPath: require.resolve('solc/soljson.js'), isSolcJs: true, version: solcVersion, longVersion: require('solc').version() };
  return runSuper();
});
const deployerKey = process.env.DEPLOYER_PRIVATE_KEY;
module.exports = { solidity: { version: '0.8.24', settings: { optimizer: { enabled: true, runs: 200 }, evmVersion: 'paris' } }, networks: { hardhat: { chainId: 31337, initialDate: "1970-01-01T00:00:00Z" }, bsc: { url: process.env.BSC_RPC_URL || 'https://bsc-dataseed.binance.org', chainId: 56, accounts: deployerKey ? [deployerKey] : [] }, bscTestnet: { url: process.env.BSC_TESTNET_RPC_URL || 'https://data-seed-prebsc-1-s1.binance.org:8545', chainId: 97, accounts: deployerKey ? [deployerKey] : [] } }, mocha: { timeout: 180000 } };
