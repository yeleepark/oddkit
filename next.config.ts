import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

export default withNextIntl({
  // Files the placeholder route needs at runtime but tracing does not pick up on its own:
  // the label font, and the libvips shared library that sharp loads natively.
  outputFileTracingIncludes: {
    '/placeholder/*': [
      './src/features/tools/dummy-image/assets/*',
      './node_modules/.pnpm/@img+sharp-libvips-*/node_modules/@img/*/lib/**/*',
    ],
  },
})
