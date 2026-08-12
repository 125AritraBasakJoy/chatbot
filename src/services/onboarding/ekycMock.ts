import { EKycInput, EKycResult } from './types'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const validNidFormat = (nid: string): boolean => /^\d{10,17}$/.test(nid.trim())

/**
 * Mocked e-KYC / identity verification. Simulates NID format validation,
 * selfie matching and a liveness pass. In production this invokes a real
 * identity-verification provider connected to the bank's onboarding flow.
 */
export const verifyEKyc = async (input: EKycInput): Promise<EKycResult> => {
  await delay(900)

  const nidValid = validNidFormat(input.nidNumber)
  const selfieMatched = Boolean(input.selfie && input.nidFront)
  const livenessPass = Boolean(input.selfie)

  return {
    nidValid,
    selfieMatched,
    livenessPass,
    verified: nidValid && selfieMatched && livenessPass,
  }
}