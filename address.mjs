import {Address,NETWORK,TEST_NETWORK} from '@scure/btc-signer';
import {isAddress} from 'viem';
import {address as solanaAddress,getAddressEncoder} from '@solana/kit';

// Pure address-format analysis. No RPC, wallet provider, storage, signature or key API.
export const ADDRESS_SCAN_VERSION='quantalith.scan.address.v1';
const knownReports=new WeakSet();
const btcNetworks=Object.freeze([
 {names:['mainnet'],config:NETWORK},
 {names:['testnet','signet'],config:TEST_NETWORK},
 {names:['regtest'],config:Object.freeze({...TEST_NETWORK,bech32:'bcrt'})}
]);
const btcTypes=Object.freeze({pkh:'p2pkh',sh:'p2sh',wpkh:'p2wpkh',wsh:'p2wsh',tr:'p2tr'});
const chains=new Set(['btc','evm','sol']);
const networkHints=new Set(['auto','mainnet','testnet','signet','regtest']);
const references=Object.freeze({
 btc:['https://github.com/bitcoin/bips/blob/master/bip-0013.mediawiki','https://github.com/bitcoin/bips/blob/master/bip-0173.mediawiki','https://github.com/bitcoin/bips/blob/master/bip-0350.mediawiki','https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki'],
 evm:['https://eips.ethereum.org/EIPS/eip-55'],
 sol:['https://solana.com/developers/docs/core/accounts']
});
export class AddressScanError extends Error{constructor(code){super(code);this.name='AddressScanError';this.code=code;}}
function fail(code){throw new AddressScanError(code);}
function freeze(value){if(value&&typeof value==='object'){for(const item of Object.values(value))freeze(item);Object.freeze(value);}return value;}
function inputRecord(input){
 if(!input||Object.getPrototypeOf(input)!==Object.prototype)fail('INVALID_INPUT');
 const descriptors=Object.getOwnPropertyDescriptors(input),keys=Reflect.ownKeys(descriptors);
 if(keys.some(key=>typeof key!=='string'||!['chain','address','network'].includes(key))||!keys.includes('chain')||!keys.includes('address'))fail('INVALID_FIELDS');
 if(keys.some(key=>!Object.hasOwn(descriptors[key],'value')))fail('ACCESSOR_FIELDS_DISABLED');
 const chain=descriptors.chain.value,value=descriptors.address.value,network=Object.hasOwn(descriptors,'network')?descriptors.network.value:'auto';
 if(typeof chain!=='string'||!chains.has(chain))fail('CHAIN_UNSUPPORTED');
 if(typeof value!=='string'||value.length<14||value.length>90||/[^!-~]/.test(value))fail('INVALID_ADDRESS');
 if(typeof network!=='string'||!networkHints.has(network))fail('NETWORK_UNSUPPORTED');
 if(chain!=='btc'&&network!=='auto')fail('NETWORK_HINT_BTC_ONLY');
 return{chain,value,network};
}
function bitcoin(value,hint){
 const matches=[];
 for(const network of btcNetworks){try{matches.push({decoded:Address(network.config).decode(value),names:network.names});}catch{/* Never expose a dependency error containing input. */}}
 if(!matches.length)fail('INVALID_OR_UNSUPPORTED_BTC_ADDRESS');
 if(matches.some(match=>!Object.hasOwn(btcTypes,match.decoded.type)))fail('BTC_ADDRESS_TYPE_UNSUPPORTED');
 const type=btcTypes[matches[0].decoded.type];
 const candidates=[...new Set(matches.flatMap(match=>match.names))];
 if(hint!=='auto'&&!candidates.includes(hint))fail('BTC_NETWORK_MISMATCH');
 const bech32=type.startsWith('p2w')||type==='p2tr';
 return{
  format:{type,payloadBytes:type==='p2tr'||type==='p2wsh'?32:20,checksum:type==='p2tr'?'bech32m':bech32?'bech32':'base58check',checksumVerified:true},
  network:{selected:hint==='auto'?null:hint,encodingCandidates:candidates,verifiedOnChain:false},
  observations:[{code:'BTC_ADDRESS_CHECKSUM_VALID'},{code:type==='p2tr'?'BTC_OUTPUT_KEY_ENCODING':type==='p2pkh'||type==='p2wpkh'?'BTC_KEY_HASH_ENCODING':'BTC_SCRIPT_HASH_ENCODING'}],
  interpretations:[{code:'BTC_FORMAT_NOT_PQ_AUTHORIZATION'},{code:'ADDRESS_FORMAT_NOT_OWNERSHIP'}],
  unknowns:['TRANSACTION_HISTORY','PUBLIC_KEY_HISTORY','ADDRESS_REUSE','ASSET_CONTROL','SCRIPT_SPENDABILITY',...(type==='p2sh'||type==='p2wsh'?['UNDERLYING_SCRIPT']:[]),...(type==='p2tr'?['OUTPUT_KEY_CURVE_VALIDITY']:[])]
 };
}
function ethereum(value){
 if(value.length!==42||!isAddress(value,{strict:true}))fail('INVALID_EVM_ADDRESS');
 const checksum=value===value.toLowerCase()?'not-supplied':'eip55';
 return{
  format:{type:'evm-address',payloadBytes:20,checksum,checksumVerified:checksum==='eip55'},
  network:{selected:null,encodingCandidates:[],verifiedOnChain:false},
  observations:[{code:'EVM_20_BYTE_IDENTIFIER'},{code:checksum==='eip55'?'EVM_CHECKSUM_VALID':'EVM_CHECKSUM_NOT_SUPPLIED'}],
  interpretations:[{code:'EVM_ACCOUNT_POLICY_NOT_IN_ADDRESS'},{code:'ADDRESS_FORMAT_NOT_OWNERSHIP'}],
  unknowns:['TRANSACTION_HISTORY','PUBLIC_KEY_HISTORY','ASSET_CONTROL','EVM_ACCOUNT_TYPE','CONTRACT_CODE','RECOVERY_POLICY','TOKEN_APPROVALS']
 };
}
function solana(value){
 try{solanaAddress(value);if(getAddressEncoder().encode(value).length!==32)fail('INVALID_SOLANA_ADDRESS');}catch{fail('INVALID_SOLANA_ADDRESS');}
 return{
  format:{type:'solana-address',payloadBytes:32,checksum:'not-defined',checksumVerified:false},
  network:{selected:null,encodingCandidates:[],verifiedOnChain:false},
  observations:[{code:'SOLANA_32_BYTE_IDENTIFIER'},{code:'SOLANA_NO_ADDRESS_CHECKSUM'}],
  interpretations:[{code:'SOLANA_ADDRESS_NOT_ACCOUNT_STATE'},{code:'ADDRESS_FORMAT_NOT_OWNERSHIP'}],
  unknowns:['TRANSACTION_HISTORY','ASSET_CONTROL','SOLANA_CURVE_MEMBERSHIP','ACCOUNT_EXISTENCE','ACCOUNT_OWNER','PDA_SEEDS','UPGRADE_AUTHORITY']
 };
}
export function analyzeAddress(input){
 const{chain,value,network}=inputRecord(input),analysis=chain==='btc'?bitcoin(value,network):chain==='evm'?ethereum(value):solana(value);
 const report=freeze({schema:ADDRESS_SCAN_VERSION,methodology:'address-format-v1',chain,...analysis,coverage:'FORMAT_ONLY',pqAuthorization:'NOT_ESTABLISHED',historyInspected:false,readsNetwork:false,score:null,privacy:{includesAddress:false,includesBalance:false,persistentStorage:false},limitations:['NO_HISTORY_OR_BALANCE_READ','NO_UNIVERSAL_SAFETY_SCORE','NO_PQ_PROTECTION_PROOF','NO_OWNERSHIP_PROOF'],references:references[chain]});
 knownReports.add(report);return report;
}
// Only immutable reports produced by this module can enter its share serializer.
// The result intentionally omits the address, even a shortened identifier/fingerprint.
export function serializeShareableReport(report){if(!report||!knownReports.has(report))fail('UNTRUSTED_REPORT');return JSON.stringify(report,null,2);}
