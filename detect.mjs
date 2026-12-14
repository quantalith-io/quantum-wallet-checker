import {analyzeAddress} from './address.mjs';
// Format candidates only: no ownership, account existence or chain-consensus claim.
export function detectAddressChains(address){
 if(typeof address!=='string'||address.length<14||address.length>90||/[^!-~]/.test(address))return Object.freeze([]);
 const candidates=[];
 for(const chain of ['btc','evm','sol']){try{analyzeAddress({chain,address});candidates.push(chain);}catch{}}
 return Object.freeze(candidates);
}
export function resolveAddressChain(address){const candidates=detectAddressChains(address);if(candidates.length!==1)throw Error('ADDRESS_CHAIN_AMBIGUOUS_OR_INVALID');return candidates[0];}
