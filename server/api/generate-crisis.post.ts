// LLM-based crisis point generation with Enhanced Geographical Variety
// Strictly enforces variety to prevent repetitive crisis types

const BUSAN_COORDS = { lat: 35.1796, lng: 129.0756 }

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

const REGIONAL_WEIGHTS: Record<string, Record<string, number>> = {
    'YELLOW_SEA': { 'illegal_fishing': 40, 'ghost_net': 25, 'signal': 15, 'smuggling': 10, 'oil_spill': 5, 'pirate': 5 },
    'JAPAN_SEA': { 'signal': 40, 'ghost_net': 20, 'pirate': 15, 'illegal_fishing': 15, 'oil_spill': 5, 'smuggling': 5 },
    'STRAIT': { 'signal': 30, 'oil_spill': 20, 'pirate': 20, 'ghost_net': 15, 'illegal_fishing': 10, 'smuggling': 5 },
    'DEFAULT': { 'signal': 30, 'ghost_net': 20, 'illegal_fishing': 20, 'pirate': 15, 'oil_spill': 10, 'smuggling': 5 }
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

function getRandomCrisisType(region: string, exclude: Set<string> = new Set()): string {
    const weights = REGIONAL_WEIGHTS[region] || REGIONAL_WEIGHTS.DEFAULT
    // Filter out excluded types if possible
    let filteredWeights = Object.fromEntries(Object.entries(weights).filter(([k]) => !exclude.has(k)))
    if (Object.keys(filteredWeights).length === 0) filteredWeights = weights // Fallback

    const totalWeight = Object.values(filteredWeights).reduce((a, b) => a + b, 0)
    let random = Math.random() * totalWeight
    for (const [type, weight] of Object.entries(filteredWeights)) {
        if (random < weight) return type
        random -= weight
    }
    return 'signal'
}

export default defineEventHandler(async (event) => {
    const body = await readBody(event)
    const { city, baseCity, count = 3, includeCross = true, existingNodes = [] } = body
    if (!city?.coordinates) throw createError({ statusCode: 400, statusMessage: 'City required' })

    const base = baseCity?.coordinates || BUSAN_COORDS
    const waypoints = getWaypointsForCity(city.name, city.coordinates)
    const region = getRegion(city.name, city.coordinates)
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyDvMfD4u0i3MdVAkmwlmkWk2KZz6iH8ITk'

    // Helper to check distance
    const MIN_DISTANCE_KM = 50
    function isTooClose(lat: number, lng: number, nodes: any[]) {
        return nodes.some(node => {
            const dist = Math.sqrt(Math.pow(lat - node.coordinates.lat, 2) + Math.pow(lng - node.coordinates.lng, 2)) * 111
            return dist < MIN_DISTANCE_KM
        })
    }

    const regionalHint = region === 'YELLOW_SEA' ? 'Yellow Sea (Fishing/Illegal/Nets focused)'
        : region === 'JAPAN_SEA' ? 'Japan Sea (Signals/Open water interference focused)'
            : region === 'STRAIT' ? 'Korea Strait (High traffic/Oil spill/Piracy focused)'
                : 'Coastal waters'

    const prompt = `Act as a Maritime Incident Generator. Generate ${count} UNIQUE incidents for a voyage from Busan to ${city.name}.
    GEOGRAPHICAL CONTEXT: ${regionalHint}
    
    STRICT RULES:
    1. Points must be in water (follow waypoints: ${waypoints.map(w => `(${w.lat},${w.lng})`).join(' -> ')}).
    2. STRICTLY AVOID LAND. Ensure coordinates are in the ocean/sea.
    3. DISTRIBUTE POINTS ALONG THE ENTIRE ROUTE. SPREAD THEM OUT.
    4. MINIMUM LINEAR DISTANCE of ~100km between any two points. AVOID CLUSTERING.
    5. MANDATORY VARIETY: Each generated point MUST have a different type. Never repeat.
    6. Types allowed: ${CRISIS_TYPES.join(', ')}.
    7. Output MUST be valid JSON: [{"lat": number, "lng": number, "type": "string"}]`

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-002:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { responseMimeType: "application/json", temperature: 0.9 }
            })
        })

        if (!response.ok) return fallbackGeneration(city, base, count, includeCross, waypoints, region)

        const data = await response.json()
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
        let llmPoints = JSON.parse(content)

        const usedTypes = new Set<string>()
        const nodes = llmPoints.map((point: any, i: number) => {
            let nodeType = point.type
            if (includeCross && i === 0) {
                nodeType = 'cross'
            } else {
                if (!CRISIS_TYPES.includes(nodeType) || usedTypes.has(nodeType)) {
                    nodeType = getRandomCrisisType(region, usedTypes)
                }
                usedTypes.add(nodeType)
            }

            // Proximity Correction
            let lat = point.lat
            let lng = point.lng
            let attempts = 0

            // Try to find a valid spot if too close
            while (isTooClose(lat, lng, existingNodes) && attempts < 10) {
                lat += (Math.random() - 0.5) * 1.0 // Increased jitter range ~100km
                lng += (Math.random() - 0.5) * 1.0
                attempts++
            }

            return {
                id: `crisis-${Date.now()}-${i}`,
                category: nodeType === 'cross' ? 'processing' : 'controllable',
                type: nodeType,
                coordinates: { lat, lng },
                description: `${nodeType.replace('_', ' ')} emergency`,
                status: 'active',
                dangerLevel: 0,
                maxDanger: 100,
                connectedTo: null
            }
        })
        return { success: true, nodes }
    } catch (e) {
        return fallbackGeneration(city, base, count, includeCross, waypoints, region, existingNodes)
    }
})

function fallbackGeneration(city: any, base: any, count: number, includeCross: boolean, waypoints: any[], region: string, existingNodes: any[] = []) {
    const nodes = []
    const fullPath = [base, ...waypoints, city.coordinates]
    const usedTypes = new Set<string>()

    // Helper to check distance
    const MIN_DISTANCE_KM = 50
    function isTooClose(lat: number, lng: number, nodes: any[]) {
        return nodes.some(node => {
            const dist = Math.sqrt(Math.pow(lat - node.coordinates.lat, 2) + Math.pow(lng - node.coordinates.lng, 2)) * 111
            return dist < MIN_DISTANCE_KM
        })
    }

    for (let i = 0; i < count; i++) {
        const isCross = includeCross && i === 0

        // Distribute evenly along the path
        let progress
        if (count <= 1) {
            progress = 0.3 + Math.random() * 0.4 // Random between 30% and 70%
        } else {
            // Even distribution with padding at ends (10% to 90%)
            progress = 0.1 + (i / (count - 1)) * 0.8
        }

        // Add randomness
        progress += (Math.random() - 0.5) * 0.05
        progress = Math.max(0.1, Math.min(0.9, progress))

        // Interpolation following fullPath
        const targetPoint = { lat: base.lat, lng: base.lng }
        const segmentCount = fullPath.length - 1

        // Ensure valid segment index
        const totalSegments = segmentCount
        const scaledProgress = progress * totalSegments
        const segmentIndex = Math.min(Math.floor(scaledProgress), totalSegments - 1)
        const segmentProgress = scaledProgress - segmentIndex

        const p1 = fullPath[segmentIndex]
        const p2 = fullPath[segmentIndex + 1]

        if (p1 && p2) {
            targetPoint.lat = p1.lat + (p2.lat - p1.lat) * segmentProgress
            targetPoint.lng = p1.lng + (p2.lng - p1.lng) * segmentProgress
        }

        // Apply jitter and check proximity
        let lat = targetPoint.lat + (Math.random() - 0.5) * 0.3
        let lng = targetPoint.lng + (Math.random() - 0.5) * 0.3

        let attempts = 0
        while (isTooClose(lat, lng, [...existingNodes, ...nodes]) && attempts < 10) {
            lat += (Math.random() - 0.5) * 0.8
            lng += (Math.random() - 0.5) * 0.8
            attempts++
        }

        const nodeType = isCross ? 'cross' : getRandomCrisisType(region, usedTypes)
        usedTypes.add(nodeType)

        nodes.push({
            id: `fallback-${Date.now()}-${i}`,
            category: nodeType === 'cross' ? 'processing' : 'controllable',
            type: nodeType,
            coordinates: { lat, lng },
            description: `${nodeType.replace('_', ' ')} emergency`,
            status: 'active',
            dangerLevel: 0,
            maxDanger: 100,
            connectedTo: null
        })
    }
    return { success: true, nodes }
}
