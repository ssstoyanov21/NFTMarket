import { useState, useEffect } from "react";
import Web3Modal from "web3modal";
import { ethers } from "ethers";
import { getSigner } from "../utils/contracts";


export default function WalletConnector({ onConnect }) {
  const [address, setAddress] = useState(null);

  async function connect() {
    const web3Modal = new Web3Modal({ cacheProvider: true });
    const instance  = await web3Modal.connect();
    const provider  = new ethers.providers.Web3Provider(instance);
    const signer = getSigner(provider);
    const addr      = await signer.getAddress();

    setAddress(addr);
    onConnect(signer, addr);   // ──> предаваме и подписалия, и адрес
  }

  async function disconnect() {
    const web3Modal = new Web3Modal({ cacheProvider: true });
    web3Modal.clearCachedProvider();
    setAddress(null);
    onConnect(null, null); // Clear the connection state
  }

  useEffect(() => {
    if (window.ethereum && window.ethereum.selectedAddress) {
      connect();
    }
  }, []);

  return address
    ? <button onClick={disconnect} className="btn bg-red-500 hover:bg-red-600">Disconnect Wallet</button>
    : <button onClick={connect} className="btn">Свържи портфейл</button>;
}