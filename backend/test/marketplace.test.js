const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NFT + Marketplace end-to-end", function() {
  let nft, market, owner, buyer;
  const PRICE = ethers.utils.parseEther("0.1"); // 0.1 ETH

  beforeEach(async () => {
    // Get two accounts from local network
    [owner, buyer] = await ethers.getSigners();

    // Deploy NFT contract
    const NFT = await ethers.getContractFactory("NFT");
    nft = await NFT.deploy();
    await nft.deployed();

    // Deploy Marketplace with 1% fee
    const Market = await ethers.getContractFactory("Marketplace");
    market = await Market.deploy(1);
    await market.deployed();
  });

  it("should mint, list and buy a new NFT", async () => {
    // Mint the NFT first
    const tokenUri = "ipfs://QmWHidpsshtF4Dy4sEGQGUL5quFemrEMKssAKoszcM5Rmk/1.json";
    await nft.mint(tokenUri);
    
    // Approve for sale
    await nft.approve(market.address, 1);

    // List it
    await market.makeItem(nft.address, 1, PRICE);

    expect((await market.itemCount()).toNumber()).to.equal(1);

    // Buy it
    const total = await market.getTotalPrice(1);
    await market.connect(buyer).purchaseItem(1, { value: total });

    // Check ownership
    expect(await nft.ownerOf(1)).to.equal(buyer.address);
  });
});