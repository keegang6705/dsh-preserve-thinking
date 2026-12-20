import { Service } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'

const forwarded = new WeakSet()

function hasToolCall(message) {
  return Array.isArray(message.content) && message.content.some((block) => block.type === 'tool-call')
}

function dropReasoning(message) {
  const content = message.content.filter((block) => block.type !== 'reasoning')
  if (content.length === message.content.length || content.length === 0) return message
  const next = { ...message, content }
  if (message.source && message.source.kind === 'model') {
    const { replayState, ...source } = message.source
    next.source = source
  }
  return next
}

function stripReasoning(messages) {
  let changed = false
  const result = messages.map((message) => {
    if (message.role !== 'assistant' || !Array.isArray(message.content) || hasToolCall(message)) return message
    const next = dropReasoning(message)
    if (next !== message) changed = true
    return next
  })
  return changed ? result : messages
}

export default class PreserveThinking extends Service {
  static inject = ['llm']

  static Config = Schema.object({
    preserveThinking: Schema.boolean().default(true),
    providers: Schema.array(Schema.string()).default(['deepseek-official']),
  })

  constructor(ctx, config) {
    super(ctx, 'preserveThinking')
    this.enabled = config.preserveThinking
    this.providers = config.providers

    ctx.on('llm/stream', (options, next) => {
      if (this.enabled || forwarded.has(options) || options.purpose) return next()
      if (this.providers.length > 0 && !this.providers.includes(options.provider)) return next()
      const messages = stripReasoning(options.messages)
      if (messages === options.messages) return next()
      const request = { ...options, messages }
      forwarded.add(request)
      return ctx.llm.stream(request)
    })
  }
}

export const Config = PreserveThinking.Config
