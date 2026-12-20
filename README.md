# dsh-preserve-thinking

A DeepSeek Harness plugin that keeps earlier reasoning in later model requests.

By default, DSH strips reasoning blocks from assistant messages that do not contain tool calls before sending the next request. This plugin can keep those reasoning blocks so the model sees its earlier chain of thought. Reasoning on tool-call turns is always replayed because the DeepSeek API requires it.

## Usage

- **Model menu:** open the model selector in the message composer and choose **Preserve thinking**. The row shows the current state; open it to flip the switch.
- **Agent tool:** the plugin registers `set_preserve_thinking` with a boolean `enabled` argument, so an agent can turn it on or off in the current session.

## Configuration

The bundle inserts two rows:

```yaml
- id: preserve-thinking
  name: dsh-preserve-thinking
  config:
    preserveThinking: true
    providers:
      - deepseek-official
- id: preserve-thinking-tool
  name: dsh-preserve-thinking/tool
```

- `preserveThinking` — initial state of the switch. Default: `true`.
- `providers` — provider names the plugin applies to. Default: `["deepseek-official"]`. An empty list applies to every provider.

The switch state lives in the running Host process and resets to `preserveThinking` when DSH restarts. The `providers` filter is not changed by the switch.

## Install

Install from GitHub:

```sh
dsh plugin add github:keegang6705/dsh-preserve-thinking
```

Or open **Plugins** in the Web GUI and add `github:keegang6705/dsh-preserve-thinking`.
