require('dotenv').config()
const hre = require('hardhat')

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  const NFT_ADDRESS = process.env.NFT_CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  const MARKET_ADDRESS = process.env.MARKETPLACE_CONTRACT_ADDRESS || "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";

  const nft = await hre.ethers.getContractAt("NFT", NFT_ADDRESS);
  const market = await hre.ethers.getContractAt("Marketplace", MARKET_ADDRESS);

  // Give blanket approval
  console.log("🔑 Setting approval for all NFTs to marketplace…");
  await (await nft.connect(deployer).setApprovalForAll(MARKET_ADDRESS, true)).wait();

  // Mint & List
  for (let i = 1; i <= 5; i++) {
    const tokenUri = `ipfs://QmWHidpsshtF4Dy4sEGQGUL5quFemrEMKssAKoszcM5Rmk/${i}.json`;

    // Mint
    const tx = await nft.connect(deployer).mint(tokenUri);
    const receipt = await tx.wait();
    console.log("✅ Transaction mined:", receipt.transactionHash);
    console.log(`✅ Minted token ${i}`);

    if (i % 2 === 0) {
      // List for ETH price
      const price = hre.ethers.utils.parseEther("" + i * 0.1);
      await (
        await market
          .connect(deployer)
          .makeItem(
            NFT_ADDRESS,
            i,
            price
          )
      ).wait();
      console.log(`🛒 Listed token ${i} for ${price} ETH`);
    }
  }

  console.log("🎉 Done minting & listing NFTs!");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});