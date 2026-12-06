import type { Register, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

// Site palette: near-black navy, cyan / violet / magenta accents (app/globals.css).
const { theme, problems } = makeColors({
  label: 'Yad Starfields',
  only: 'dark',
  roles: { accent: '#00e5ff', danger: '#ff5470', success: '#b6ff3b', warning: '#ffb020', pro: '#a855f7' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#05070d',
        'surface-1': '#0b1020',
        'surface-2': '#10172a',
        'surface-3': '#131b30',
        'text-primary': '#eef2fa',
        'text-secondary': '#b8c2d6',
        'text-muted': '#8f9ab0',
      },
    },
  },
})

// Nearly solid message cards so words stay readable over the stars.
const card: ThemeMessageRule = { radius: 14, padding: 14, borderWidth: 1, shadow: { y: 4, blur: 18, color: '#00000088' } }

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'stars', glass: { blur: 0, tint: '#030306', opacity: 0.25 } },
  style: {
    UserMessage: { ...card, backgroundColor: '#121a33f2', borderColor: '#00e5ff55', color: '#eef2fa' },
    AssistantMessage: { ...card, backgroundColor: '#0a0f1ef0', borderColor: '#a855f733', color: '#e6ebf5' },
    ToolUse: { color: '#b8c2d6', backgroundColor: '#0b1020f0', radius: 8, paddingX: 8 },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    try {
      const set = await $.theme.set(LOOK)

      if (!set.isDrawn) {
        $.ui.status(set.reason)
      }
    } catch (error) {
      // Older build without `style`: keep colors + stars.
      $.ui.log(String(error))
      await $.theme.set({ colors: theme, backdrop: LOOK.backdrop })
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="A dark starfield with faint cyan and violet glow" isInteractive />
  })
}
