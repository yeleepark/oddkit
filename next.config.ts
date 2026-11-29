import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

export default withNextIntl({
  // The placeholder route reads its label font from disk at runtime.
  outputFileTracingIncludes: {
    '/placeholder/*': ['./src/features/tools/dummy-image/assets/*'],
  },
})
