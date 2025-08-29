import React from 'react';
import { getIpfsUrl } from '../utils/ipfs.js';

export default function NftCard({ 
  nft, 
  buttonConfig = null, 
  onClick = null,
  showSeller = false,
  isSeller = false
}) {
  const handleCardClick = () => {
    if (onClick) {
      onClick(nft);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow relative">
      {/* Seller indicator badge */}
      {isSeller && (
        <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full z-10">
          Your NFT
        </div>
      )}
      
      <div 
        className={`${onClick ? 'cursor-pointer' : ''}`}
        onClick={handleCardClick}
      >
        <img 
          src={getIpfsUrl(nft.image)} 
          alt={nft.name}
          className="w-full h-48 object-cover"
        />
        <div className="p-4">
          <h3 className="font-semibold text-lg mb-2">{nft.name}</h3>
          <p className="text-gray-600 mb-2">Token ID: {nft.tokenId}</p>
          
          {nft.price && (
            <p className="text-green-600 font-semibold mb-2">
              Price: {nft.price} ETH
            </p>
          )}
          
          {showSeller && nft.seller && (
            <p className="text-xs text-gray-500 mb-2">
              Seller: {nft.seller.substring(0, 6)}...{nft.seller.substring(nft.seller.length - 4)}
            </p>
          )}
        </div>
      </div>
      
      {buttonConfig && (
        <div className="px-4 pb-4">
          <button
            onClick={(e) => {
              e.stopPropagation(); // Prevent card click when button is clicked
              if (!buttonConfig.disabled && buttonConfig.onClick) {
                buttonConfig.onClick(nft);
              }
            }}
            disabled={buttonConfig.disabled}
            className={`w-full py-2 px-4 rounded transition-colors ${
              buttonConfig.disabled
                ? 'bg-gray-400 cursor-not-allowed text-white'
                : buttonConfig.variant === 'danger' 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : buttonConfig.variant === 'success'
                ? 'bg-green-500 hover:bg-green-600 text-white'
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            {buttonConfig.text}
          </button>
        </div>
      )}
    </div>
  );
} 