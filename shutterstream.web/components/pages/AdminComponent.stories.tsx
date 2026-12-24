import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, screen, waitFor } from 'storybook/test'
import { adminAlbums } from '../../.storybook/albums'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { apiError, apiLoading } from '../../.storybook/storyApi'
import type { GetLibraryStatusDto } from '@/interfaces/api/admin/GetLibraryStatusDto'
import AdminComponent from './AdminComponent'

const libraryStatus: GetLibraryStatusDto = {
  libraryPath: '/photos',
  libraryPathExists: true,
  totalAlbums: 3,
  publicAlbums: 2,
  totalPhotos: 577,
  pendingThumbnails: 0,
  isScanRunning: false,
  scanProcessed: 0,
  scanTotal: 0,
  lastScanStartedAt: '2025-03-14T09:00:00Z',
  lastScanCompletedAt: '2025-03-14T09:02:00Z',
  lastScanMessage: 'No changes',
}

const meta = {
  component: AdminComponent,
  parameters: {
    layout: 'fullscreen',
    api: {
      'GET /api/Admin/GetAdminAlbums': { albums: adminAlbums },
      'GET /api/Admin/GetLibraryStatus': libraryStatus,
    },
  },
} satisfies Meta<typeof AdminComponent>

export default meta
type Story = StoryObj<typeof meta>

export const WithAlbums: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByRole('heading', { level: 1, name: 'Admin' })).toBeVisible()
    await expect(await canvas.findByText('577')).toBeVisible()

    // Only the private albums, then a search that matches the folder name rather than the title
    await userEvent.click(canvas.getByText('Private'))
    await expect(canvas.queryByText('Lake District')).toBeNull()
    await expect(canvas.getByText('Iceland')).toBeVisible()

    await userEvent.click(canvas.getByText('All'))
    await userEvent.type(canvas.getByRole('textbox', { name: 'Search albums' }), '2025-03')
    await expect(canvas.getByText('Lake District')).toBeVisible()
    await expect(canvas.queryByText('Iceland')).toBeNull()

    // Making the album private tells the API
    await userEvent.click(canvas.getByRole('switch', { name: 'Make Lake District private' }))
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('PATCH', '/api/Admin/SetAlbumVisibility', { albumId: 1, isPublic: false }))
    await expect(await screen.findByText('Album visibility updated')).toBeVisible()
  },
}

/** A new install: no albums, and the library has never been scanned */
export const NoAlbums: Story = {
  parameters: {
    api: {
      'GET /api/Admin/GetAdminAlbums': { albums: [] },
      'GET /api/Admin/GetLibraryStatus': { ...libraryStatus, totalAlbums: 0, publicAlbums: 0, totalPhotos: 0, lastScanStartedAt: null, lastScanCompletedAt: null, lastScanMessage: null },
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(/No albums found/)).toBeVisible()
    await expect(await canvas.findByText(/No scan has run since the server started/)).toBeVisible()
  },
}

export const Loading: Story = {
  parameters: { api: { 'GET /api/Admin/GetAdminAlbums': apiLoading, 'GET /api/Admin/GetLibraryStatus': apiLoading } },
}

/** The API is down: the page says so rather than claiming there are no albums */
export const LoadFails: Story = {
  parameters: { api: { 'GET /api/Admin/GetAdminAlbums': apiError(500, 'Server error') } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('The albums could not be loaded.')).toBeVisible()
  },
}

export const Light: Story = { globals: { scheme: 'light' } }
