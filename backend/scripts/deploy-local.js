require("dotenv").config();

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  // Deploy Marketplace with 1% fee
  const Market = await ethers.getContractFactory("Marketplace");
  const market = await Market.deploy(1);
  await market.deployed();
  console.log("Marketplace:", market.address);
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
