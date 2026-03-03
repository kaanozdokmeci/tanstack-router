import { Await, createFileRoute } from '@tanstack/react-router'
import { Suspense } from 'react'

export const Route = createFileRoute('/deferred-error')({
  loader: async () => {
    return {
      // This promise rejects after 500ms, simulating a failed async operation.
      // Before the fix for #4084, this would crash the dev server with an
      // unhandled promise rejection. With the fix, the error is caught by
      // defer() on the server and streamed to the client.
      failingData: new Promise<string>((_resolve, reject) =>
        setTimeout(() => reject(new Error('Deferred data failed!')), 500),
      ),
      successData: await Promise.resolve('This loaded fine'),
    }
  },
  component: DeferredError,
})

function DeferredError() {
  const { failingData, successData } = Route.useLoaderData()

  return (
    <div className="p-2">
      <h2>Deferred Error Test</h2>
      <div data-testid="success-data">{successData}</div>
      <Suspense fallback={<div>Loading deferred data...</div>}>
        <Await
          promise={failingData}
          children={(data) => <div data-testid="deferred-data">{data}</div>}
        />
      </Suspense>
    </div>
  )
}
