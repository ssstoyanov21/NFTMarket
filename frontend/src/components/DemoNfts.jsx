import React, { useState } from 'react';
import NftCard from './NftCard.jsx';
import { ethers } from 'ethers';

export default function DemoNfts({ items, openModal, address, market, signer, onBuySuccess, setStatus }) {
  const [loadingItemId, setLoadingItemId] = useState(null);

  const handleBuy = async (nft) => {
    try {
      setLoadingItemId(nft.itemId);
      setStatus('Purchasing…');
      const total = await market.getTotalPrice(nft.itemId);
      await market.connect(signer).purchaseItem(nft.itemId, { value: total });
      setStatus('✅ Purchased!');
      // Call the parent's reload function
      if (onBuySuccess) {
        onBuySuccess();
      }
    } catch (error) {
      console.error('Error buying NFT:', error);
      setStatus('❌ Purchase failed');
    } finally {
      setLoadingItemId(null);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">All NFTs</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(item => {
          const isSeller = address && item.seller.toLowerCase() === address.toLowerCase();
          const isLoading = loadingItemId === item.itemId;
          
          return (
            <NftCard
              key={item.itemId}
              nft={item}
              onClick={openModal}
              showSeller={true}
              isSeller={isSeller}
              buttonConfig={{
                text: isSeller ? 'Your NFT' : (isLoading ? 'Purchasing...' : 'Buy Now'),
                onClick: isSeller ? null : handleBuy,
                disabled: isSeller || isLoading,
                variant: isSeller ? 'success' : 'primary'
              }}
            />
          );
        })}
      </div>
    </div>
  );
}