export interface Coordinates {
    lat: number
    lng: number
}

export interface Territory {
    id: string
    name: string
    coordinates: Coordinates
    isOwned: boolean
    isHomeBase?: boolean // Added for new mechanic
    connectedRoutes: string[]
    description?: string
    bestScore?: number
}

export interface Line {
    id: string
    color: string
    nodeIds: string[]  // 노선에 연결된 노드 ID 순서
    isActive: boolean
}

export interface Route {
    id: string
    from: string
    to: string
    lineId: string     // 소속 노선 ID
    distance: number
    isActive: boolean
    assignedShip: string | null
}

export interface Ship {
    id: string
    name: string
    tier: number
    size: number
    speed: number
    durability: number
    currentDurability: number
    position: Coordinates
    assignedRoute: string | null
    heading?: 'forward' | 'backward'
    status: 'idle' | 'moving' | 'combat' | 'repairing' | 'returning' | 'idle_base'
    // Legacy route: when route is modified mid-journey, ship continues on this temp route
    legacyRoute?: {
        id: string
        from: string
        to: string
        lineId: string
        path: Coordinates[]  // Stored path for rendering
    } | null
}

export type CrisisCategory = 'controllable' | 'uncontrollable' | 'processing'

export interface CrisisNode {
    id: string
    category: CrisisCategory
    type: 'pirate' | 'oil_spill' | 'typhoon' | 'tsunami' | 'signal' | 'illegal_fishing' | 'ghost_net' | 'smuggling' | 'cross' | 'processing' | 'waypoint' | 'other'
    coordinates: Coordinates
    impactPath?: Coordinates[] // For uncontrollable crises like typhoons
    duration?: number // How long it lasts in seconds
    startTime?: number // When it started
    path?: Coordinates[] // Legacy or specific path data
    isWarning?: boolean  // Pre-event warning
    description: string
    status: 'active' | 'resolving' | 'secured' | 'warning' | 'expired'
    connectedTo: string | null // ID of the node it is connected to (likely parent)
    dangerLevel: number  // 현재 위험도 (0-100)
    maxDanger: number    // 최대 위험도 (도달 시 게임 오버)
}

export interface Crisis {
    id: string
    type: string
    territoryId: string
    severity: number
    description: string
    resolved: boolean
}
