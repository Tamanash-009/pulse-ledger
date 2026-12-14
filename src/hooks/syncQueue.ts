type Operation = {
  userId: string
  id: string
  table: string
  payload?: { id?: string }
  recordId?: string
}

export function getQueueForUser<T extends Operation>(queue: T[], userId: string) {
  return queue.filter(item => item.userId === userId)
}

export function mergeQueuedOperations<T extends Operation>(queue:T[], changes:T[]) {
  const identity = (op:Operation) => op.recordId ?? op.payload?.id
  return changes.reduce((pending, change) => {
    const key = identity(change)
    const keep = pending.filter(item =>
      item.userId !== change.userId || item.table !== change.table ||
      (change.table !== 'user_settings' && (!key || identity(item) !== key))
    )
    return [...keep, change]
  }, [...queue])
}

export async function replay<T extends Operation>(
  queue:T[], user:string, write:(op:T)=>Promise<unknown>, acknowledge:(op:T)=>void
) {
  for (const operation of getQueueForUser(queue,user)) {
    await write(operation)
    acknowledge(operation)
  }
}
