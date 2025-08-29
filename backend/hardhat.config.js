require("@nomiclabs/hardhat-ethers");
module.exports = {
  solidity: "0.8.24",
  networks: {
    hardhat: {
      chainId: 1337
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 1337,
      blockGasLimit: 30_000_000,
      initialBaseFeePerGas: 0
    },
    sepolia: {
      url: "https://ethereum-sepolia.rpc.subquery.network/public",
      chainId: 11155111,
      blockGasLimit: 59941294,
      initialBaseFeePerGas: 0,
      accounts:["0xd11c692290c9480f2df05170a2cb36dee2e46a118bf7af50c25efe0aba7df86b"]
    }
  }
};
