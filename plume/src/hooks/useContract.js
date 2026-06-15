import { useMemo } from 'react'
import { Contract } from 'ethers'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../config.js'

// Returns a contract instance connected to the given signer (write) or provider (read).
export function useContract(signerOrProvider) {
  return useMemo(() => {
    if (!signerOrProvider) return null
    return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signerOrProvider)
  }, [signerOrProvider])
}
