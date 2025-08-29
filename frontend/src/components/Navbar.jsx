// src/components/Navbar.jsx
import React, { useState, useEffect } from 'react';
import Web3Modal from "web3modal";
import { ethers } from "ethers";
import { getSigner } from "../utils/contracts";

export default function Navbar({ address, onConnect }) {
  const [localAddress, setLocalAddress] = useState(null);

  async function connect() {
    const web3Modal = new Web3Modal({ cacheProvider: true });
    const instance  = await web3Modal.connect();
    const provider  = new ethers.providers.Web3Provider(instance);
    const signer = getSigner(provider);
    const addr      = await signer.getAddress();

    setLocalAddress(addr);
    onConnect(signer, addr);
  }

  async function disconnect() {
    const web3Modal = new Web3Modal({ cacheProvider: true });
    web3Modal.clearCachedProvider();
    setLocalAddress(null);
    onConnect(null, null);
  }

  useEffect(() => {
    if (window.ethereum && window.ethereum.selectedAddress) {
      connect();
    }
  }, []);

  // Use the address from props if available, otherwise use local state
  const currentAddress = address || localAddress;

  return (
    <nav className="p-4 bg-gray-800 text-white flex justify-between items-center">
      <span className="font-bold">My Marketplace</span>
      <div className="flex items-center space-x-4">
        {currentAddress ? (
          <div className="flex items-center space-x-3">
            <span className="text-sm">
              {`${currentAddress.substring(0,6)}…${currentAddress.substring(currentAddress.length-4)}`}
            </span>
            <button 
              onClick={disconnect} 
              className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-sm rounded transition-colors"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <button 
            onClick={connect} 
            className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded transition-colors"
          >
            Connect Wallet
          </button>
        )}
      </div>
    </nav>
  );
}
