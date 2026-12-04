import type { GalleryAlbum, GalleryConfig } from "@/types/galleryConfig";
import gallerySettings from "../data/settings/gallery.json";

export const galleryConfig: GalleryConfig = {
	albums: gallerySettings.albums as GalleryAlbum[],
	columnWidth: gallerySettings.columnWidth,
};
