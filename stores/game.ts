import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Territory, Route, Ship, CrisisNode, Coordinates, Line } from '~/types'

// 노선 색상 팔레트 (Mini Metro 스타일)
export const LINE_COLORS = [
    { id: 'line-pink', color: '#FFC0CB', name: 'Pink' },
    { id: 'line-blue', color: '#4169E1', name: 'Blue' },
    { id: 'line-yellow', color: '#FFD700', name: 'Yellow' },
]

export const useGameStore = defineStore('game', () => {
    // --- State ---
    const territories = ref<Territory[]>([
        // Korea
        { id: 'busan', name: 'Busan', coordinates: { lat: 35.1796, lng: 129.0756 }, isOwned: false, connectedRoutes: [], description: '대한민국 최대의 항구 도시, 부산. 해양수산부와 항만 인프라를 지니고 있습니다.', bestScore: 0 },
        { id: 'incheon', name: 'Incheon', coordinates: { lat: 37.4563, lng: 126.6178 }, isOwned: false, connectedRoutes: [], description: '대한민국의 관문이자 수도권의 주요 항구 도시입니다.', bestScore: 0 },
        { id: 'wonsan', name: 'Wonsan', coordinates: { lat: 39.1528, lng: 127.4436 }, isOwned: false, connectedRoutes: [], description: '동해안의 주요 항구이자 관광 도시입니다.', bestScore: 0 },
        { id: 'ulsan', name: 'Ulsan', coordinates: { lat: 35.5384, lng: 129.3114 }, isOwned: false, connectedRoutes: [], description: '대한민국의 최대 공업 도시이자 주요 항구입니다.', bestScore: 0 },
        { id: 'pohang', name: 'Pohang', coordinates: { lat: 36.019, lng: 129.3435 }, isOwned: false, connectedRoutes: [], description: '철강 산업의 중심지이자 영일만을 끼고 있는 주요 항구입니다.', bestScore: 0 },
        { id: 'changwon', name: 'Changwon', coordinates: { lat: 35.2279, lng: 128.6811 }, isOwned: false, connectedRoutes: [], description: '마산항을 포함한 국가 기반 산업의 거점 도시입니다.', bestScore: 0 },
        { id: 'jeju', name: 'Jeju', coordinates: { lat: 33.4996, lng: 126.5312 }, isOwned: false, connectedRoutes: [], description: '대한민국의 가장 큰 섬이자 국제적인 관광지입니다.', bestScore: 0 },
        { id: 'mokpo', name: 'Mokpo', coordinates: { lat: 34.8118, lng: 126.3922 }, isOwned: false, connectedRoutes: [], description: '서남권의 주요 항구로 다도해로 향하는 관문입니다.', bestScore: 0 },

        // Japan
        { id: 'fukuoka', name: 'Fukuoka', coordinates: { lat: 33.5902, lng: 130.4017 }, isOwned: false, connectedRoutes: [] },
        { id: 'kitakyushu', name: 'Kitakyushu', coordinates: { lat: 33.8835, lng: 130.8752 }, isOwned: false, connectedRoutes: [] },
        { id: 'shimonoseki', name: 'Shimonoseki', coordinates: { lat: 33.9504, lng: 130.9379 }, isOwned: false, connectedRoutes: [] },
        { id: 'hakodate', name: 'Hakodate', coordinates: { lat: 41.7687, lng: 140.729 }, isOwned: false, connectedRoutes: [] },
        { id: 'osaka', name: 'Osaka', coordinates: { lat: 34.6937, lng: 135.5023 }, isOwned: false, connectedRoutes: [] },
        { id: 'nagoya', name: 'Nagoya', coordinates: { lat: 35.1815, lng: 136.9066 }, isOwned: false, connectedRoutes: [] },
        { id: 'tokyo', name: 'Tokyo', coordinates: { lat: 35.6762, lng: 139.6503 }, isOwned: false, connectedRoutes: [] },

        // China & Others
        { id: 'shanghai', name: 'Shanghai', coordinates: { lat: 31.2304, lng: 121.4737 }, isOwned: false, connectedRoutes: [] },
        { id: 'tianjin', name: 'Tianjin', coordinates: { lat: 39.0842, lng: 117.2009 }, isOwned: false, connectedRoutes: [] },
        { id: 'qingdao', name: 'Qingdao', coordinates: { lat: 36.0671, lng: 120.3826 }, isOwned: false, connectedRoutes: [] },
        { id: 'yantai', name: 'Yantai', coordinates: { lat: 37.4635, lng: 121.4479 }, isOwned: false, connectedRoutes: [] },
        { id: 'hangzhou', name: 'Hangzhou', coordinates: { lat: 30.2741, lng: 120.1551 }, isOwned: false, connectedRoutes: [] },
        { id: 'xiamen', name: 'Xiamen', coordinates: { lat: 24.4798, lng: 118.0894 }, isOwned: false, connectedRoutes: [] },
        { id: 'taipei', name: 'Taipei', coordinates: { lat: 25.033, lng: 121.5654 }, isOwned: false, connectedRoutes: [] },
        { id: 'hongkong', name: 'Hong Kong', coordinates: { lat: 22.3193, lng: 114.1694 }, isOwned: false, connectedRoutes: [] },
        { id: 'kaohsiung', name: 'Kaohsiung', coordinates: { lat: 22.6273, lng: 120.3014 }, isOwned: false, connectedRoutes: [] },
        { id: 'wenzhou', name: 'Wenzhou', coordinates: { lat: 27.9943, lng: 120.6994 }, isOwned: false, connectedRoutes: [] },
        { id: 'guangzhou', name: 'Guangzhou', coordinates: { lat: 23.1291, lng: 113.2644 }, isOwned: false, connectedRoutes: [] },
        { id: 'shenzhen', name: 'Shenzhen', coordinates: { lat: 22.5431, lng: 114.0579 }, isOwned: false, connectedRoutes: [] },
        { id: 'macao', name: 'Macao', coordinates: { lat: 22.1987, lng: 113.5439 }, isOwned: false, connectedRoutes: [] },
    ])

    const routes = ref<Route[]>([])
    const fleet = ref<Ship[]>([])
    const crisisNodes = ref<CrisisNode[]>([])

    // --- Line System State (Mini Metro Style) ---
    const lines = ref<Line[]>(
        LINE_COLORS.map(lc => ({
            id: lc.id,
            color: lc.color,
            nodeIds: [],
            isActive: true
        }))
    )
    const currentLineId = ref<string>(LINE_COLORS[0].id) // Default to first line

    const selectedTerritoryId = ref<string | null>(null)
    const selectedRouteId = ref<string | null>(null)
    const gameStarted = ref(false)
    const currentCity = ref<Territory | null>(null)  // Keep for backward compat
    const homeBase = ref<Territory | null>(null)  // Always Busan
    const destinationCity = ref<Territory | null>(null)  // Selected destination
    const difficultyLevel = ref(1)
    const timeElapsed = ref(0) // Seconds since start

    // --- Drag & Drop State ---
    const isDragging = ref(false)
    const dragStartId = ref<string | null>(null)
    const draggingRouteId = ref<string | null>(null)
    const dragCurrentPosition = ref<Coordinates | null>(null)
    const hoverTargetId = ref<string | null>(null)
    const isHoveringNode = ref(false)  // Track if hovering over ANY node (for map drag control)
    const isGameOver = ref(false)
    const connectionError = ref<string | null>(null)
    const clearedCrisisCount = ref(0)

    const isStageClear = ref(false)
    const shipDeployMode = ref(false) // When true, clicking a route deploys a ship

    // --- Time & Rewards ---
    const gameTime = ref(0) // Total days elapsed
    const score = ref(0) // This will now represent "Resolved Crisis Count"
    const funds = ref(1000)
    const maxShips = ref(3)
    const availableShips = ref(3)
    const notification = ref<{ message: string, type: 'reward' | 'info' | 'alert' } | null>(null)
    const gameSpeed = ref(1)
    let gameLoopTimeout: any = null
    const gameLoopInterval = ref<any>(null)
    const gameOverNodeId = ref<string | null>(null)

    const currentWeek = computed(() => Math.floor(timeElapsed.value / 60) + 1)
    const currentWaitDay = computed(() => Math.floor((timeElapsed.value % 60) / (60 / 7))) // Approx days

    const selectedTerritory = computed(() => {
        return territories.value.find(t => t.id === selectedTerritoryId.value)
    })


    // --- Actions ---

    function selectTerritory(id: string | null) {
        selectedTerritoryId.value = id
        if (id) {
            const t = territories.value.find((ter: Territory) => ter.id === id)
            if (t) currentCity.value = t
        }
    }

    async function startGame() {
        if (!selectedTerritoryId.value) return

        // Set Busan as home base (always)
        const busan = territories.value.find((t: Territory) => t.id === 'busan')
        if (!busan) return

        // ===== RESET PREVIOUS GAME STATE =====
        routes.value = []
        crisisNodes.value = []
        fleet.value = []
        score.value = 0
        timeElapsed.value = 0
        gameTime.value = 0
        selectedRouteId.value = null
        gameOverNodeId.value = null

        // Reset lines to empty nodeIds
        lines.value.forEach(line => {
            line.nodeIds = []
        })
        currentLineId.value = LINE_COLORS[0].id

        // Reset ship availability
        availableShips.value = maxShips.value

        homeBase.value = busan
        homeBase.value.isOwned = true

        // Set selected city as destination
        const selected = territories.value.find((t: Territory) => t.id === selectedTerritoryId.value)
        if (selected) {
            destinationCity.value = selected
            currentCity.value = selected  // Keep for backward compat
            gameStarted.value = true
            isGameOver.value = false
            isStageClear.value = false
            clearedCrisisCount.value = 0

            // Initial Crisis Generation
            await generateCrisis(3, true)

            // Start Game Loop
            startGameLoop()
        }
    }

    function startGameLoop() {
        if (gameLoopInterval.value) clearInterval(gameLoopInterval.value)
        gameLoopInterval.value = setInterval(updateGame, 1000)
    }

    function stopGameLoop() {
        if (gameLoopInterval.value) {
            clearInterval(gameLoopInterval.value)
            gameLoopInterval.value = null
        }
    }

    async function saveGameRecord() {
        try {
            let locationName = 'Unknown'
            if (gameOverNodeId.value) {
                const node = crisisNodes.value.find(n => n.id === gameOverNodeId.value)
                const territory = territories.value.find(t => t.id === gameOverNodeId.value)
                locationName = node?.description || territory?.name || gameOverNodeId.value
            }

            await $fetch('/api/save-record', {
                method: 'POST',
                body: {
                    score: score.value,
                    timeElapsed: timeElapsed.value,
                    difficultyLevel: difficultyLevel.value,
                    location: locationName,
                    date: new Date().toISOString()
                }
            })
            console.log('Game record saved successfully')
            // Refresh scores after saving
            await fetchBestScores()
        } catch (e) {
            console.error('Failed to save game record', e)
        }
    }

    async function fetchBestScores() {
        try {
            const { records } = await $fetch('/api/get-records')
            if (records && Array.isArray(records)) {
                territories.value.forEach(city => {
                    // Filter records for this city
                    const cityRecords = records.filter((r: any) => r.destinationId === city.id)
                    if (cityRecords.length > 0) {
                        // Find max score
                        const maxScore = Math.max(...cityRecords.map((r: any) => r.score || 0))
                        city.bestScore = maxScore
                    } else {
                        city.bestScore = 0
                    }
                })
            }
        } catch (e) {
            console.error('Failed to fetch records', e)
        }
    }

    function updateGame() {
        if (isGameOver.value || gameSpeed.value === 0) return

        timeElapsed.value += 1 * (gameSpeed.value || 1)

        // Increase Danger Level
        crisisNodes.value.forEach(node => {
            // Skip processing nodes (cross)
            if (node.type === 'cross' || node.category === 'processing') return

            if (node.status === 'active' || node.status === 'resolving') {
                // Increase danger based on difficulty and time
                const increase = 0.5 * (difficultyLevel.value || 1) * (gameSpeed.value || 1)
                node.dangerLevel = Math.min(node.dangerLevel + increase, 100)

                if (node.dangerLevel >= 100) {
                    isGameOver.value = true
                    gameOverNodeId.value = node.id
                    stopGameLoop()
                    saveGameRecord()
                }
            }
        })

        // Spawn new crisis periodically (e.g., every 30 seconds)
        if (timeElapsed.value % 30 === 0 && !isGameOver.value) {
            generateCrisis(1, false)
        }

        // Check Stage Clear Condition
        if (score.value >= 500 && !isStageClear.value) {
            isStageClear.value = true
            isGameOver.value = true // Stop the game loop effectively
            stopGameLoop()

            // Mark destination territory as owned/cleared
            if (destinationCity.value) {
                destinationCity.value.isOwned = true
                // Also update in territories array for persistence
                const territory = territories.value.find(t => t.id === destinationCity.value?.id)
                if (territory) {
                    territory.isOwned = true
                }
            }

            // Save Record & Persistence
            saveGameRecord(true) // Pass success flag
        }

        // Reactivate Stabilized Nodes (Recurring Crisis)
        // Only reactivate if they are NOT currently stabilized (waiting for transport)
        // Actually, 'stabilized' means "safe for now, waiting to be delivered".
        // Once delivered, they become 'secured' (or 'idle').
        // Then 'idle' nodes can become 'active' again.

        crisisNodes.value.forEach(node => {
            // If it's 'idle' (fully resolved), it can recur
            if (node.status === 'idle' && node.category === 'controllable') {
                // 1% chance per tick (approx every 100s)
                if (Math.random() < 0.01) {
                    node.status = 'active'
                    node.dangerLevel = 10
                    node.description = 'Recurring crisis!'
                }
            }
            // 'stabilized' nodes do NOT recur, they are waiting for delivery.
        })

        // Update Route Blocking Status (Typhoons/Tsunamis)
        const activeDisasters = crisisNodes.value.filter(n => (n.type === 'typhoon' || n.type === 'tsunami') && n.status === 'active')

        routes.value.forEach(route => {
            const p1 = getCoordinates(route.from)
            const p2 = getCoordinates(route.to)
            let isBlocked = false

            for (const disaster of activeDisasters) {
                if (disaster.path) {
                    const path = [disaster.coordinates, ...disaster.path]
                    for (let i = 0; i < path.length - 1; i++) {
                        if (doSegmentsIntersect(p1, p2, path[i], path[i + 1])) {
                            isBlocked = true
                            break
                        }
                    }
                }
                if (isBlocked) break
            }
            (route as any).isBlocked = isBlocked
        })
    }

    // Legacy function kept to avoid breaking if called elsewhere, but effectively replaced
    function runGameTick() { }

    function setGameSpeed(speed: number) {
        const wasPaused = gameSpeed.value === 0
        gameSpeed.value = speed

        if (wasPaused && speed > 0) {
            runGameTick()
        }
    }

    // --- Math Helpers for Intersection ---
    function doSegmentsIntersect(p1: Coordinates, p2: Coordinates, p3: Coordinates, p4: Coordinates): boolean {
        const ccw = (a: Coordinates, b: Coordinates, c: Coordinates) => {
            return (c.lat - a.lat) * (b.lng - a.lng) > (b.lat - a.lat) * (c.lng - a.lng)
        }
        return ccw(p1, p3, p4) !== ccw(p2, p3, p4) && ccw(p1, p2, p3) !== ccw(p1, p2, p4)
    }

    async function generateCrisis(count: number = 1, includeCross: boolean = true) {
        if (!currentCity.value) return

        // Get Busan as the base city
        const busan = territories.value.find(t => t.id === 'busan')
        if (!busan) return

        try {
            // Pass existing node positions for minimum spacing check
            const existingPositions = crisisNodes.value.map(n => ({
                lat: n.coordinates.lat,
                lng: n.coordinates.lng
            }))

            const response: any = await $fetch('/api/generate-crisis', {
                method: 'POST',
                body: {
                    city: currentCity.value,
                    baseCity: busan, // Pass Busan as the base city
                    count: count, // Use parameter count
                    includeCross: includeCross, // Control cross generation
                    existingNodes: existingPositions
                }
            })

            if (response && response.success && response.nodes) {
                // Add new nodes to state
                response.nodes.forEach((node: any) => {
                    // Check duplicates (unlikely with timestamp id)
                    crisisNodes.value.push(node)
                })
            }
        } catch (e) {
            console.error('Failed to generate crisis:', e)
        }
    }

    // --- Drag Actions ---

    function insertNodeIntoRoute(routeId: string, nodeId: string) {
        console.log('insertNodeIntoRoute action called:', routeId, nodeId)
        const route = routes.value.find(r => r.id === routeId)
        if (!route) {
            console.warn('Route not found:', routeId)
            return
        }

        // Allow inserting nodes even if they are on the line (loop closure support)

        const node = crisisNodes.value.find(n => n.id === nodeId) || territories.value.find(t => t.id === nodeId)
        if (!node) {
            console.warn('Node not found:', nodeId)
            return
        }

        // Split the route at the node's position
        // IMPORTANT: Pass the nodeId as the existingNodeId to link it properly
        splitRoute(routeId, node.coordinates, nodeId)

        selectedRouteId.value = null // Deselect after split
        console.log('Inserted node into route:', nodeId)
    }

    function startDrag(id: string) {
        // Guard: If a route is selected, we are in insertion mode, do not start drag
        if (selectedRouteId.value) return

        // Mini Metro Restriction: Can only extend from ENDPOINTS
        const currentLine = lines.value.find(l => l.id === currentLineId.value)
        if (!currentLine) return

        // Busan is always a valid start
        const isHomeBase = homeBase.value?.id === id

        // Check if id is an endpoint of the current line
        const lineRoutes = routes.value.filter(r => r.lineId === currentLineId.value)
        const nodeOccurrences = lineRoutes.reduce((acc, r) => {
            acc[r.from] = (acc[r.from] || 0) + 1
            acc[r.to] = (acc[r.to] || 0) + 1
            return acc
        }, {} as Record<string, number>)

        const isEndpoint = currentLine.nodeIds.length === 0 ?
            territories.value.some(t => t.id === id && t.isOwned) :
            (nodeOccurrences[id] === 1 || (currentLine.nodeIds.length === 1 && currentLine.nodeIds[0] === id))

        if (isEndpoint || isHomeBase) {
            isDragging.value = true
            dragStartId.value = id
            dragCurrentPosition.value = getCoordinates(id)
            console.log('Drag started from endpoint:', id)
        } else {
            console.warn('Mini Metro Restriction: Can only extend from line endpoints.')
            connectionError.value = 'Can only extend from line ends'
            setTimeout(() => connectionError.value = null, 2000)
        }
    }

    function updateDrag(position: Coordinates) {
        if (!isDragging.value) return
        dragCurrentPosition.value = position

        // Threshold for "touching" a node (approx 11km)
        const TOUCH_THRESHOLD = 0.1

        // Check for collisions with other nodes
        let foundHover = null

        // Check base city
        if (homeBase.value) {
            const d = getDist(position, homeBase.value.coordinates)
            if (d < TOUCH_THRESHOLD) foundHover = homeBase.value.id
        }

        // Check destination city
        if (!foundHover && destinationCity.value) {
            const d = getDist(position, destinationCity.value.coordinates)
            if (d < TOUCH_THRESHOLD) foundHover = destinationCity.value.id
        }

        // Check crisis nodes
        if (!foundHover) {
            for (const node of crisisNodes.value) {
                const d = getDist(position, node.coordinates)
                if (d < TOUCH_THRESHOLD) {
                    foundHover = node.id
                    break
                }
            }
        }

        // Check territories (if any others are visible/relevant)
        if (!foundHover) {
            for (const t of territories.value) {
                if (t.isOwned) { // Only owned territories? Or all?
                    const d = getDist(position, t.coordinates)
                    if (d < TOUCH_THRESHOLD) {
                        foundHover = t.id
                        break
                    }
                }
            }
        }

        // Use setHoverTarget to trigger connection logic
        setHoverTarget(foundHover)
    }

    function setHoverTarget(id: string | null) {
        if (hoverTargetId.value === id) return
        hoverTargetId.value = id

        // If dragging and entering a new node, instantly connect/toggle
        if (isDragging.value && dragStartId.value && id && id !== dragStartId.value) {
            // Check if already connected on current line
            const existingRoute = routes.value.find(r =>
                r.lineId === currentLineId.value &&
                ((r.from === dragStartId.value && r.to === id) || (r.from === id && r.to === dragStartId.value))
            )

            if (existingRoute) {
                // Remove connection (toggle off)
                // Only allow toggle off if we are backtracking to the IMMEDIATE previous node?
                // Or just allow it.
                // But if we are dragging A->B and B is already connected to A, we might just want to "snap" to B without toggling?
                // Mini Metro: If you drag to an existing connection, it doesn't delete it unless you drag *back* along the line.
                // Here, dragging A->B when A-B exists deletes it.
                // This is annoying if you just want to branch from B but started at A?
                // No, if you start at A, you are dragging *from* A.
                // If you drag to B, and A-B exists, you are effectively saying "I want to modify A-B".
                // But usually you start drag at B if you want to branch from B.

                // If I drag A->B and A-B exists, maybe I just want to move to B to continue dragging B->C?
                // In that case, I shouldn't delete A-B.
                // I should just update dragStartId to B.

                // Let's change behavior: Don't delete existing route on simple overlap.
                // Only delete if we explicitly want to? How?
                // Maybe we don't support deletion via drag for now, only extension.
                // Deletion is usually done by dragging the node *off* or right-clicking (not implemented).
                // Or dragging "backwards" which is hard to detect without history.

                // For now, let's PREVENT deletion on overlap, and just "move" the drag head.
                console.log('Existing route found, moving drag head to:', id)
                dragStartId.value = id
            } else {
                // Create new connection
                connectNode(dragStartId.value, id)

                // Update dragStartId to the new node for chain connections!
                dragStartId.value = id
                console.log('Chained connection. New start:', id)
            }
        }
    }

    function endDrag() {
        // Handle Route Drag Drop
        if (draggingRouteId.value) {
            // Prioritize hoverTargetId (snapping to existing node)
            if (hoverTargetId.value) {
                // Determine coordinates of the target node for the split (though ID is main thing)
                const targetNode = crisisNodes.value.find(n => n.id === hoverTargetId.value) ||
                    territories.value.find(t => t.id === hoverTargetId.value)

                if (targetNode) {
                    splitRoute(draggingRouteId.value, targetNode.coordinates, hoverTargetId.value)
                }
            }
            // Explicitly do nothing if no hoverTargetId
        }

        console.log('endDrag called')

        // Reset drag state
        isDragging.value = false
        dragStartId.value = null
        draggingRouteId.value = null
        dragCurrentPosition.value = null
        hoverTargetId.value = null
    }

    function startRouteDrag(routeId: string, position: Coordinates) {
        if (isDragging.value) return
        isDragging.value = true
        draggingRouteId.value = routeId
        dragCurrentPosition.value = position
        console.log('Route drag started:', routeId)
    }

    function splitRoute(routeId: string, position: Coordinates, existingNodeId: string | null = null) {
        const routeIndex = routes.value.findIndex(r => r.id === routeId)
        if (routeIndex === -1) return

        const originalRoute = routes.value[routeIndex]

        let targetId = existingNodeId
        let targetCoordinates = position

        // Validation: Don't link to self (from/to)
        if (targetId && (originalRoute.from === targetId || originalRoute.to === targetId)) {
            console.warn('Cannot split route using its own endpoints')
            return
        }

        // 1. Create Waypoint if no existing node provided
        if (!targetId) {
            targetId = `waypoint-${Date.now()}`
            const waypointNode: CrisisNode = {
                id: targetId,
                category: 'controllable',
                type: 'waypoint',
                coordinates: { ...position },
                status: 'secured',
                description: 'Waypoint',
                dangerLevel: 0,
                maxDanger: 100,
                connectedTo: originalRoute.from
            }
            crisisNodes.value.push(waypointNode)
        }

        // 2. Create Two New Routes
        // Route A: From -> Target
        const routeA: Route = {
            id: `route-${originalRoute.lineId}-${originalRoute.from}-${targetId}`,
            from: originalRoute.from,
            to: targetId,
            lineId: originalRoute.lineId,
            distance: calculateDistance(originalRoute.from, targetId),
            isActive: true,
            assignedShip: null
        }

        // Route B: Target -> To
        const routeB: Route = {
            id: `route-${originalRoute.lineId}-${targetId}-${originalRoute.to}`,
            from: targetId,
            to: originalRoute.to,
            lineId: originalRoute.lineId,
            distance: calculateDistance(targetId, originalRoute.to),
            isActive: true,
            assignedShip: null
        }

        // 2.5. Preserve route for ships that are currently moving on it
        const shipsOnRoute = fleet.value.filter(s => s.assignedRoute === routeId && s.status === 'moving')
        if (shipsOnRoute.length > 0) {
            // Get coordinates for rendering the legacy path
            const fromCoords = getCoordinates(originalRoute.from)
            const toCoords = getCoordinates(originalRoute.to)

            shipsOnRoute.forEach(ship => {
                ship.legacyRoute = {
                    id: originalRoute.id,
                    from: originalRoute.from,
                    to: originalRoute.to,
                    lineId: originalRoute.lineId,
                    path: fromCoords && toCoords ? [fromCoords, toCoords] : []
                }
                console.log('Ship', ship.id, 'preserved legacy route:', originalRoute.id)
            })
        }

        // 3. Replace Original Route
        // Remove original robustly
        routes.value = routes.value.filter(r => r.id !== routeId)

        // Add new ones
        routes.value.push(routeA)
        routes.value.push(routeB)

        // 4. Update Line's Node Sequence (Insert Target)
        const line = lines.value.find(l => l.id === originalRoute.lineId)
        if (line) {
            const fromIndex = line.nodeIds.indexOf(originalRoute.from)
            const toIndex = line.nodeIds.indexOf(originalRoute.to)

            if (fromIndex !== -1 && toIndex !== -1) {
                // Insert between from and to
                // If adjacent, insert between
                if (Math.abs(fromIndex - toIndex) === 1) {
                    const insertIndex = Math.max(fromIndex, toIndex)
                    line.nodeIds.splice(insertIndex, 0, targetId)
                } else {
                    // If not adjacent (e.g. loop closure), just push? Or try to find where it fits.
                    // For now, push is safer than breaking the array if logic is complex.
                    // But let's try to be smart.
                    // If it's a loop end A->B where A is last and B is first.
                    // fromIndex = len-1, toIndex = 0.
                    // We want A -> New -> B.
                    // So append New to end? No, insert at end.
                    if ((fromIndex === line.nodeIds.length - 1 && toIndex === 0) ||
                        (toIndex === line.nodeIds.length - 1 && fromIndex === 0)) {
                        line.nodeIds.push(targetId)
                    } else {
                        // Fallback
                        line.nodeIds.push(targetId)
                    }
                }
            } else {
                line.nodeIds.push(targetId)
            }
        }

        // If connecting to an existing crisis node, just mark connection
        // Do NOT change status - let ship movement handle status changes
        if (existingNodeId) {
            const existingNode = crisisNodes.value.find(n => n.id === existingNodeId)
            if (existingNode) {
                existingNode.connectedTo = originalRoute.from
                // Status remains unchanged - will be updated by ship when it arrives
            }
        }

        console.log('Route split via:', targetId, 'Orig Removed:', originalRoute.id)
    }




    // Connect Source (Base or Secured Node) -> Target (Crisis Node)
    function connectNode(fromId: string, toId: string) {
        console.log('Connecting:', fromId, '->', toId)

        // Validation - Source can be CurrentCity, Base, Connected Node, or Node on current line
        const isFromCurrentCity = currentCity.value?.id === fromId
        const isFromBase = territories.value.some(t => t.id === fromId && t.isOwned)
        const fromNode = crisisNodes.value.find(n => n.id === fromId)
        // Allow both 'secured' and 'resolving' nodes
        const isFromConnected = fromNode?.status === 'secured' || fromNode?.status === 'resolving'
        // Also allow if the node is already part of the current line
        const activeLine = lines.value.find(l => l.id === currentLineId.value)
        const isFromOnLine = activeLine?.nodeIds.includes(fromId)

        if (!isFromCurrentCity && !isFromBase && !isFromConnected && !isFromOnLine) {
            console.warn('Source must be CurrentCity, Base, or a connected Node')
            connectionError.value = 'Source is not connected to your network'
            setTimeout(() => connectionError.value = null, 3000)
            return
        }

        // Target can be any crisis node (active or secured for extending lines) OR Destination City
        const toNode = crisisNodes.value.find(n => n.id === toId)
        const isDestination = destinationCity.value?.id === toId

        if (!toNode && !isDestination) {
            console.warn('Target must be a Crisis Node or Destination')
            return
        }

        // Prevent connection to cross node if it's the only one? No, valid target.

        // 1. Prevent connecting if route is blocked by uncontrollable crisis
        const p1 = getCoordinates(fromId)
        const p2 = getCoordinates(toId)
        const activeDisasters = crisisNodes.value.filter(n => (n.type === 'typhoon' || n.type === 'tsunami') && n.path)

        let wouldBeBlocked = false
        for (const disaster of activeDisasters) {
            if (disaster.path) {
                const path = [disaster.coordinates, ...disaster.path]
                for (let i = 0; i < path.length - 1; i++) {
                    if (doSegmentsIntersect(p1, p2, path[i], path[i + 1])) {
                        wouldBeBlocked = true
                        break
                    }
                }
            }
            if (wouldBeBlocked) break
        }

        if (wouldBeBlocked) {
            console.warn('Cannot connect: Route is blocked by a natural disaster!')
            connectionError.value = 'Route blocked by storm!'
            setTimeout(() => connectionError.value = null, 3000)
            return
        }

        // 2. Check Distance Limit
        const dist = calculateDistance(fromId, toId)
        if (dist > 500) { // Max 500km
            console.warn('Cannot connect: Too far!', dist)
            connectionError.value = `Too far! (${Math.round(dist)}km / Max 500km)`
            setTimeout(() => connectionError.value = null, 3000)
            return
        }

        // Prevent Duplicate Connection on same line
        if (routes.value.some(r =>
            r.lineId === currentLineId.value &&
            ((r.from === fromId && r.to === toId) || (r.from === toId && r.to === fromId))
        )) {
            return
        }

        // Create Route with current line
        const newRouteId = `route-${currentLineId.value}-${fromId}-${toId}`
        const newRoute: Route = {
            id: newRouteId,
            from: fromId,
            to: toId,
            lineId: currentLineId.value, // 현재 선택된 노선
            distance: calculateDistance(fromId, toId),
            isActive: true,
            assignedShip: null
        }
        routes.value.push(newRoute)

        // Update line's nodeIds
        const currentLine = lines.value.find(l => l.id === currentLineId.value)
        if (currentLine) {
            // If fromId is already in the line, we are branching or extending.
            // If toId is new, we append it?
            // Mini Metro logic: You can drag from any point on the line to a new point.
            // This creates a new segment.
            // If A-B-C exists, and we drag B -> D.
            // It becomes A-B-D-C? Or A-B-C and B-D (branch)?
            // Our ship logic handles branches (random choice at intersection).
            // So we just need to ensure both nodes are in the set.
            // The order in nodeIds matters for drawing the line?
            // No, GameRoutes draws based on `routes` array.
            // `nodeIds` in Line is mainly for checking "is this node on this line".
            // So just pushing is fine for set membership.

            if (!currentLine.nodeIds.includes(fromId)) {
                currentLine.nodeIds.push(fromId)
            }
            if (!currentLine.nodeIds.includes(toId)) {
                currentLine.nodeIds.push(toId)
            }
        }

        // Update Target Node Status (Only if CrisisNode)
        if (toNode) {
            // toNode.status = 'resolving' // Don't set resolving immediately, wait for ship
            toNode.connectedTo = fromId
        }

        // Trigger Ship Dispatch from pool
        checkAndDispatchShips(currentLineId.value)
    }

    function checkAndDispatchShips(lineId: string) {
        if (availableShips.value <= 0) return

        const line = lines.value.find(l => l.id === lineId)
        if (!line || line.nodeIds.length < 2) return

        // Check if line already has a ship
        const hasShip = fleet.value.some((s: any) => s.assignedLineId === lineId)
        if (hasShip) return

        // Dispatch a ship if this line has unhandled crises and we have ships
        dispatchShipToLine(line)
    }

    function dispatchShipToLine(line: Line) {
        if (availableShips.value <= 0) return

        availableShips.value -= 1
        const shipId = `ship-${Date.now()}`
        const firstNodeId = line.nodeIds[0]

        const newShip: Ship = {
            id: shipId,
            name: `Patrol-${shipId.slice(-4)}`,
            tier: 1,
            size: 20,
            speed: 10,
            durability: 100,
            currentDurability: 100,
            position: { ...getCoordinates(firstNodeId) },
            assignedRoute: null, // assigned to line instead
            status: 'idle_base'
        }

            ; (newShip as any).assignedLineId = line.id
        fleet.value.push(newShip)

        // Start the infinite loop
        startLineCycle(newShip, line)
    }

    function startLineCycle(ship: Ship, line: Line) {
        let currentId = line.nodeIds[0]
        let previousId: string | null = null

        const moveNext = () => {
            if (isGameOver.value || gameSpeed.value === 0) {
                if (!isGameOver.value) setTimeout(moveNext, 1000)
                return
            }

            // Find connected routes on this line
            const connectedRoutes = routes.value.filter(r =>
                r.lineId === line.id && (r.from === currentId || r.to === currentId)
            )

            // Filter out the one we just came from (unless it's the only one)
            let candidates = connectedRoutes.filter(r => {
                const otherNode = r.from === currentId ? r.to : r.from
                return otherNode !== previousId
            })

            if (candidates.length === 0 && connectedRoutes.length > 0) {
                // Dead end, turn back
                candidates = connectedRoutes
            }

            if (candidates.length === 0) {
                // No routes? Stuck.
                setTimeout(moveNext, 2000)
                return
            }

            // Pick one (random if multiple to cover branches)
            const route = candidates[Math.floor(Math.random() * candidates.length)]
            const nextId = route.from === currentId ? route.to : route.from

            // Determine heading
            const isForward = route.from === currentId
            ship.heading = isForward ? 'forward' : 'backward'

            const fromCoords = getCoordinates(currentId)
            const toCoords = getCoordinates(nextId)
            const dist = getDist(fromCoords, toCoords) * 111
            const travelTime = (dist / (ship.speed * (gameSpeed.value || 1))) * 1000

            ship.status = 'moving'
            ship.assignedRoute = route.id

            setTimeout(() => {
                ship.status = 'idle'
                ship.position = { ...toCoords }

                // Clear legacy route if ship finished its old path
                if (ship.legacyRoute) {
                    // Check if ship has reached the end of legacy route
                    if (ship.legacyRoute.to === nextId || ship.legacyRoute.from === currentId) {
                        console.log('Ship', ship.id, 'completed legacy route, clearing')
                        ship.legacyRoute = null
                    }
                }

                // Update state
                previousId = currentId
                currentId = nextId

                // Pickup/Deliver Logic
                const node = crisisNodes.value.find(n => n.id === currentId)
                // Check if current node is a city (any city in territories)
                const isCity = territories.value.some(t => t.id === currentId)

                if (node && node.type !== 'cross' && node.dangerLevel > 0) {
                    // Calculate reduction amount based on ship size/tier
                    const reductionPower = ship.size || 20
                    const amount = Math.min(node.dangerLevel, reductionPower)

                    node.dangerLevel -= amount
                    node.status = 'resolving'

                        // Update cargo
                        ; (ship as any).cargo = ((ship as any).cargo || 0) + amount

                    // Score increases by the amount of danger reduced
                    score.value += Math.floor(amount)

                    if (node.dangerLevel <= 0) {
                        node.status = 'stabilized' // Paused state
                        node.dangerLevel = 0
                    }
                    console.log('Picked up crisis from:', currentId, 'Cargo:', (ship as any).cargo)
                }

                // Check if current node is a processing node (City or Cross)
                // Any city counts as a processing node for delivery
                // Also check if it's the Home Base explicitly if not in territories list (though it should be)
                const isHomeBase = homeBase.value && homeBase.value.id === currentId

                if (isCity || isHomeBase || (node && node.type === 'cross')) {
                    if ((ship as any).cargo > 0) {
                        const resolvedByCargo = Math.ceil((ship as any).cargo / 5)
                        score.value += resolvedByCargo
                            ; (ship as any).cargo = 0
                        console.log('Delivered crisis! Score:', score.value)

                        // Find all stabilized nodes on this line
                        const line = lines.value.find(l => l.id === ship.assignedLineId)
                        if (line) {
                            line.nodeIds.forEach(nid => {
                                const n = crisisNodes.value.find(cn => cn.id === nid)
                                // Clear stabilized nodes. 
                                if (n && n.status === 'stabilized') {
                                    n.status = 'idle' // Fully resolved, ready for recurrence
                                    n.dangerLevel = 0
                                }
                            })
                        }
                    }
                }

                // Wait at node based on game speed
                setTimeout(moveNext, 1500 / (gameSpeed.value || 1))
            }, travelTime)
        }

        moveNext()
    }

    // Helper
    function getCoordinates(id: string): Coordinates {
        if (currentCity.value?.id === id) return currentCity.value.coordinates
        const t = territories.value.find(t => t.id === id)
        if (t) return t.coordinates
        const n = crisisNodes.value.find(n => n.id === id)
        if (n) return n.coordinates
        return { lat: 0, lng: 0 }
    }

    function getDist(p1: Coordinates, p2: Coordinates) {
        return Math.sqrt(Math.pow(p1.lat - p2.lat, 2) + Math.pow(p1.lng - p2.lng, 2))
    }

    function calculateDistance(id1: string, id2: string) {
        const p1 = getCoordinates(id1)
        const p2 = getCoordinates(id2)
        return getDist(p1, p2) * 111 // Approx km
    }

    function toggleShipDeployMode() {
        if (availableShips.value <= 0) {
            notification.value = { message: '사용 가능한 배가 없습니다', type: 'alert' }
            return
        }
        shipDeployMode.value = !shipDeployMode.value
        if (shipDeployMode.value) {
            selectedRouteId.value = null // Clear route selection when entering deploy mode
        }
    }

    function deployShipToLine(lineId: string) {
        if (availableShips.value <= 0) {
            notification.value = { message: '사용 가능한 배가 없습니다', type: 'alert' }
            return false
        }

        const line = lines.value.find(l => l.id === lineId)
        if (!line || line.nodeIds.length < 2) {
            notification.value = { message: '노선에 최소 2개 노드가 필요합니다', type: 'alert' }
            return false
        }

        // Create a new ship
        const shipId = `ship-${Date.now()}`
        const startNodeId = line.nodeIds[0]
        const startCoords = getCoordinates(startNodeId)

        const newShip: Ship = {
            id: shipId,
            name: `선박 ${fleet.value.length + 1}`,
            tier: 1,
            size: 20,
            speed: 50,
            durability: 100,
            currentDurability: 100,
            position: { ...startCoords },
            assignedRoute: null,
            heading: 'forward',
            status: 'idle'
        }

        fleet.value.push(newShip)
        availableShips.value--
        shipDeployMode.value = false

            // Link ship to line
            ; (newShip as any).assignedLineId = lineId

        // Start the ship cycling on this line
        startLineCycle(newShip, line)

        notification.value = { message: `${newShip.name} 배치 완료!`, type: 'info' }
        console.log('Ship deployed:', shipId, 'to line:', lineId)
        return true
    }

    function enterCrisisMode(territoryId: string) {
        console.warn('enterCrisisMode not implemented', territoryId)
    }

    // --- Line Actions ---
    function selectLine(lineId: string) {
        if (lines.value.some(l => l.id === lineId)) {
            currentLineId.value = lineId
        }
    }

    function getLineColor(lineId: string): string {
        const line = lines.value.find(l => l.id === lineId)
        return line?.color || '#FFD700'
    }

    // --- Getters ---
    const fleetStats = computed(() => {
        const fleetCount = fleet.value.length
        if (fleetCount === 0) return { avgSpeed: '0.0', avgSize: '0', count: 0 }

        const totalSpeed = fleet.value.reduce((sum, s) => sum + s.speed, 0)
        const totalSize = fleet.value.reduce((sum, s) => sum + s.size, 0)

        return {
            avgSpeed: (totalSpeed / fleetCount).toFixed(1),
            avgSize: (totalSize / fleetCount).toFixed(0),
            count: fleetCount
        }
    })

    return {
        territories,
        routes,
        fleet,
        crisisNodes,
        lines,
        currentLineId,
        selectedTerritoryId,
        selectedRouteId,
        gameStarted,
        currentCity,
        homeBase,
        destinationCity,
        isDragging,
        dragStartId,
        dragCurrentPosition,
        hoverTargetId,
        difficultyLevel,
        fleetStats,
        selectTerritory,
        startGame,
        connectNode,
        startDrag,
        updateDrag,
        setHoverTarget,
        endDrag,
        getCoordinates,
        enterCrisisMode,
        selectLine,
        getLineColor,
        isGameOver,
        gameOverNodeId,
        draggingRouteId,
        startRouteDrag,
        connectionError,
        isStageClear,
        clearedCrisisCount,
        maxShips,
        availableShips,
        fetchBestScores,
        insertNodeIntoRoute,
        splitRoute,
        shipDeployMode,
        toggleShipDeployMode,
        deployShipToLine,

        timeElapsed,
        gameTime,
        currentWeek,
        score,
        funds,
        notification,
        gameSpeed,
        setGameSpeed,
        selectedTerritory
    }
})
