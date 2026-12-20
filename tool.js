import { defineTool } from '@deepseek-ai/dsh-tools'

export const name = 'preserve-thinking-tool'
export const inject = ['tools', 'preserveThinking']

export function apply(ctx) {
  ctx.tools.register(defineTool({
    name: 'set_preserve_thinking',
    description: 'Enable or disable replaying earlier reasoning in later model requests. Reasoning on tool-call turns is always replayed because the DeepSeek API requires it.',
    parameters: {
      enabled: {
        type: 'boolean',
        required: true,
        description: 'true replays all earlier reasoning; false replays only reasoning attached to tool-call turns',
      },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute(args) {
      ctx.preserveThinking.enabled = args.enabled
      return args.enabled ? 'preserve thinking: on' : 'preserve thinking: off'
    },
  }))
}
