import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, screen, waitFor } from 'storybook/test'
import { adminAlbums } from '../../.storybook/albums'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { apiError } from '../../.storybook/storyApi'
import AdminAlbumsTable from './AdminAlbumsTable'

const meta = {
  component: AdminAlbumsTable,
  args: { albums: adminAlbums },
} satisfies Meta<typeof AdminAlbumsTable>

export default meta
type Story = StoryObj<typeof meta>

export const WithAlbums: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('3 hidden')).toBeVisible()
    await expect(canvas.getByText('1,543')).toBeVisible()

    // Publishing the private album tells the API, and says so
    await userEvent.click(canvas.getByRole('switch', { name: 'Make Iceland public' }))
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('PATCH', '/api/Admin/SetAlbumVisibility', { albumId: 2, isPublic: true }))
    await expect(await screen.findByText('Album visibility updated')).toBeVisible()
  },
}

export const NoAlbums: Story = {
  args: { albums: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/No albums found/)).toBeVisible()
  },
}

/** Changing an album's visibility fails: the table says why */
export const UpdateFails: Story = {
  parameters: { api: { 'PATCH /api/Admin/SetAlbumVisibility': apiError(404, 'Album not found') } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('switch', { name: 'Make Lake District private' }))
    await expect(await screen.findByText('Album not found')).toBeVisible()
  },
}

export const Light: Story = { globals: { scheme: 'light' } }
