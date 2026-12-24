import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import type { GetPhotoDto } from '@/interfaces/api/photos/GetPhotoDto'
import PhotoDetailsCard from './PhotoDetailsCard'

const photo: GetPhotoDto = {
  photoId: 51,
  title: 'Catbells at sunrise',
  description: null,
  albumId: 4,
  albumTitle: 'Lake District',
  width: 6048,
  height: 4024,
  version: 1700000000,
  positionInAlbum: 3,
  albumPhotoCount: 128,
  previousPhotoId: 50,
  nextPhotoId: 52,
  dateTaken: '2025-03-14T06:42:00Z',
  cameraMake: 'NIKON CORPORATION',
  cameraModel: 'NIKON Z 6_2',
  lensModel: 'NIKKOR Z 24-70mm f/4 S',
  focalLength: 35,
  aperture: 5.6,
  exposureTime: '1/250',
  iso: 200,
}

const meta = {
  component: PhotoDetailsCard,
  args: { photo },
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
} satisfies Meta<typeof PhotoDetailsCard>

export default meta
type Story = StoryObj<typeof meta>

export const AllDetails: Story = {
  play: async ({ canvas }) => {
    // Taken in camera wall clock time, so it shows the same whatever the viewer's timezone
    await expect(canvas.getByText(/^14 March 2025.* 06:42$/)).toBeVisible()
    // The make is dropped when the model already names the brand
    await expect(canvas.getByText('NIKON Z 6_2')).toBeVisible()
    await expect(canvas.getByText('35mm · f/5.6 · 1/250s · ISO 200')).toBeVisible()
    await expect(canvas.getByText('6048 × 4024')).toBeVisible()
  },
}

/** A scan or an edited export: only some of the details survive */
export const SomeDetails: Story = {
  args: { photo: { ...photo, dateTaken: null, lensModel: null, cameraMake: 'FUJIFILM', cameraModel: 'X100V', focalLength: null, iso: null } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('FUJIFILM X100V')).toBeVisible()
    await expect(canvas.queryByText('Taken')).toBeNull()
    await expect(canvas.queryByText('Lens')).toBeNull()
  },
}

export const NoDetails: Story = {
  args: {
    photo: { ...photo, dateTaken: null, cameraMake: null, cameraModel: null, lensModel: null, focalLength: null, aperture: null, exposureTime: null, iso: null },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No camera details were recorded for this photo.')).toBeVisible()
  },
}

export const Light: Story = { globals: { scheme: 'light' } }
