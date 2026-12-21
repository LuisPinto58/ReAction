export function photoDataUrl(photo) {
    if (!photo) return ''

    const base64 = photo.replace(/-/g, '+').replace(/_/g, '/')
    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')

    return `data:image/jpeg;base64,${paddedBase64}`
}
