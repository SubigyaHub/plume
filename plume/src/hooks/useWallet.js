import { useState, useCallback } from 'react'
import { BrowserProvider } from 'ethers'

export function useWallet() {
  const [address, setAddress] = useState(null)
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [error, setError] = useState(null)
  const [connecting, setConnecting] = useState(false)

  const connect = useCallback(async () => {
    setError(null)
    if (!window.ethereum) {
      setError('MetaMask not found. Please install the MetaMask extension.')
      return
    }
    try {
      setConnecting(true)
      const _provider = new BrowserProvider(window.ethereum)
      await _provider.send('eth_requestAccounts', [])
      const _signer = await _provider.getSigner()
      const _address = await _signer.getAddress()
      setProvider(_provider)
      setSigner(_signer)
      setAddress(_address)
    } catch (err) {
      setError(err.message || 'Connection rejected.')
    } finally {
      setConnecting(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    setAddress(null)
    setProvider(null)
    setSigner(null)
  }, [])

  return { address, provider, signer, error, connecting, connect, disconnect }
}
