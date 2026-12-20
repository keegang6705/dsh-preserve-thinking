window.__ModuleLoader__.load({
  id: 'dsh-preserve-thinking',
  factory(require) {
    const React = require('react')
    const { Switch } = require('@deepseek-ai/dsh-client-ui-primitives/client')
    const h = React.createElement
    const { useState, useEffect, useCallback, useId } = React
    const API = 'api/dsh-preserve-thinking'
    const HEADER = 'x-dsh-preserve-thinking'
    const NS = 'preserve-thinking'

    async function call(route, payload) {
      const transport = globalThis.__DSH_TRANSPORT__
      const send = transport?.fetch?.bind(transport) ?? globalThis.fetch.bind(globalThis)
      let response
      try {
        response = await send(`${API}/${route}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', [HEADER]: '1' },
          body: JSON.stringify(payload ?? {}),
        })
      } catch (error) {
        throw new Error(error?.message ?? String(error))
      }
      const body = await response.json().catch(() => null)
      if (!response.ok || body?.ok !== true) {
        throw new Error(body?.error?.message ?? `HTTP ${response.status}`)
      }
      return body.value
    }

    const en = {
      title: 'Preserve thinking',
      on: 'On',
      off: 'Off',
      'mode.label': 'Replay earlier reasoning',
      'mode.description': 'Keep reasoning from earlier replies in later model requests. When off, reasoning is only replayed on tool-call turns, as the DeepSeek API requires.',
      'mode.failed': 'Could not update preserve thinking: {message}',
    }
    const zh = {
      title: '保留思考',
      on: '开启',
      off: '关闭',
      'mode.label': '重放历史推理',
      'mode.description': '在后续模型请求中保留以往回复的推理内容。关闭后，仅在工具调用轮次重放推理内容（DeepSeek API 要求）。',
      'mode.failed': '无法更新保留思考设置：{message}',
    }

    const styles = {
      row: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        width: '100%',
        height: '34px',
        padding: '0 8px',
        border: 0,
        borderRadius: 'var(--dsw-radius-md, 8px)',
        background: 'transparent',
        color: 'var(--dsw-alias-label-primary, inherit)',
        font: 'inherit',
        fontSize: '13px',
        lineHeight: '20px',
        textAlign: 'start',
        cursor: 'pointer',
      },
      label: { flex: '1 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      state: { flex: 'none', color: 'var(--dsw-alias-label-tertiary, #888)' },
      chevron: { flex: 'none', width: '12px', height: '12px', color: 'var(--dsw-alias-label-tertiary, #888)' },
      pane: { display: 'flex', flexDirection: 'column', minWidth: 0 },
      paneRow: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        minHeight: '34px',
        padding: '0 8px',
        borderRadius: 'var(--dsw-radius-md, 8px)',
        color: 'var(--dsw-alias-label-primary, inherit)',
        fontSize: '13px',
        lineHeight: '20px',
      },
      paneLabel: { minWidth: 0, overflowWrap: 'anywhere' },
      description: {
        margin: 0,
        padding: '4px 8px',
        fontSize: '12px',
        lineHeight: '18px',
        color: 'var(--dsw-alias-label-secondary, #aaa)',
        overflowWrap: 'anywhere',
      },
    }
    const css = '.dsh-preserve-thinking-row:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}'

    function usePreserveState() {
      const [state, setState] = useState(null)
      useEffect(() => {
        let alive = true
        call('state', {}).then(
          (value) => { if (alive) setState(value) },
          () => { if (alive) setState({ enabled: false }) },
        )
        return () => { alive = false }
      }, [])
      return [state, setState]
    }

    function Chevron() {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: 12,
        height: 12,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.4,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        style: styles.chevron,
      }, h('path', { d: 'M6 3.5 10.5 8 6 12.5' }))
    }

    function PreserveThinkingRow({ openPane, locked, t }) {
      const [state] = usePreserveState()
      const label = t('title')
      return h(React.Fragment, null,
        h('style', null, css),
        h('button', {
          type: 'button',
          role: 'menuitem',
          className: 'dsh-preserve-thinking-row',
          'data-model-menu-pane': 'preserve-thinking',
          disabled: locked,
          onClick: () => openPane({ key: 'preserve-thinking', title: label }),
          style: styles.row,
        },
          h('span', { style: styles.label }, label),
          h('span', { style: styles.state }, state === null ? '' : t(state.enabled ? 'on' : 'off')),
          h(Chevron),
        ),
      )
    }

    function PreserveThinkingPane({ locked, reportFailure, t }) {
      const [state, setState] = usePreserveState()
      const [pending, setPending] = useState(false)
      const descriptionId = useId()
      const toggle = useCallback((next) => {
        if (pending) return
        setPending(true)
        call('set', { enabled: next }).then(
          (value) => setState(value),
          (error) => {
            const message = error instanceof Error ? error.message : String(error)
            reportFailure?.(t('mode.failed', { message }))
          },
        ).finally(() => setPending(false))
      }, [pending, reportFailure, setState, t])
      return h('div', { style: styles.pane },
        h('div', { style: styles.paneRow },
          h('span', { style: styles.paneLabel }, t('mode.label')),
          h(Switch, {
            checked: state?.enabled === true,
            disabled: locked || pending || state === null,
            label: t('mode.label'),
            onChange: toggle,
            autoFocus: true,
            describedBy: descriptionId,
          }),
        ),
        h('p', { id: descriptionId, style: styles.description }, t('mode.description')),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'preserve-thinking: dictionaries')
        ctx.slots.inject('conversation.input.model.options', () => ctx.slots.register({
          name: 'conversation.input.model.options',
          id: 'preserve-thinking',
          order: 20,
          locale: NS,
        }, PreserveThinkingRow))
        ctx.slots.inject('conversation.input.model.pane', () => ctx.slots.register({
          name: 'conversation.input.model.pane',
          key: 'preserve-thinking',
          locale: NS,
        }, PreserveThinkingPane))
      },
    }
  },
})
