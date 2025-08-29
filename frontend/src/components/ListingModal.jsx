import React, { useState } from 'react';
import { ethers } from 'ethers';
import { getIpfsUrl } from '../utils/ipfs';

export default function ListingModal({ 
  isOpen, 
  onClose, 
  nft, 
  onList,
  loading = false 
}) {
  const [price, setPrice] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!price || parseFloat(price) <= 0) {
      setError('Please enter a valid price greater than 0');
      return;
    }

    const priceInWei = ethers.utils.parseEther(price);
    onList(nft.tokenId, priceInWei);
  };

  const handleClose = () => {
    setPrice('');
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">List NFT for Sale</h2>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        {nft && (
          <div className="mb-4">
            <div className="w-full mb-3 rounded-lg overflow-hidden">
              <img
                src={getIpfsUrl(nft.image)}
                alt={nft.name}
                className="w-full h-full object-cover"
              />
            </div>
            <h3 className="font-semibold text-lg">{nft.name}</h3>
            <p className="text-gray-600">Token ID: {nft.tokenId}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Price (ETH)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.01"
              disabled={loading}
            />
          </div>

          {error && (
            <div className="mb-4 text-red-600 text-sm">
              {error}
            </div>
          )}

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors disabled:bg-gray-400"
              disabled={loading}
            >
              {loading ? 'Listing...' : 'List NFT'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 