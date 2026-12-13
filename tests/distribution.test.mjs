import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {parseFixture,reconcile} from '../src/lib/distribution/reconcile.mjs';
const read = file => readFileSync(new URL(file,import.meta.url),'utf8');
const management = parseFixture(read('../public/distribution-fixtures/management.csv'));
const finance = parseFixture(read('../public/distribution-fixtures/finance.csv'));
const evidence = JSON.parse(read('../public/distribution-fixtures/evidence.json'));
const oracle = JSON.parse(execFileSync(process.env.PYTHON || (process.platform==='win32'?'python':'python3'),
  [fileURLToPath(new URL('./distribution/verify.py',import.meta.url))],{encoding:'utf8'}));
for(const expected of oracle.cases) {
  test('SQLite parity • '+(expected.category||'all')+' / '+(expected.channel||'all'),()=>{
    const result = reconcile(management,finance,evidence,expected);
    for(const key of ['reported','reconciled']){
      const {rate,...totals}=result[key], {rate:rateExpected,...reference}=expected[key];
      assert.deepEqual(totals,reference);
      if(rateExpected===null) assert.equal(rate,null);
      else assert.ok(Math.abs(rate-rateExpected)<1e-10);
    }
    assert.deepEqual(result.exceptions.map(({id,net,cogs,impact})=>({id,net,cogs,impact})),expected.exceptions);
    if(expected.category || expected.channel) assert.equal(result.check,null);
    else {
      assert.deepEqual(result.check,oracle.control);
      assert.deepEqual(result.residual,{net:0,cogs:0,margin:0});
    }
  });
}
test('Finance control drift is visible',()=>{
  const edited=finance.map(row=>row.type==='control'?{...row,net:row.net+100,cogs:row.cogs+100}:row);
  assert.deepEqual(reconcile(management,edited,evidence).residual,{net:-100,cogs:-100,margin:0});
});
test('Duplicate document and missing control are rejected',()=>{
  assert.throws(()=>reconcile([...management,management[0]],finance,evidence),/duplicată/);
  assert.throws(()=>reconcile(management,finance.filter(x=>x.type!=='control'),evidence),/control/);
});
test('Gross, discount and net identities are checked',()=>{
  const edited=management.map((row,index)=>index?row:{...row,discount:row.discount+1});
  assert.throws(()=>reconcile(edited,finance,evidence),/discountului/);
});
