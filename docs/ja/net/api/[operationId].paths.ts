import { operations } from '../../../.vitepress/api'

// One page per operation of the API, at its operationId.
export default {
  paths() {
    return operations().map((op) => ({
      params: {
        operationId: op.operationId,
        pageTitle: op.summary ?? op.operationId,
        pageDescription: `${op.method.toUpperCase()} ${op.path}`,
      },
    }))
  },
}
