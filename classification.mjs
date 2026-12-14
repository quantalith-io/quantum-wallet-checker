// Versioned, evidence-driven product interpretation. This is not a safety score.
// A green result deliberately has no implementation until an independent policy
// verifier can establish all authorization, recovery and upgrade paths on a network.
export const CHECKER_CLASSIFICATION_VERSION='quantalith.checker.classification.v1';
const exposedBitcoin=new Set(['PUBLIC_KEY_IN_OBSERVED_OUTPUT','OUTPUT_KEY_ENCODED','PUBLIC_KEY_REVEALED_BY_SPEND']);
function result(state,reason,accountType,publicKeyExposure,authorization,basis=[]){return Object.freeze({schema:CHECKER_CLASSIFICATION_VERSION,state,reason,accountType,publicKeyExposure,authorization,scope:'OBSERVED_NETWORK_ACCOUNT_AUTHORIZATION',verifiedProtection:false,basis:Object.freeze([...basis]),limitations:Object.freeze(['NOT_A_COMPLETE_WALLET_SECURITY_AUDIT','NO_PRESENT_QUANTUM_ATTACK_INFERRED','NO_VERIFIED_POST_QUANTUM_AUTHORIZATION'])});}
export function classifyHistoryReport(report){
 if(!report||!['btc','evm','sol'].includes(report.chain)||!report.exposure||!Array.isArray(report.mechanisms))return result('neutral','INSUFFICIENT_EVIDENCE','UNKNOWN','UNKNOWN','UNKNOWN');
 const a=report.account||{},e=report.exposure.status;
 if(report.chain==='btc'){
  if(exposedBitcoin.has(e))return result('red','BITCOIN_PUBLIC_KEY_EXPOSED',a.kind||'BITCOIN_ADDRESS','OBSERVED_OR_ENCODED','CONVENTIONAL',report.exposure.basis);
  if(e==='NOT_OBSERVED_ON_THIS_ADDRESS')return result('amber','BITCOIN_KEY_HASH_EXPOSURE_LIMITED',a.kind||'BITCOIN_KEY_HASH','NOT_OBSERVED_IN_QUERY','CONVENTIONAL',report.exposure.basis);
  return result('neutral','BITCOIN_SCRIPT_POLICY_UNVERIFIED',a.kind||'BITCOIN_SCRIPT','UNKNOWN','POLICY_UNVERIFIED',report.exposure.basis);
 }
 if(report.chain==='evm'){
  if(a.kind==='EVM_DELEGATED_EOA')return result('red','DELEGATED_EOA_CONVENTIONAL_AUTHORITY',a.kind,e==='PUBLIC_KEY_RECOVERABLE_FROM_VERIFIED_SIGNATURE'?'VERIFIED_SIGNATURE':'UNKNOWN','CONVENTIONAL_AUTHORITY_WITH_UNVERIFIED_DELEGATE',['EIP7702_DELEGATION_INDICATOR','NATIVE_ECDSA_AUTHORITY_REMAINS']);
  if(a.kind==='EVM_EOA_SIGNATURE_VERIFIED'&&a.bytecodePresent===false&&((report.history?.signatureVerifiedTransactions||0)+(report.history?.signatureVerifiedAuthorizations||0))>0&&report.exposure.signatureRecoveryVerified===true)return result('red','CONVENTIONAL_EVM_EOA',a.kind,'VERIFIED_SIGNATURE','CONVENTIONAL',['EMPTY_CODE_AT_FINALIZED_BLOCK','RECOVERED_TRANSACTION_SIGNER_MATCH']);
  if(a.kind==='EVM_CONTRACT')return result('neutral','EVM_CONTRACT_POLICY_UNVERIFIED',a.kind,'UNKNOWN','POLICY_UNVERIFIED',['CONTRACT_CODE_AT_FINALIZED_BLOCK']);
  return result('neutral','EVM_NO_CODE_SIGNATURE_UNVERIFIED',a.kind||'EVM_NO_CODE','UNKNOWN','POLICY_UNVERIFIED',['EMPTY_CODE_DOES_NOT_PROVE_EOA','NONCE_IS_NOT_SIGNATURE_EVIDENCE']);
 }
 if(a.kind==='SOL_ACCOUNT_ABSENT')return result('neutral','ACCOUNT_NOT_OBSERVED',a.kind,e==='PUBLIC_CURVE_POINT_IDENTIFIER'?'CURVE_POINT_IDENTIFIER':'UNKNOWN','UNKNOWN',['ACCOUNT_ABSENT_AT_OBSERVED_SLOT']);
 if(a.kind==='SOL_SYSTEM_ACCOUNT'&&a.onCurve===true&&a.executable===false&&a.dataEmpty===true)return result('red','SOLANA_SYSTEM_ACCOUNT_CONVENTIONAL',a.kind,'CURVE_POINT_IDENTIFIER','CONVENTIONAL',['SYSTEM_OWNED_ACCOUNT','ON_CURVE_IDENTIFIER','SYSTEM_TRANSFER_REQUIRES_SIGNER']);
 if(e==='OFF_CURVE_IDENTIFIER')return result('neutral','SOLANA_OFF_CURVE_POLICY_UNVERIFIED',a.kind||'SOL_OFF_CURVE','OFF_CURVE_IDENTIFIER','POLICY_UNVERIFIED',['OFF_CURVE_DOES_NOT_PROVE_PDA_OR_PQ']);
 return result('neutral','SOLANA_PROGRAM_POLICY_UNVERIFIED',a.kind||'SOL_PROGRAM_ACCOUNT',e==='PUBLIC_CURVE_POINT_IDENTIFIER'?'CURVE_POINT_IDENTIFIER':'UNKNOWN','POLICY_UNVERIFIED',['PROGRAM_POLICY_NOT_VERIFIED']);
}
