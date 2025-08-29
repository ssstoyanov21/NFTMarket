import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { getIpfsUrl } from '../utils/ipfs.js';
import NftCard from './NftCard.jsx';
import ListingModal from './ListingModal.jsx';

export default function Portfolio({ signer, market, nft, address }) {
  const [ownedNfts, setOwnedNfts] = useState([]);
  const [listedNfts, setListedNfts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelingItemId, setCancelingItemId] = useState(null);
  const [listingModalOpen, setListingModalOpen] = useState(false);
  const [selectedNft, setSelectedNft] = useState(null);
  const [listingLoading, setListingLoading] = useState(false);

  useEffect(() => {
    if (signer && address) {
      loadPortfolio();
    }
  }, [signer, address]);

  async function loadPortfolio() {
    try {
      setLoading(true);
      
      // Get user's listed NFTs first
      const itemCount = await market.itemCount();
      const listed = [];
      
      for (let i = 1; i <= itemCount.toNumber(); i++) {
        const item = await market.items(i);
        
        if (item.seller.toLowerCase() === address.toLowerCase() && !item.sold) {
          const tokenURI = await nft.tokenURI(item.tokenId);
          const localTokenURI = getIpfsUrl(tokenURI);
          const res = await fetch(localTokenURI);
          const meta = await res.json();
          
          const totalPrice = await market.getTotalPrice(item.itemId);
          
          listed.push({
            itemId: item.itemId.toNumber(),
            tokenId: item.tokenId.toNumber(),
            price: ethers.utils.formatEther(item.price),
            totalPrice: ethers.utils.formatEther(totalPrice),
            name: meta.name,
            image: meta.image,
            tokenURI: localTokenURI
          });
        }
      }
      
      setListedNfts(listed);

      // Get user's owned NFTs by checking ownership of existing tokens
      const owned = [];
      const tokenCount = await nft.tokenCount();
      
      for (let tokenId = 1; tokenId <= tokenCount.toNumber(); tokenId++) {
        try {
          const owner = await nft.ownerOf(tokenId);
          if (owner.toLowerCase() === address.toLowerCase()) {
            // Check if this token is not currently listed
            const isListed = listed.some(item => item.tokenId === tokenId);
            if (!isListed) {
              const tokenURI = await nft.tokenURI(tokenId);
              const localTokenURI = getIpfsUrl(tokenURI);
              const res = await fetch(localTokenURI);
              const meta = await res.json();
              
              owned.push({
                tokenId: tokenId,
                name: meta.name,
                image: meta.image,
                tokenURI: localTokenURI
              });
            }
          }
        } catch (error) {
          console.error(`Error checking token ${tokenId}:`, error);
          continue;
        }
      }
      
      setOwnedNfts(owned);
    } catch (error) {
      console.error('Error loading portfolio:', error);
    } finally {
      setLoading(false);
    }
  }

  async function cancelListing(itemId) {
    try {
      setCancelingItemId(itemId);
      const tx = await market.connect(signer).delistItem(itemId);
      await tx.wait();
      await loadPortfolio(); // Reload after cancellation
      setCancelingItemId(null);
    } catch (error) {
      console.error('Error canceling listing:', error);
      setCancelingItemId(null);
    }
  }

  async function listNft(tokenId, priceInWei) {
    try {
      setListingLoading(true);
      
      // First approve the marketplace to transfer the NFT
      const approveTx = await nft.connect(signer).approve(market.address, tokenId);
      await approveTx.wait();
      
      // Then list the NFT on the marketplace
      const listTx = await market.connect(signer).makeItem(nft.address, tokenId, priceInWei);
      await listTx.wait();
      
      // Reload portfolio to reflect changes
      await loadPortfolio();
      
      // Close modal
      setListingModalOpen(false);
      setSelectedNft(null);
    } catch (error) {
      console.error('Error listing NFT:', error);
    } finally {
      setListingLoading(false);
    }
  }

  function openListingModal(nft) {
    setSelectedNft(nft);
    setListingModalOpen(true);
  }

  if (!address) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">Please connect your wallet to view your portfolio.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="spinner mx-auto"></div>
        <p className="text-gray-600 mt-4">Loading your portfolio...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Your Portfolio</h1>
        <p className="text-gray-600">
          {address.substring(0, 6)}...{address.substring(address.length - 4)}
        </p>
      </div>

      {/* Listed NFTs */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Listed for Sale</h2>
        {listedNfts.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No NFTs currently listed for sale.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listedNfts.map((nft) => (
              <NftCard
                key={nft.itemId}
                nft={nft}
                buttonConfig={{
                  text: cancelingItemId === nft.itemId ? 'Canceling...' : 'Cancel Listing',
                  variant: 'danger',
                  onClick: (nft) => cancelListing(nft.itemId),
                  disabled: cancelingItemId === nft.itemId
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Owned NFTs */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Your NFTs</h2>
        {ownedNfts.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No NFTs owned yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ownedNfts.map((nft) => (
              <NftCard
                key={nft.tokenId}
                nft={nft}
                buttonConfig={{
                  text: 'List for Sale',
                  variant: 'success',
                  onClick: openListingModal
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Listing Modal */}
      <ListingModal
        isOpen={listingModalOpen}
        onClose={() => {
          setListingModalOpen(false);
          setSelectedNft(null);
        }}
        nft={selectedNft}
        onList={listNft}
        loading={listingLoading}
      />
    </div>
  );
} 