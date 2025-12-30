// LLM-based crisis point generation with Geographical Characteristics
// Uses Regional Weights and LLM strategies to create realistic maritime crises

const BUSAN_COORDS = { lat: 35.1796, lng: 129.0756 }

// Maritime Waypoints
const WAYPOINTS = {
    WEST_COAST: [
        { lat: 34.8, lng: 128.8 }, { lat: 34.2, lng: 127.8 },
        { lat: 33.9, lng: 126.5 }, { lat: 34.5, lng: 125.8 },
        { lat: 35.8, lng: 125.5 }, { lat: 37.2, lng: 126.0 }
    ],
    EAST_COAST: [
        { lat: 35.5, lng: 129.5 }, { lat: 36.2, lng: 129.6 }
    ],
    CHINA: [
        { lat: 34.0, lng: 128.0 }, { lat: 32.5, lng: 126.0 }
    ],
    JAPAN: [
        { lat: 34.8, lng: 129.5 }, { lat: 34.0, lng: 130.0 }
    ]
}

const CRISIS_TYPES = ['pirate', 'oil_spill', 'illegal_fishing', 'ghost_net', 'signal', 'smuggling']

// Regional Mapping
const REGIONAL_WEIGHTS: Record<string, Record<string, number>> = {
    'YELLOW_SEA': {
        'illegal_fishing': 40, 'ghost_net': 25, 'signal': 15, 'smuggling': 10, 'oil_spill': 5, 'pirate': 5
    },
    'JAPAN_SEA': {
        'signal': 40, 'ghost_net': 20, 'pirate': 15, 'illegal_fishing': 15, 'oil_spill': 5, 'smuggling': 5
    },
    'STRAIT': {
        'signal': 30, 'oil_spill': 20, 'pirate': 20, 'ghost_net': 15, 'illegal_fishing': 10, 'smuggling': 5
    },
    'DEFAULT': {
        'signal': 30, 'ghost_net': 20, 'illegal_fishing': 20, 'pirate': 15, 'oil_spill': 10, 'smuggling': 5
    }
}

function getWaypointsForCity(cityName: string, destination: { lat: number, lng: number }): { lat: number, lng: number }[] {
    const name = cityName.toLowerCase()
    if (name.includes('incheon') || name.includes('gunsan') || name.includes('mokpo') || (destination.lng < 127.0 && destination.lat > 34.0)) return WAYPOINTS.WEST_COAST
    if (name.includes('gangneung') || name.includes('pohang') || name.includes('ulsan') || (destination.lng > 129.2 && destination.lat > 35.3)) return WAYPOINTS.EAST_COAST
    if (name.includes('shanghai') || name.includes('qingdao') || destination.lng < 123.0) return WAYPOINTS.CHINA
    if (name.includes('tokyo') || name.includes('osaka') || name.includes('fukuoka') || destination.lng > 129.5) return WAYPOINTS.JAPAN
    return []
}

function getRegion(cityName: string, coords: { lat: number, lng: number }): string {
    const name = cityName.toLowerCase()
    if (name.includes('incheon') || name.includes('shanghai') || name.includes('qingdao') || coords.lng < 125.0) return 'YELLOW_SEA'
    if (name.includes('fukuoka') || (coords.lat < 35.5 && coords.lng > 128.0 && coords.lng < 130.0)) return 'STRAIT'
    if (name.includes('pohang') || name.includes('tokyo') || coords.lat > 36.0) return 'JAPAN_SEA'
    return 'DEFAULT'
}

function getRandomCrisisType(region: string): string {
    const weights = REGIONAL_WEIGHTS[region] || REGIONAL_WEIGHTS.DEFAULT
    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0)
    let random = Math.random() * totalWeight
    for (const [type, weight] of Object.entries(weights)) {
        if (random < weight) return type
        random -= weight
    }
    return 'signal'
}

export default defineEventHandler(async (event) => {
    const body = await readBody(event)
    const { city, baseCity, count = 3, existingNodes = [], includeCross = true } = body

    if (!city?.coordinates) throw createError({ statusCode: 400, statusMessage: 'City required' })

    const base = baseCity?.coordinates || BUSAN_COORDS
    const waypoints = getWaypointsForCity(city.name, city.coordinates)
    const region = getRegion(city.name, city.coordinates)

    const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyDvMfD4u0i3MdVAkmwlmkWk2KZz6iH8ITk'

    const regionalContext = region === 'YELLOW_SEA' ? 'YELLOW SEA: High fishing lane, many nets, territorial waters.'
        : region === 'JAPAN_SEA' ? 'JAPAN SEA: Deep open water, signal interference, naval activity.'
            : region === 'STRAIT' ? 'KOREA STRAIT: Extreme traffic density, collision risks, piracy choke points.'
                : 'Coastal waters.'

    const prompt = `Maritime Navigator task: Generate ${count} crisis coordinates from Busan to ${city.name}.
    GEOGRAPHY: ${regionalContext}
    WAYPOINTS: ${waypoints.length > 0 ? waypoints.map(w => `(${w.lat},${w.lng})`).join(' -> ') : 'Direct'}

    REQUIREMENTS:
    1. Points must be in WATER.
    2. Respect regional activity: ${region === 'YELLOW_SEA' ? 'Focus on Fishing/Nets.' : 'Focus on Traffic/Oil/Signals.'}
    3. Output JSON: [{"lat": number, "lng": number, "type": "string"}]`

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { responseMimeType: "application/json", temperature: 0.5 }
            })
        })

        if (!response.ok) return fallbackGeneration(city, base, count, includeCross, waypoints, region)

        const data = await response.json()
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
        let llmPoints = JSON.parse(content)

        const nodes = llmPoints.map((point: any, i: number) => {
            let nodeType = point.type
            if (includeCross && i === 0) nodeType = 'cross'
            else if (!CRISIS_TYPES.includes(nodeType)) nodeType = getRandomCrisisType(region)

            return {
                id: `crisis-${Date.now()}-${i}`,
                category: nodeType === 'cross' ? 'processing' : 'controllable',
                type: nodeType,
                coordinates: { lat: point.lat, lng: point.lng },
                description: `${nodeType.replace('_', ' ')} emergency`,
                status: 'active',
                dangerLevel: 0,
                maxDanger: 100,
                connectedTo: null
            }
        })
        return { success: true, nodes }
    } catch (e) {
        return fallbackGeneration(city, base, count, includeCross, waypoints, region)
    }
})

function fallbackGeneration(city: any, base: any, count: number, includeCross: boolean, waypoints: any[], region: string) {
    const nodes = []
    const fullPath = [base, ...waypoints, city.coordinates]
    // Simple interpolation fallback
    for (let i = 0; i < count; i++) {
        const isCross = includeCross && i === 0
        const progress = isCross ? 0.2 : 0.3 + (i / count) * 0.5
        const lat = base.lat + (city.coordinates.lat - base.lat) * progress + (Math.random() - 0.5) * 0.5
        const lng = base.lng + (city.coordinates.lng - base.lng) * progress + (Math.random() - 0.5) * 0.5
        const type = isCross ? 'cross' : getRandomCrisisType(region)

        nodes.push({
            id: `fallback-${Date.now()}-${i}`,
            category: type === 'cross' ? 'processing' : 'controllable',
            type: type,
            coordinates: { lat, lng },
            description: `${type.replace('_', ' ')} emergency (Fallback)`,
            status: 'active',
            dangerLevel: 0,
            maxDanger: 100,
            connectedTo: null
        })
    }
    return { success: true, nodes }
}
