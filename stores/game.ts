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
        { id: 'busan', name: 'Busan', coordinates: { lat: 35.1796, lng: 129.0756 }, isOwned: false, connectedRoutes: [], description: '대한민국 최대의 항구 도시, 부산. 해양수산부와 항만 인프라를 지니고 있습니다.', bestScore: 10390 },
        { id: 'incheon', name: 'Incheon', coordinates: { lat: 37.4563, lng: 126.6178 }, isOwned: false, connectedRoutes: [], description: '대한민국의 관문이자 수도권의 주요 항구 도시입니다.', bestScore: 8200 },
        { id: 'wonsan', name: 'Wonsan', coordinates: { lat: 39.1528, lng: 127.4436 }, isOwned: false, connectedRoutes: [], description: '동해안의 주요 항구이자 관광 도시입니다.', bestScore: 0 },
        { id: 'ulsan', name: 'Ulsan', coordinates: { lat: 35.5384, lng: 129.3114 }, isOwned: false, connectedRoutes: [], description: '대한민국의 최대 공업 도시이자 주요 항구입니다.', bestScore: 9500 },
        { id: 'pohang', name: 'Pohang', coordinates: { lat: 36.019, lng: 129.3435 }, isOwned: false, connectedRoutes: [], description: '철강 산업의 중심지이자 영일만을 끼고 있는 주요 항구입니다.', bestScore: 7100 },
        { id: 'changwon', name: 'Changwon', coordinates: { lat: 35.2279, lng: 128.6811 }, isOwned: false, connectedRoutes: [], description: '마산항을 포함한 국가 기반 산업의 거점 도시입니다.', bestScore: 6500 },
        { id: 'jeju', name: 'Jeju', coordinates: { lat: 33.4996, lng: 126.5312 }, isOwned: false, connectedRoutes: [], description: '대한민국의 가장 큰 섬이자 국제적인 관광지입니다.', bestScore: 12000 },
        { id: 'mokpo', name: 'Mokpo', coordinates: { lat: 34.8118, lng: 126.3922 }, isOwned: false, connectedRoutes: [], description: '서남권의 주요 항구로 다도해로 향하는 관문입니다.', bestScore: 5800 },

        // Japan
        { id: 'fukuoka', name: 'Fukuoka', coordinates: { lat: 33.5902, lng: 130.4017 }, isOwned: false, connectedRoutes: [] },
        { id: 'kitakyushu', name: 'Kitakyushu', coordinates: { lat: 33.8835, lng: 130.8752 }, isOwned: false, connectedRoutes: [] },
        { id: 'shimonoseki', name: 'Shimonoseki', coordinates: { lat: 33.9504, lng: 130.9379 }, isOwned: false, connectedRoutes: [] },
        { id: 'hakodate', name: 'Hakodate', coordinates: { lat: 41.7687, lng: 140.7290 }, isOwned: false, connectedRoutes: [] },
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
    const gameStarted = ref(false)
    const currentCity = ref<Territory | null>(null)  // Keep for backward compat
    const homeBase = ref<Territory | null>(null)  // Always Busan
    const destinationCity = ref<Territory | null>(null)  // Selected destination
    const difficultyLevel = ref(1)
    const timeElapsed = ref(0) // Seconds since start
    let gameLoopInterval: any = null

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

    // --- Time & Rewards ---
    const gameTime = ref(0) // Total days elapsed
    const score = ref(0)
    const funds = ref(1000) // Initial funding
    const notification = ref<{ message: string, type: 'reward' | 'info' | 'alert' } | null>(null)
    const gameSpeed = ref(1) // 0=Paused, 1=Normal, 2=Fast
    let gameLoopTimeout: any = null

    const currentWeek = computed(() => Math.floor(gameTime.value / 7) + 1)
    const currentWaitDay = computed(() => gameTime.value % 7) // 0-6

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
        if (gameLoopTimeout) clearTimeout(gameLoopTimeout)
        // timeElapsed.value = 0 // Don't reset time on resume? Or do we? Only on fresh start.
        // If we want to pause/resume, we shouldn't reset timeElapsed inside the loop starter if called from resume.
        // But here startGame() calls this.

        runGameTick()
    }

    function runGameTick() {
        if (isGameOver.value) return
        if (gameSpeed.value === 0) return // Paused

        const baseDelay = 3000
        const delay = baseDelay / gameSpeed.value

        gameLoopTimeout = setTimeout(async () => {
            if (isGameOver.value || gameSpeed.value === 0) return // Double check before running logic


            timeElapsed.value += 1 // Tick every 1s for smoother updates? Or keep 3s logic but adjust rates.
            // Let's stick to the existing interval flow but maybe normalize delta.
            // Actually, code below runs every 3000ms (3s) as per interval at bottom.
            // Note: timeElapsed was incrementing by 3 previously. Let's keep that consistency.
            const TIME_DELTA = 3

            // --- Time Progress (1 Tick = 1 Day) ---
            gameTime.value += 1
            const dayOfWeek = gameTime.value % 7

            // Weekly Reward Check (Every 7 days, so when dayOfWeek becomes 0)
            if (dayOfWeek === 0) {
                // Reward Logic - Funding
                const weeklyFunding = 500 + (difficultyLevel.value * 100)
                funds.value += weeklyFunding
                score.value += 100 // Keep score as "Reputation" or "XP" but primary reward is funds
                console.log(`Weekly Funding! Week ${currentWeek.value - 1}: +$${weeklyFunding}`)

                // Trigger Notification
                notification.value = {
                    message: `Week ${currentWeek.value - 1} Report: Funding +$${weeklyFunding} Received`,
                    type: 'reward'
                }

                // Clear notification after 4s
                setTimeout(() => {
                    if (notification.value?.type === 'reward') notification.value = null
                }, 4000)
            }

            // 1. Difficulty Scaling (every 15 seconds)
            // Changed to scale every 2 weeks (14 ticks) instead of 15s to align with time?
            // Existing logic: timeElapsed % 15. Let's keep it based on real-time feel or switch to weeks.
            // Let's switch to weeks for consistency? 
            // "timeElapsed" counts ticks. gameTime counts ticks. They are same.
            // Let's use existing logic but cleaned up.
            if (gameTime.value > 0 && gameTime.value % 14 === 0) { // Every 2 weeks
                difficultyLevel.value += 1
                console.log('Difficulty increased to:', difficultyLevel.value)
                notification.value = {
                    message: `Difficulty Increased to Level ${difficultyLevel.value}!`,
                    type: 'alert'
                }
                setTimeout(() => {
                    if (notification.value?.type === 'alert') notification.value = null
                }, 4000)
            }

            // 2. Crisis Lifecycle & Route Blocking
            let blockingPaths: Coordinates[][] = []

            // Check connected lines first
            const linesWithCross = new Set<string>()
            lines.value.forEach(line => {
                const hasCross = line.nodeIds.some(nid => {
                    const node = crisisNodes.value.find(n => n.id === nid)
                    return node?.type === 'cross'
                })
                if (hasCross) linesWithCross.add(line.id)
            })

            // Iterate ALL crisis nodes to manage danger
            crisisNodes.value.forEach(node => {


                if (node.type === 'cross') return

                const isUncontrollable = node.type === 'typhoon' || node.type === 'tsunami'

                if (!isUncontrollable) {
                    // --- Continuous Danger Logic (Mini Metro Style) ---

                    // 1. Calculate Growth w/ Difficulty
                    // Base growth + difficulty scaling. 
                    // e.g. Difficulty 1 -> +3 per tick. Difficulty 10 -> +8 per tick.
                    const growthRate = 2 + Math.floor(difficultyLevel.value * 1.5)

                    // 2. Calculate Reduction (If connected to powered line)
                    let reductionRate = 0

                    // Check if this node is part of a powered line
                    // A node is connected if it's in a line's nodeIds.
                    // We need to find which line connects this node.
                    // Actually, we check connected routes.
                    const connectedRoutes = routes.value.filter(r => r.from === node.id || r.to === node.id)
                    const isConnectedToPoweredLine = connectedRoutes.some(r => linesWithCross.has(r.lineId))

                    if (isConnectedToPoweredLine) {
                        // Reduction must outpace growth to be effective
                        // e.g. 15 fixed + difficulty boost so it scales slightly?
                        // Or fixed high number to reward connection?
                        reductionRate = 15 + difficultyLevel.value
                    }

                    // 3. Apply Change
                    // Initialize dangerLevel if missing
                    if (typeof node.dangerLevel === 'undefined') node.dangerLevel = 0

                    const delta = growthRate - reductionRate
                    node.dangerLevel = Math.min(Math.max(node.dangerLevel + delta, 0), node.maxDanger)

                    // 4. Update Status based on Danger
                    if (node.dangerLevel >= node.maxDanger) {
                        console.warn('GAME OVER: Crisis reached max danger!', node.id)
                        isGameOver.value = true
                    } else if (node.dangerLevel > 0) {
                        // It has danger
                        if (isConnectedToPoweredLine) {
                            // Connected and reducing (or holding) -> Resolving (Blue)
                            node.status = 'resolving'
                        } else {
                            // Not connected -> Active (Red)
                            node.status = 'active'
                        }
                    } else {
                        // Danger is 0 -> Secured (Green)
                        node.status = 'secured'

                        // Increment clear count if it was a crisis (not cross/processing)
                        if (node.category !== 'processing') {
                            clearedCrisisCount.value++
                            console.log('Crisis Secured! Total:', clearedCrisisCount.value)

                            // Reward for clearing crisis
                            const clearReward = 50
                            funds.value += clearReward

                            // Notify User
                            notification.value = {
                                message: `Crisis Secured! +$${clearReward} (${clearedCrisisCount.value}/20)`,
                                type: 'info' // Using info type, blue color usually
                            }
                            setTimeout(() => {
                                if (notification.value?.message.includes('Secured')) notification.value = null
                            }, 2000)


                            // Check Win Condition (Only trigger once)
                            if (clearedCrisisCount.value >= 20 && !isStageClear.value) {
                                isStageClear.value = true
                                // No longer clearing interval to allow continuous play
                            }
                        }
                    }
                }

                // Uncontrollable Crisis Lifecycle (Existing logic)
                if (isUncontrollable && node.status === 'active') {
                    if (node.isWarning) {
                        if (!node.dangerLevel) node.dangerLevel = 0
                        node.dangerLevel += 5
                        if (node.dangerLevel > 100) {
                            node.status = 'secured'
                        }
                    }

                    if (node.path) {
                        blockingPaths.push([node.coordinates, ...node.path])
                    }
                }
            })

            // 3. Update Route Blocking Status
            routes.value.forEach(route => {
                const p1 = getCoordinates(route.from)
                const p2 = getCoordinates(route.to)

                let isBlocked = false
                for (const path of blockingPaths) {
                    for (let i = 0; i < path.length - 1; i++) {
                        if (doSegmentsIntersect(p1, p2, path[i], path[i + 1])) {
                            isBlocked = true
                            break
                        }
                    }
                    if (isBlocked) break
                }
                ; (route as any).isBlocked = isBlocked
            })

            // 4. Spawning Logic
            // Spawn new nodes occasionally to fill map
            const spawnChance = 0.25 * (1 + (difficultyLevel.value - 1) * 0.1)
            // Limit max nodes to prevent total chaos?
            if (Math.random() < spawnChance && crisisNodes.value.length < 20) {
                await generateCrisis(1, false) // Spawn 1 node, NO CROSS
            }
            // Schedule next tick
            runGameTick()
        }, delay)
    }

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

            const response = await $fetch('/api/generate-crisis', {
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

    function startDrag(id: string) {
        // Validate source:
        // 1. Can always start from HomeBase (Busan)
        // 2. Can start from any node that is ALREADY part of the current line (to extend it)
        // 3. Can start from any Secured node (safe haven)

        const isHomeBase = homeBase.value?.id === id
        const isBase = territories.value.some(t => t.id === id && t.isOwned)
        const node = crisisNodes.value.find(n => n.id === id)
        // Allow both 'secured' and 'resolving' nodes as drag sources
        const isConnected = node?.status === 'secured' || node?.status === 'resolving'

        // Check if node is part of the currently selected line
        const currentLine = lines.value.find(l => l.id === currentLineId.value)
        const isOnLine = currentLine?.nodeIds.includes(id)

        if (isHomeBase || isBase || isConnected || isOnLine) {
            isDragging.value = true
            dragStartId.value = id
            dragCurrentPosition.value = getCoordinates(id)
            console.log('Drag started from:', id)
        } else {
            console.warn('Cannot start drag from this node. It must be connected to the line first.')
        }
    }

    function updateDrag(position: Coordinates) {
        if (!isDragging.value) return
        dragCurrentPosition.value = position

        // Threshold for "touching" a node (approx 5.5km)
        const TOUCH_THRESHOLD = 0.05

        // Check for collisions with other nodes
        let foundHover = null

        // Check base city
        if (currentCity.value) {
            const d = getDist(position, currentCity.value.coordinates)
            if (d < TOUCH_THRESHOLD) foundHover = currentCity.value.id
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

        // If we found a new hover target during drag, trigger connection logic
        if (foundHover && foundHover !== hoverTargetId.value) {
            setHoverTarget(foundHover)
        } else if (!foundHover && hoverTargetId.value) {
            setHoverTarget(null)
        }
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
                routes.value = routes.value.filter(r => r.id !== existingRoute.id)
                console.log('Disconnected:', dragStartId.value, '<->', id)

                // Update line's nodeIds
                const currentLine = lines.value.find(l => l.id === currentLineId.value)
                if (currentLine) {
                    currentLine.nodeIds = currentLine.nodeIds.filter(nid => nid !== id)
                }

                // If we disconnected, the "drag point" moves back to that node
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
            } else if (dragCurrentPosition.value) {
                // Dropped on empty space -> Create Waypoint
                splitRoute(draggingRouteId.value, dragCurrentPosition.value)
            }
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

        // 3. Replace Original Route
        // Remove original
        routes.value.splice(routeIndex, 1)
        // Add new ones
        routes.value.push(routeA)
        routes.value.push(routeB)

        // 4. Update Line's Node Sequence (Insert Target)
        const line = lines.value.find(l => l.id === originalRoute.lineId)
        if (line) {
            if (!line.nodeIds.includes(targetId)) {
                line.nodeIds.push(targetId)
            }
        }

        // If connecting to an existing crisis node, trigger logic?
        if (existingNodeId) {
            const existingNode = crisisNodes.value.find(n => n.id === existingNodeId)
            if (existingNode) {
                existingNode.connectedTo = originalRoute.from
                if (existingNode.status === 'active') existingNode.status = 'resolving'
            }
        }

        console.log('Route split via:', targetId)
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
            if (!currentLine.nodeIds.includes(fromId)) {
                currentLine.nodeIds.push(fromId)
            }
            if (!currentLine.nodeIds.includes(toId)) {
                currentLine.nodeIds.push(toId)
            }
        }

        // Update Target Node Status (Only if CrisisNode)
        if (toNode) {
            toNode.status = 'resolving'
            toNode.connectedTo = fromId
        }

        // Spawn Ship to Resolve
        dispatchShip(newRoute, toNode || destinationCity.value!)
    }

    function dispatchShip(route: Route, targetNode: CrisisNode | Territory) {
        // Simple ship dispatch logic
        const shipId = `ship-${Date.now()}`

        // Stats based on difficulty/upgrades (MVP: slightly random)
        const baseSpeed = 5 + (difficultyLevel.value * 0.5)
        const baseSize = 10 + (difficultyLevel.value * 2)

        const newShip: Ship = {
            id: shipId,
            name: 'Patrol ' + (fleet.value.length + 1),
            tier: 1,
            size: baseSize,
            speed: baseSpeed,
            durability: 100,
            currentDurability: 100,
            position: { ...getCoordinates(route.from) },
            assignedRoute: route.id,
            status: 'moving'
        }
        fleet.value.push(newShip)
        route.assignedShip = shipId

        // travel time based on distance and speed
        const travelTime = (route.distance / baseSpeed) * 1000 // ms

        // Check if line has a cross node (Cross Node Rule)
        const line = lines.value.find(l => l.id === route.lineId)
        const hasCrossNode = line?.nodeIds.some(nid => {
            const n = crisisNodes.value.find(c => c.id === nid)
            return n?.type === 'cross'
        })

        if (!hasCrossNode) {
            console.warn('Line is not powered! Connect to a Cross Node to resolve crises.')
            // Maybe return early? Or send ship but it fails? 
            // PRD says "Must reach cross node". Let's say ship moves but doesn't resolve.
        }

        setTimeout(() => {
            // Ship Arrived
            newShip.status = 'idle'
            console.log('Ship arrived at:', targetNode.id)

            // Variable Resolve Time based on Crisis Type
            let resolveTime = 2000 // Default 2s

            // Cast to check for type safely or check "in" operator
            if ('type' in targetNode) {
                switch (targetNode.type) {
                    case 'pirate': resolveTime = 3000; break; // User feedback: Pirates are quick to repel
                    case 'oil_spill': resolveTime = 8000; break; // User feedback: Oil spills take a long time to clean
                    case 'illegal_fishing': resolveTime = 5000; break;
                    case 'ghost_net': resolveTime = 4000; break;
                    case 'signal': resolveTime = 2000; break;
                    case 'typhoon': resolveTime = 1000; break; // Instant pass but dangerous
                    case 'tsunami': resolveTime = 1000; break;
                    case 'cross': resolveTime = 500; break; // Quick processing
                    default: resolveTime = 2000;
                }
            }

            // Start the return loop after the resolve time
            setTimeout(() => {
                startReturnTrip(newShip, route, travelTime, resolveTime)
            }, resolveTime)

        }, Math.max(1000, travelTime))
    }

    function startReturnTrip(ship: Ship, route: Route, travelTime: number, waitTime: number) {
        // 1. Set status to returning
        ship.status = 'returning'

        // 2. Wait for travel time (simulated return trip)
        setTimeout(() => {
            // Arrived back at source
            ship.status = 'idle_base'

            // 3. Wait at base (short rest) then go again
            setTimeout(() => {
                ship.status = 'moving'

                // 4. Start trip to target again
                setTimeout(() => {
                    ship.status = 'idle' // Arrived at target

                    // 5. Wait at target (Variable Stop Time)
                    setTimeout(() => {
                        // Recursively call for next loop
                        startReturnTrip(ship, route, travelTime, waitTime)
                    }, waitTime)

                }, travelTime) // Time to reach target

            }, 1000) // 1s wait at base

        }, travelTime) // Time to return to base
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
        draggingRouteId,
        startRouteDrag,
        connectionError,
        isStageClear,
        clearedCrisisCount,

        timeElapsed,
        gameTime,
        currentWeek,
        score,
        funds, // Added funds to the returned state
        notification,
        gameSpeed,
        setGameSpeed,
        selectedTerritory
    }
})
