import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, screen, waitFor } from 'storybook/test'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { apiError } from '../../.storybook/storyApi'
import type { GetLibraryStatusDto } from '@/interfaces/api/admin/GetLibraryStatusDto'
import LibraryStatusCard from './LibraryStatusCard'

const status: GetLibraryStatusDto = {
  libraryPath: '/photos',
  libraryPathExists: true,
  totalAlbums: 24,
  publicAlbums: 9,
  totalPhotos: 4312,
  pendingThumbnails: 0,
  isScanRunning: false,
  scanProcessed: 0,
  scanTotal: 0,
  lastScanStartedAt: '2025-03-14T09:00:00Z',
  lastScanCompletedAt: '2025-03-14T09:02:00Z',
  lastScanMessage: 'Found 2 new albums and 140 new photos',
}

const meta = {
  component: LibraryStatusCard,
  parameters: {
    api: { 'GET /api/Admin/GetLibraryStatus': status },
  },
} satisfies Meta<typeof LibraryStatusCard>

export default meta
type Story = StoryObj<typeof meta>

export const Idle: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByText('4,312')).toBeVisible()
    await expect(canvas.getByText(/Found 2 new albums and 140 new photos/)).toBeVisible()

    // Queueing a scan tells the API, says so, and waits for the scan to start
    await userEvent.click(canvas.getByRole('button', { name: 'Scan library' }))
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('POST', '/api/Admin/ScanLibrary', undefined))
    await expect(await screen.findByText('The library scan will start shortly')).toBeVisible()
    await expect(await canvas.findByRole('button', { name: 'Scanning…' })).toBeDisabled()
  },
}

export const NeverScanned: Story = {
  parameters: { api: { 'GET /api/Admin/GetLibraryStatus': { ...status, lastScanStartedAt: null, lastScanCompletedAt: null, lastScanMessage: null } } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(/No scan has run since the server started/)).toBeVisible()
  },
}

/** Partway through making thumbnails */
export const Scanning: Story = {
  parameters: {
    api: { 'GET /api/Admin/GetLibraryStatus': { ...status, isScanRunning: true, pendingThumbnails: 860, scanProcessed: 1240, scanTotal: 2100 } },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Generating thumbnails: 1,240 of 2,100')).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Scanning…' })).toBeDisabled()
  },
}

export const FolderMissing: Story = {
  parameters: {
    api: { 'GET /api/Admin/GetLibraryStatus': { ...status, libraryPathExists: false, totalAlbums: 0, publicAlbums: 0, totalPhotos: 0 } },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Folder missing')).toBeVisible()
  },
}

/** Queueing the scan fails: the card says why */
export const ScanFails: Story = {
  parameters: {
    api: {
      'GET /api/Admin/GetLibraryStatus': status,
      'POST /api/Admin/ScanLibrary': apiError(500, 'Hangfire is not running'),
    },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Scan library' }))
    await expect(await screen.findByText('Hangfire is not running')).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Scan library' })).toBeEnabled()
  },
}

export const Light: Story = { globals: { scheme: 'light' } }
