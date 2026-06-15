import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { BrowserProvider, Contract, formatEther } from 'ethers'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../config.js'

const WalletContext = createContext()

export function WalletProvider({ children }) {
  const [address,  setAddress]  = useState(null)
  const [balance,  setBalance]  = useState(null)
  const [network,  setNetwork]  = useState(null)
  const [provider, setProvider] = useState(null)
  const [signer,   setSigner]   = useState(null)
  const [contract, setContract] = useState(null)
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState(null)

  const buildContract = useCallback((s) => {
    return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, s)
  }, [])

  const connect = useCallback(async () => {
    setError(null)
    if (!window.ethereum) {
      setError('MetaMask not found.')
      return
    }
    try {
      setConnecting(true)
      const _provider = new BrowserProvider(window.ethereum)
      await _provider.send('eth_requestAccounts', [])
      const _signer  = await _provider.getSigner()
      const _address = await _signer.getAddress()
      const _network = await _provider.getNetwork()
      const _balance = await _provider.getBalance(_address)
      setProvider(_provider)
      setSigner(_signer)
      setAddress(_address)
      setNetwork(_network.name + ' (' + _network.chainId.toString() + ')')
      setBalance(parseFloat(formatEther(_balance)).toFixed(4))
      setContract(buildContract(_signer))
    } catch (err) {
      setError(err.message || 'Connection failed.')
    } finally {
      setConnecting(false)
    }
  }, [buildContract])

  const disconnect = useCallback(() => {
    setAddress(null); setBalance(null); setNetwork(null)
    setProvider(null); setSigner(null); setContract(null)
  }, [])

  // Auto-reconnect if already authorized
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.request({ method: 'eth_accounts' }).then(accounts => {
        if (accounts.length > 0) connect()
      })
      window.ethereum.on('accountsChanged', () => connect())
      window.ethereum.on('chainChanged',    () => connect())
    }
  }, [connect])

  return (
    <WalletContext.Provider value={{
      address, balance, network, provider, signer, contract,
      connecting, error, connect, disconnect
    }}>
      {children}
    </WalletContext.Provider>
  )
}

export const useWallet = () => useContext(WalletContext)
