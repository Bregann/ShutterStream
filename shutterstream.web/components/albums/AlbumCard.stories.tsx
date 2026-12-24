import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import AlbumCard from './AlbumCard'

const album = {
  albumId: 4,
  title: 'Lake District',
  description: 'A week walking the fells',
  photoCount: 128,
  coverPhotoId: 51,
  coverPhotoVersion: 1700000000,
  albumDate: '2025-03-14T00:00:00Z',
}

const meta = {
  component: AlbumCard,
  args: { album },
  decorators: [(Story) => <div style={{ width: 320 }}><Story /></div>],
} satisfies Meta<typeof AlbumCard>

export default meta
type Story = StoryObj<typeof meta>

export const WithCover: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link')).toHaveAttribute('href', '/album/4')
    await expect(canvas.getByText('128 photos · March 2025')).toBeVisible()
    await expect(canvas.getByRole('img', { name: 'Lake District' }))
      .toHaveAttribute('src', '/api/Photos/GetPhotoImage?photoId=51&size=0&v=1700000000')
  },
}

/** No cover photo yet, one photo and no date */
export const NoCover: Story = {
  args: { album: { ...album, coverPhotoId: null, coverPhotoVersion: null, photoCount: 1, albumDate: null } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img', { name: 'Lake District' })).toBeNull()
    await expect(canvas.getByText('1 photo')).toBeVisible()
  },
}

export const Light: Story = { args: { album: { ...album, coverPhotoId: null, coverPhotoVersion: null } }, globals: { scheme: 'light' } }
