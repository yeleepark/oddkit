/** Route path of the Claude Code plugin page (locale prefix is added by the router). */
export const CLAUDE_PLUGIN_PATH = '/claude-plugin'

export const PLUGIN_REPO_URL = 'https://github.com/yeleepark/oddkit-claude-plugin'

/** Run inside Claude Code, in this order. Commands are never translated. */
export const INSTALL_COMMANDS = [
  '/plugin marketplace add yeleepark/oddkit-claude-plugin',
  '/plugin install oddkit@oddkit',
] as const

/** Complete example requests. Claude understands any language, so these stay as typed. */
export const USAGE_EXAMPLES = [
  '/oddkit:image 800x600 jpg 2MB',
  '/oddkit:image 400x300 png, webp, gif each exactly 1MB',
  '/oddkit:image 5 images of 100KB in tests/fixtures/images',
] as const

/** jpg is the default format when none is given. */
export const SUPPORTED_FORMATS = ['jpg', 'png', 'webp', 'gif', 'avif', 'tiff', 'bmp', 'ico', 'svg'] as const
