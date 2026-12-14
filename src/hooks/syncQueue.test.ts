import test from 'node:test'
import assert from 'node:assert/strict'
import {mergeQueuedOperations, replay} from './syncQueue.ts'
const a = {id:'1', userId:'a', table:'transactions', payload:{id:'rent'}}
const b = {...a, userId:'b', id:'2'}
const remove = {id:'3', userId:'a',table:a.table, recordId:'rent'}

test('delete replaces prior edits only for the same account and table',()=>{
  assert.deepEqual(mergeQueuedOperations([a,b],[{...a,id:'4'},remove,remove]),[b,remove])
  assert.deepEqual(mergeQueuedOperations([remove],[a]),[a])
})
test('failure preserves the tail and reconnect only drains that account',async()=>{
  let queue = [a,b,{...a,id:'3',payload:{id:'travel'}}]
  const seen:string[] = []
  const ack=(op:typeof a)=>{queue=queue.filter(item=>item.id!==op.id)}
  await assert.rejects(replay(queue,'a',async op=>{
    if(op.id==='3') throw Error('offline')
    seen.push(op.id)
  },ack))
  assert.deepEqual(queue.map(op=>op.id),['2','3'])
  await replay(queue,'a',async op=>seen.push(op.id),ack)
  assert.deepEqual(queue,[b])
  assert.deepEqual(seen,['1','3'])
})
