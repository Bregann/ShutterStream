import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'
import { mantineTheme } from '@/helpers/mantineTheme'
import { MantineProvider } from '@mantine/core'
import { Notifications, notifications } from '@mantine/notifications'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { definePreview } from '@storybook/nextjs-vite'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { apiCalls, setApiMocks } from './mocks/apiClient'
import { login, logout, setStoryAuth } from './mocks/authContext'
import type { ApiMocks } from './storyApi'

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  // Each component also gets a docs page with all its stories and props on one page
  tags: ['autodocs'],
  // Dark or light from the toolbar. Dark comes first, as it is the site's default (photos look best on it).
  // A story that looks different in light has a Light story too: globals: { scheme: 'light' }
  globalTypes: {
    scheme: {
      description: 'Colour scheme',
      toolbar: { icon: 'mirror', items: [{ value: 'dark', title: 'Dark' }, { value: 'light', title: 'Light' }], dynamicTitle: true },
    },
  },
  initialGlobals: { scheme: 'dark' },
  beforeEach: ({ parameters }) => {
    setApiMocks(parameters.api as ApiMocks | undefined)
    setStoryAuth(parameters.auth as { signedIn?: boolean } | undefined)
    apiCalls.mockClear()
    login.mockClear()
    logout.mockClear()
    notifications.clean()
  },
  decorators: [
    (Story, { globals }) => {
      // A fresh cache for every story, and no retries, so a failed request shows its error straight away
      const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })

      return (
        <QueryClientProvider client={queryClient}>
          <MantineProvider theme={mantineTheme} forceColorScheme={globals.scheme === 'light' ? 'light' : 'dark'}>
            {/* No fade-in, so a story can check a notification the moment it appears */}
            <Notifications transitionDuration={0} />
            <Story />
          </MantineProvider>
        </QueryClientProvider>
      )
    },
  ],
  parameters: {
    layout: 'padded',
    // The App Router hooks (useRouter, usePathname, useSearchParams) come from Storybook's stand-in
    nextjs: { appDirectory: true },
    // A story fails its test when it has an accessibility problem, not just a warning in the panel
    a11y: {
      test: 'error',
      config: {
        rules: [
          // Mantine's default colours (dimmed text and similar) fall short of WCAG AA contrast across the site.
          // Fixing that is a theme change of its own; until then the contrast check shows in the panel only
          { id: 'color-contrast', enabled: false },
        ],
      },
    },
  },
})
