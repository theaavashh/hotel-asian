export interface GalleryImage {
  id: string;
  filename: string;
  originalName: string;
  path: string;
  mimetype: string;
  size: number;
  uploadedAt: string;
}

export interface GalleryLayout {
  gridClass: string;
  aspectClass: string;
  minHeight: string;
}

export interface GalleryConfig {
  readonly GRID_COLUMNS: number;
  readonly GAP_SIZE: string;
  readonly LAYOUTS: Record<string, GalleryLayout>;
}

export const GALLERY_CONFIG: GalleryConfig = {
  GRID_COLUMNS: 12,
  GAP_SIZE: 'gap-3',
  LAYOUTS: {
    // Full row layout for every 3rd image (0, 3, 6, 9, 12...)
    FULL_ROW: {
      gridClass: 'col-span-12',
      aspectClass: 'aspect-[16/9]',
      minHeight: 'max-h-[500px]'
    },
    // Left half for every 3rd + 1 image (1, 4, 7, 10, 13...)
    LEFT_HALF: {
      gridClass: 'col-span-6',
      aspectClass: 'aspect-[4/3]',
      minHeight: 'min-h-[400px]'
    },
    // Right half for every 3rd + 2 image (2, 5, 8, 11, 14...)
    RIGHT_HALF: {
      gridClass: 'col-span-6',
      aspectClass: 'aspect-[4/3]',
      minHeight: 'min-h-[400px]'
    }
  }
};
