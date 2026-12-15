export type GeoResult = {
  lat: number
  lng: number
  timezone: string
  displayName: string
}

export async function geocodeCity(city: string): Promise<GeoResult | null> {
  const encoded = encodeURIComponent(city)
  const url = `https://nominatim.openstreetmap.org/search?q=${encoded}&format=json&limit=1`

  const res = await fetch(url, {
    headers: { 'User-Agent': 'GroupOrbit/1.0 (astrology app)' },
  })

  if (!res.ok) return null
  const data = await res.json()
  if (!data.length) return null

  const { lat, lon, display_name } = data[0]
  const latNum = parseFloat(lat)
  const lngNum = parseFloat(lon)

  const tzRes = await fetch(
    `https://timeapi.io/api/TimeZone/coordinate?latitude=${latNum}&longitude=${lngNum}`,
  )
  let timezone = 'UTC'
  if (tzRes.ok) {
    const tzData = await tzRes.json()
    timezone = tzData.timeZone || 'UTC'
  }

  return { lat: latNum, lng: lngNum, timezone, displayName: display_name }
}
