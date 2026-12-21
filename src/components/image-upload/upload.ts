import { acceptsFile } from '../upload/request'

const imageTypes: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', jfif: 'image/jpeg', png: 'image/png', apng: 'image/apng',
  gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', avif: 'image/avif', bmp: 'image/bmp',
  ico: 'image/x-icon', tif: 'image/tiff', tiff: 'image/tiff', heic: 'image/heic', heif: 'image/heif',
}

export function acceptsImage(name: string, mime: string, tokens: readonly string[]) {
  if (!mime) {
    const extension = name.match(/\.([^.]+)$/)?.[1]
    if (extension && Object.hasOwn(imageTypes, extension)) mime = imageTypes[extension]
  }
  return mime.startsWith('image/') && acceptsFile(name, mime, tokens)
}
