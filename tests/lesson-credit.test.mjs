import test from 'node:test';
import assert from 'node:assert/strict';
import {balanceDelta} from '../worker/studio/credit.js';
const balance=(total,currency='CNY')=>({items:[{total,currency}]});
test('cost estimates preserve precision and reject incomplete, topped up or mismatched balances',()=>{
 assert.deepEqual(balanceDelta(balance('11.90'),balance('11.8899')),{CNY:10100});
 assert.deepEqual(balanceDelta(balance('4','USD'),balance('3.99','USD')),{USD:10000});
 for(const after of [null,balance('11.91'),balance('1','USD'),balance(''),balance('unknown')]){
  assert.equal(balanceDelta(balance('11.90'),after),null);
 }
});
