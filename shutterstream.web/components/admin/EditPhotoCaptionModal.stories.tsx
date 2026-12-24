import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, screen, waitFor } from 'storybook/test'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { apiError } from '../../.storybook/storyApi'
import type { AdminPhotoItem } from '@/interfaces/api/admin/GetAdminAlbumDto'
import EditPhotoCaptionModal from './EditPhotoCaptionModal'

const photo: AdminPhotoItem = {
  photoId: 51,
  subFolder: 'Day 1',
  fileName: 'DSC_0412.jpg',
  width: 6048,
  height: 4024,
  version: 1700000000,
  isHidden: false,
  viewCount: 42,
  title: 'Catbells',
  description: null,
  isAiCaption: false,
}

const meta = {
  component: EditPhotoCaptionModal,
  args: { albumId: 1, photo, onClose: fn() },
} satisfies Meta<typeof EditPhotoCaptionModal>

export default meta
type Story = StoryObj<typeof meta>

export const Editing: Story = {
  play: async ({ args, userEvent }) => {
    const title = await screen.findByRole('textbox', { name: 'Title' })
    await expect(title).toHaveValue('Catbells')

    await userEvent.clear(title)
    await userEvent.type(title, 'Catbells at sunrise')
    await userEvent.type(screen.getByRole('textbox', { name: 'Description' }), 'Mist over Derwentwater')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('PATCH', '/api/Admin/UpdatePhotoCaption', {
      photoId: 51,
      title: 'Catbells at sunrise',
      description: 'Mist over Derwentwater',
    }))
    await expect(await screen.findByText('Caption saved')).toBeVisible()
    await waitFor(() => expect(args.onClose).toHaveBeenCalled())
  },
}

export const Cancel: Story = {
  play: async ({ args, userEvent }) => {
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }))
    await expect(args.onClose).toHaveBeenCalled()
    await expect(apiCalls).not.toHaveBeenCalled()
  },
}

/** Saving fails: the modal stays open and says why */
export const SaveFails: Story = {
  parameters: { api: { 'PATCH /api/Admin/UpdatePhotoCaption': apiError(400, 'The title is too long') } },
  play: async ({ args, userEvent }) => {
    await userEvent.click(await screen.findByRole('button', { name: 'Save' }))
    await expect(await screen.findByText('The title is too long')).toBeVisible()
    await expect(args.onClose).not.toHaveBeenCalled()
  },
}

/** With no photo chosen the modal is closed */
export const Closed: Story = {
  args: { photo: null },
  play: async () => {
    await expect(screen.queryByRole('dialog')).toBeNull()
  },
}

export const Light: Story = { globals: { scheme: 'light' } }
