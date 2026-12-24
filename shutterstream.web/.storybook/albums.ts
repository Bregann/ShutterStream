import type { AdminAlbumItem } from '@/interfaces/api/admin/GetAdminAlbumsDto'
import type { AlbumSummaryItem } from '@/interfaces/api/albums/GetAlbumsDto'

// Story albums shared by the gallery and admin stories. Covers point at the API, which isn't there in Storybook, so
// the images don't load; nothing a story checks depends on them
export const adminAlbums: AdminAlbumItem[] = [
  {
    albumId: 1, folderName: '2025-03 Lake District', title: 'Lake District', isPublic: true, photoCount: 128, hiddenPhotoCount: 3,
    viewCount: 1543, coverPhotoId: 51, coverPhotoVersion: 1700000000, albumDate: '2025-03-01T00:00:00Z',
  },
  {
    albumId: 2, folderName: '2025-06 Iceland', title: 'Iceland', isPublic: false, photoCount: 412, hiddenPhotoCount: 0,
    viewCount: 0, coverPhotoId: 210, coverPhotoVersion: 1700000000, albumDate: '2025-06-01T00:00:00Z',
  },
  {
    albumId: 3, folderName: 'Garden birds', title: 'Garden birds', isPublic: true, photoCount: 37, hiddenPhotoCount: 0,
    viewCount: 88, coverPhotoId: null, coverPhotoVersion: null, albumDate: null,
  },
]

export const galleryAlbums: AlbumSummaryItem[] = adminAlbums
  .filter(album => album.isPublic)
  .map(({ albumId, title, photoCount, coverPhotoId, coverPhotoVersion, albumDate }) => ({
    albumId, title, description: '', photoCount, coverPhotoId, coverPhotoVersion, albumDate,
  }))
