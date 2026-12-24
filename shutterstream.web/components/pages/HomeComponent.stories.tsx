import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, waitFor } from 'storybook/test'
import { galleryAlbums } from '../../.storybook/albums'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { apiError, apiLoading } from '../../.storybook/storyApi'
import HomeComponent from './HomeComponent'

const meta = {
  component: HomeComponent,
  parameters: {
    layout: 'fullscreen',
    api: { 'GET /api/Albums/GetAlbums': { albums: galleryAlbums } },
  },
} satisfies Meta<typeof HomeComponent>

export default meta
type Story = StoryObj<typeof meta>

export const WithAlbums: Story = {
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { level: 1, name: 'Albums' })).toBeVisible()
    await expect(canvas.getByText('2 albums')).toBeVisible()
    await expect(canvas.getByRole('link', { name: /Garden birds/ })).toHaveAttribute('href', '/album/3')
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('GET', '/api/Albums/GetAlbums', undefined))
  },
}

export const NoAlbums: Story = {
  parameters: { api: { 'GET /api/Albums/GetAlbums': { albums: [] } } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('No albums have been published yet.')).toBeVisible()
  },
}

export const Loading: Story = {
  parameters: { api: { 'GET /api/Albums/GetAlbums': apiLoading } },
}

/** The API is down: the page says so rather than claiming there are no albums */
export const LoadFails: Story = {
  parameters: { api: { 'GET /api/Albums/GetAlbums': apiError(503, 'Service unavailable') } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('The albums could not be loaded.')).toBeVisible()
    await expect(canvas.queryByText('No albums have been published yet.')).toBeNull()
  },
}

export const Light: Story = { globals: { scheme: 'light' } }
