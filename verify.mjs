import {analyzeAddress,serializeShareableReport} from './address.mjs'
import {resolveAddressChain} from './detect.mjs'
import {classifyHistoryReport as classify} from './classification.mjs'
import assert from 'node:assert/strict'
const examples={btc:'bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu',sol:'HAgk14JpMQLgt6rVgv7cBQFJWFto5Dqxi472uT3DKpqk',evm:'0x'+'11'.repeat(20)}
for(const [chain,address] of Object.entries(examples)){
 const r=analyzeAddress({chain,address})
 assert.equal(r.pqAuthorization,'NOT_ESTABLISHED')
 assert.equal(resolveAddressChain(address),chain)
 assert.equal(serializeShareableReport(r).includes(address),false)
 assert.throws(()=>serializeShareableReport({...r}))
}
assert.throws(()=>resolveAddressChain('bad-format'))
const cases=JSON.parse((await import('node:fs')).readFileSync('observations.json'))
for(const {input,reason} of cases){
 const r=classify(input)
 assert.equal(r.reason,reason)
 assert.equal(r.verifiedProtection,false)
}
console.log('PASS format, sharing and',cases.length,'decision cases')
