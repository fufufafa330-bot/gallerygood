export function format(value) { if (!value) return ''; return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value)) }

const MEDIA_CACHE_NAME = 'mygallery-media-thumbnails-v1'
const MEDIA_CACHE_TTL = 3 * 60 * 60 * 1000
const thumbnailPromises = new Map()
const objectUrls = new Set()

function createObjectUrl(blob) {
	const objectUrl = URL.createObjectURL(blob)
	objectUrls.add(objectUrl)
	return objectUrl
}

export async function clearMediaThumbnailCache() {
	thumbnailPromises.clear()
	objectUrls.forEach(objectUrl => URL.revokeObjectURL(objectUrl))
	objectUrls.clear()
	if ('caches' in window) await caches.delete(MEDIA_CACHE_NAME)
	window.dispatchEvent(new Event('mygallery:media-cache-cleared'))
}

function cacheKey(filePath, mediaType) {
	return new Request(`/__mygallery-thumbnail__/${mediaType}/${encodeURIComponent(filePath)}`)
}

async function createVideoThumbnail(sourceUrl) {
	const video = document.createElement('video')
	video.muted = true
	video.playsInline = true
	video.preload = 'metadata'
	video.crossOrigin = 'anonymous'
	video.src = sourceUrl

	await new Promise((resolve, reject) => {
		video.addEventListener('loadedmetadata', resolve, { once: true })
		video.addEventListener('error', () => reject(new Error('Video thumbnail could not be loaded')), { once: true })
	})

	if (Number.isFinite(video.duration) && video.duration > 0) {
		video.currentTime = Math.min(1, video.duration / 2)
		await new Promise((resolve, reject) => {
			video.addEventListener('seeked', resolve, { once: true })
			video.addEventListener('error', () => reject(new Error('Video thumbnail frame could not be read')), { once: true })
		})
	}

	const width = Math.min(video.videoWidth || 640, 640)
	const height = Math.max(1, Math.round(width * (video.videoHeight || 360) / (video.videoWidth || 640)))
	const canvas = document.createElement('canvas')
	canvas.width = width
	canvas.height = height
	canvas.getContext('2d').drawImage(video, 0, 0, width, height)

	return new Promise((resolve, reject) => {
		canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Video thumbnail could not be created')), 'image/jpeg', 0.78)
	})
}

export async function getCachedThumbnail(filePath, mediaType, sourceUrl) {
	const key = `${mediaType}:${filePath}`
	if (thumbnailPromises.has(key)) return thumbnailPromises.get(key)

	const promise = (async () => {
		const request = cacheKey(filePath, mediaType)
		const cache = 'caches' in window ? await caches.open(MEDIA_CACHE_NAME) : null
		const cached = cache ? await cache.match(request) : null
		const expiresAt = Number(cached?.headers.get('x-mygallery-expires-at'))

		if (cached && expiresAt > Date.now()) {
			return createObjectUrl(await cached.blob())
		}
		if (cached) await cache.delete(request)

		const blob = mediaType === 'video'
			? await createVideoThumbnail(sourceUrl)
			: await fetch(sourceUrl).then(response => {
				if (!response.ok) throw new Error('Image thumbnail could not be loaded')
				return response.blob()
			})

		if (cache) {
			const headers = new Headers({
				'Content-Type': blob.type || 'image/jpeg',
				'X-MyGallery-Expires-At': String(Date.now() + MEDIA_CACHE_TTL),
			})
			await cache.put(request, new Response(blob, { headers }))
		}

		return createObjectUrl(blob)
	})()

	thumbnailPromises.set(key, promise)
	try {
		return await promise
	} finally {
		thumbnailPromises.delete(key)
	}
}
