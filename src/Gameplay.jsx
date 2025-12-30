import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { GoogleMap, useJsApiLoader, OverlayView, Polyline } from '@react-google-maps/api';
import './MainPage.css';
import GameOver from './components/GameOver';

// Import SVG assets
import stationMain from './assets/Gameplay element/STATION.svg';
import station1 from './assets/Gameplay element/STATION-1.svg';
import station2 from './assets/Gameplay element/STATION-2.svg';
import station3 from './assets/Gameplay element/STATION-3.svg';
import station4 from './assets/Gameplay element/STATION-4.svg';

const stationIcons = [station1, station2, station3, station4];

const stationData = {
    // Korea
    busan: { title: '부산', lat: 35.1796, lng: 129.0756, seaSector: { min: 110, max: 160 } }, // Strictly SE
    incheon: { title: '인천', lat: 37.4563, lng: 126.7052, seaSector: { min: 200, max: 240 } }, // SSW (Avoid Yeongjong/Ganghwa)
    wonsan: { title: '원산', lat: 39.1528, lng: 127.4436, seaSector: { min: 60, max: 100 } }, // ENE
    ulsan: { title: '울산', lat: 35.5384, lng: 129.3114, seaSector: { min: 100, max: 140 } }, // SE
    pohang: { title: '포항', lat: 36.0190, lng: 129.3435, seaSector: { min: 60, max: 100 } }, // ENE
    changwon: { title: '창원', lat: 35.2279, lng: 128.6811, seaSector: { min: 160, max: 200 } }, // S
    jeju: { title: '제주', lat: 33.4996, lng: 126.5312, seaSector: { min: 0, max: 360 } }, // Island
    mokpo: { title: '목포', lat: 34.8118, lng: 126.3922, seaSector: { min: 240, max: 280 } }, // W (Past islands)
    // Japan
    fukuoka: { title: '후쿠오카', lat: 33.5902, lng: 130.4017, seaSector: { min: 300, max: 330 } }, // NW (Narrow Bay)
    kitakyushu: { title: '기타큐슈', lat: 33.8818, lng: 130.8813, seaSector: { min: 330, max: 30 } }, // N
    shimonoseki: { title: '시모노세키', lat: 33.9588, lng: 130.9369, seaSector: { min: 220, max: 260 } }, // SW
    hakodate: { title: '하코다테', lat: 41.7687, lng: 140.7288, seaSector: { min: 160, max: 200 } }, // S
    osaka: { title: '오사카', lat: 34.6937, lng: 135.5023, seaSector: { min: 240, max: 260 } }, // WSW (Very Narrow)
    nagoya: { title: '나고야', lat: 35.1815, lng: 136.9066, seaSector: { min: 170, max: 190 } }, // S
    tokyo: { title: '도쿄', lat: 35.6762, lng: 139.6503, seaSector: { min: 150, max: 180 } }, // S
    // China / Taiwan / others
    shanghai: { title: '상하이', lat: 31.2304, lng: 121.4737, seaSector: { min: 60, max: 120 } }, // E
    tianjin: { title: '텐진', lat: 39.1355, lng: 117.2001, seaSector: { min: 110, max: 140 } }, // SE
    qingdao: { title: '칭다오', lat: 36.0671, lng: 120.3826, seaSector: { min: 130, max: 180 } }, // S/SE
    yantai: { title: '얜타이', lat: 37.4638, lng: 121.4479, seaSector: { min: 0, max: 60 } }, // NE
    hangzhou: { title: '항저우', lat: 30.2741, lng: 120.1551, seaSector: { min: 80, max: 100 } }, // E
    xiamen: { title: '샤먼', lat: 24.4798, lng: 118.0894, seaSector: { min: 130, max: 170 } }, // SE
    taipei: { title: '타이페이', lat: 25.0330, lng: 121.5654, seaSector: { min: 340, max: 400 } }, // N
    hongkong: { title: '홍콩', lat: 22.3193, lng: 114.1694, seaSector: { min: 120, max: 240 } }, // S
    kaohsiung: { title: '가오슝', lat: 22.6163, lng: 120.2937, seaSector: { min: 250, max: 290 } }, // W
    wenzhou: { title: '원저우', lat: 27.9943, lng: 120.6994, seaSector: { min: 60, max: 120 } }, // E
    guangzhou: { title: '광저우', lat: 23.1291, lng: 113.2644, seaSector: { min: 130, max: 170 } }, // S
    shenzhen: { title: '선전', lat: 22.5431, lng: 114.0579, seaSector: { min: 150, max: 210 } }, // S
    macau: { title: '마카오', lat: 22.1987, lng: 113.5439, seaSector: { min: 120, max: 180 } } // S
};

const mapContainerStyle = {
    width: '100vw',
    height: '100vh',
};

const defaultCenter = {
    lat: 32.0,
    lng: 127.0
};

const baseMapOptions = {
    disableDefaultUI: true,
    zoomControl: false,
    minZoom: 5,
    maxZoom: 15,
    backgroundColor: '#1a1a2e',
    styles: [
        {
            featureType: "all",
            elementType: "all",
            stylers: [
                { hue: "#ff0000" },
                { saturation: -100 },
                { lightness: -30 }
            ]
        },
        {
            featureType: "all",
            elementType: "labels",
            stylers: [{ visibility: "simplified" }]
        },
        {
            featureType: "all",
            elementType: "labels.text.fill",
            stylers: [
                { color: "#b0b0b0" },
                { lightness: -40 }
            ]
        },
        {
            featureType: "all",
            elementType: "labels.text.stroke",
            stylers: [{ color: "#353535" }]
        },
        {
            featureType: "landscape",
            elementType: "geometry",
            stylers: [{ color: "#656565" }]
        },
        {
            featureType: "poi",
            elementType: "geometry.fill",
            stylers: [{ color: "#505050" }]
        },
        {
            featureType: "poi",
            elementType: "geometry.stroke",
            stylers: [{ color: "#808080" }]
        },
        {
            featureType: "road",
            elementType: "geometry",
            stylers: [{ color: "#454545" }]
        },
        {
            featureType: "transit",
            elementType: "labels",
            stylers: [
                { hue: "#000000" },
                { saturation: 100 },
                { lightness: -40 },
                { invert_lightness: true },
                { gamma: 1.5 }
            ]
        },
        {
            featureType: "water",
            elementType: "geometry",
            stylers: [{ color: "#17263c" }] // Keeping the dark blue water from original or maybe darker? User didn't specify water, but let's keep it dark.
        }
    ]
};

function Gameplay() {
    const navigate = useNavigate();
    const location = useLocation();
    const [hoveredStation, setHoveredStation] = useState(null);

    // Connection State
    const [connections, setConnections] = useState([]);
    const [dragStartId, setDragStartId] = useState(null);
    const [dragCurrentPos, setDragCurrentPos] = useState(null);

    // View State
    const [selectedRegion, setSelectedRegion] = useState(location.state?.startStation || null);
    const [localStations, setLocalStations] = useState([]);

    // Game State
    const [week, setWeek] = useState(1);
    const [time, setTime] = useState(0); // 0 to 100 representing progress in a week
    const [isPaused, setIsPaused] = useState(false);
    const [crises, setCrises] = useState([]); // Array of crisis stations
    const [ships, setShips] = useState([]); // Array of active ships
    const [isGameOver, setIsGameOver] = useState(false);

    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    });

    // Services
    const elevationServiceRef = React.useRef(null);

    const onMapLoad = useCallback(() => {
        if (window.google && !elevationServiceRef.current) {
            elevationServiceRef.current = new window.google.maps.ElevationService();
        }
    }, []);

    // Helper to spawn random local stations
    const generateLocalStations = async (centerLat, centerLng, seaSector) => {
        const count = 5;
        const candidates = [];
        const candidateCount = 20; // Generate extra to filter

        // Default to full circle if no sector
        const sector = seaSector || { min: 0, max: 360 };
        const minAngle = sector.min;
        const maxAngle = sector.max;

        for (let i = 0; i < candidateCount; i++) {
            // INCREASED DISTANCE: 0.15 to 0.30 degrees (approx 16km to 33km)
            const dist = 0.15 + Math.random() * 0.15;

            // Random angle within sector
            const angleDeg = minAngle + Math.random() * (maxAngle - minAngle);
            const angleRad = (angleDeg * Math.PI) / 180;

            const latOffset = dist * Math.cos(angleRad);
            const lngOffset = dist * Math.sin(angleRad);

            const lngScale = 1 / Math.cos(centerLat * Math.PI / 180);

            candidates.push({
                lat: centerLat + latOffset,
                lng: centerLng + (lngOffset * (lngScale || 1.2))
            });
        }

        // Validate with Elevation API
        let validStations = [];

        try {
            if (elevationServiceRef.current) {
                const response = await elevationServiceRef.current.getElevationForLocations({
                    locations: candidates
                });

                // Filter for sea level (approx <= 3m)
                const verifiedCandidates = candidates.filter((_, idx) => {
                    const elevation = response.results[idx].elevation;
                    return elevation <= 3; // 3 meters tolerance
                });

                validStations = verifiedCandidates.slice(0, count);
            } else {
                // Service not ready, try init
                if (window.google) {
                    elevationServiceRef.current = new window.google.maps.ElevationService();
                    // Retry once? Or just fallback. Fallback for now.
                }
                validStations = candidates.slice(0, count);
            }
        } catch (error) {
            console.error("Elevation Service failed:", error);
            validStations = candidates.slice(0, count);
        }

        // Fallback if filtering removed too many
        if (validStations.length < count) {
            const remainingNeeded = count - validStations.length;
            const leftovers = candidates.filter(c => !validStations.includes(c));
            validStations = [...validStations, ...leftovers.slice(0, remainingNeeded)];
        }

        // Format for state
        const formattedStations = validStations.map((pos, i) => {
            const iconIndex = Math.floor(Math.random() * stationIcons.length);
            return {
                id: `local-${i}`,
                title: `Local ${i + 1}`,
                lat: pos.lat,
                lng: pos.lng,
                icon: stationIcons[iconIndex]
            };
        });

        setLocalStations(formattedStations);
    };

    // Initialize local stations if starting with a region
    useEffect(() => {
        if (selectedRegion && localStations.length === 0) {
            generateLocalStations(
                stationData[selectedRegion].lat,
                stationData[selectedRegion].lng,
                stationData[selectedRegion].seaSector
            );
        }
    }, [selectedRegion]);

    // Time System
    React.useEffect(() => {
        if (isPaused) return;

        const timer = setInterval(() => {
            setTime(prev => {
                if (prev >= 100) {
                    setWeek(w => w + 1);
                    return 0;
                }
                return prev + 1; // Adjust speed here
            });
        }, 100); // 100ms * 100 = 10s per week

        return () => clearInterval(timer);
    }, [isPaused]);

    // Crisis Generation System
    React.useEffect(() => {
        if (isPaused || !selectedRegion || isGameOver) return;

        // Check Game Over Condition
        if (crises.length > 5) {
            setIsGameOver(true);
            setIsPaused(true);
        }
    }, [crises, isPaused, selectedRegion, isGameOver]);

    React.useEffect(() => {
        if (week > 1 && selectedRegion && !isGameOver) {
            // Spawn a new crisis
            const centerLat = stationData[selectedRegion].lat;
            const centerLng = stationData[selectedRegion].lng;
            const seaSector = stationData[selectedRegion].seaSector;

            // Reuse generate logic but for a single crisis
            const spawnCrisis = async () => {
                // Similar logic to generateLocalStations but for one point
                // ... (Simplified for brevity, reusing logic)
                // For now, let's just pick a random spot near center
                const dist = 0.2 + Math.random() * 0.2;
                const sector = seaSector || { min: 0, max: 360 };
                const angleDeg = sector.min + Math.random() * (sector.max - sector.min);
                const angleRad = (angleDeg * Math.PI) / 180;
                const latOffset = dist * Math.cos(angleRad);
                const lngOffset = dist * Math.sin(angleRad);
                const lngScale = 1 / Math.cos(centerLat * Math.PI / 180);

                const newCrisis = {
                    id: `crisis-${Date.now()}`,
                    title: 'Crisis',
                    lat: centerLat + latOffset,
                    lng: centerLng + (lngOffset * (lngScale || 1.2)),
                    icon: stationIcons[Math.floor(Math.random() * stationIcons.length)],
                    type: 'crisis',
                    createdAt: Date.now()
                };
                setCrises(prev => [...prev, newCrisis]);
            };
            spawnCrisis();
        }
    }, [week, selectedRegion]);

    // Ship System
    React.useEffect(() => {
        if (isPaused || !selectedRegion || isGameOver) return;

        // Spawn ships periodically on connections
        const spawnInterval = setInterval(() => {
            if (connections.length > 0) {
                const randomConn = connections[Math.floor(Math.random() * connections.length)];
                const newShip = {
                    id: `ship-${Date.now()}`,
                    conn: randomConn,
                    progress: 0,
                    speed: 0.005 + Math.random() * 0.005 // Random speed
                };
                setShips(prev => [...prev, newShip]);
            }
        }, 2000); // Spawn every 2 seconds

        // Move ships
        const moveInterval = setInterval(() => {
            setShips(prev => prev.map(ship => {
                const newProgress = ship.progress + ship.speed;
                return { ...ship, progress: newProgress };
            }).filter(ship => ship.progress < 1)); // Remove ships that arrived
        }, 30); // 30ms update rate

        return () => {
            clearInterval(spawnInterval);
            clearInterval(moveInterval);
        };
    }, [isPaused, selectedRegion, connections]);

    // Event Handlers
    const handleStationMouseDown = (e, stationId, lat, lng) => {
        // Stop bubbling so drag doesn't move map
        if (e && e.stopPropagation) e.stopPropagation();
        setDragStartId(stationId);
        // Initialize line at station position
        setDragCurrentPos({ lat, lng });
    };

    const handleStationMouseUp = (e, stationId) => {
        if (e && e.stopPropagation) e.stopPropagation();

        // Check if it's a click (Start == End)
        if (dragStartId === stationId) {
            // It's a click! Trigger selection if not already selected
            if (!selectedRegion) {
                setSelectedRegion(stationId);
                generateLocalStations(
                    stationData[stationId].lat,
                    stationData[stationId].lng,
                    stationData[stationId].seaSector
                );
            }
            // If already selected, maybe do nothing or drag logic still applies?
            // Drag logic works fine within local view too.
        } else if (dragStartId && dragStartId !== stationId) {
            // It's a drag connection
            const exists = connections.some(conn =>
                (conn.start === dragStartId && conn.end === stationId) ||
                (conn.start === stationId && conn.end === dragStartId)
            );

            if (!exists) {
                setConnections(prev => [...prev, { start: dragStartId, end: stationId }]);
            }
        }

        // Whether connected or not, end drag
        setDragStartId(null);
        setDragCurrentPos(null);
    };

    const handleMapMouseMove = useCallback((e) => {
        if (dragStartId) {
            setDragCurrentPos({ lat: e.latLng.lat(), lng: e.latLng.lng() });
        }
    }, [dragStartId]);

    const handleMapMouseUp = useCallback(() => {
        if (dragStartId) {
            // Dropped on map (not on a station), cancel drag
            setDragStartId(null);
            setDragCurrentPos(null);
        }
    }, [dragStartId]);

    // Determine which markers to show
    const markersToRender = useMemo(() => {
        if (selectedRegion) {
            // Local View: Show Selected + Locals + Crises
            const centerStation = { ...stationData[selectedRegion], id: selectedRegion, icon: stationMain }; // Ensure ID is present
            return [centerStation, ...localStations, ...crises];
        } else {
            // Global View: Show all global stations
            return Object.keys(stationData).map(key => ({
                ...stationData[key],
                id: key,
                icon: stationMain
            }));
        }
    }, [selectedRegion, localStations, crises]);

    // Handle Back Button
    const handleBack = () => {
        if (selectedRegion) {
            setSelectedRegion(null);
            setLocalStations([]);
            setCrises([]);
            setShips([]);
            setWeek(1);
            setTime(0);
            setIsGameOver(false);
            setIsPaused(false);
        } else {
            navigate('/');
        }
    };

    const handleRestart = () => {
        setCrises([]);
        setShips([]);
        setWeek(1);
        setTime(0);
        setIsGameOver(false);
        setIsPaused(false);
        // Maybe reset local stations too?
        setLocalStations([]);
        if (selectedRegion) {
            generateLocalStations(
                stationData[selectedRegion].lat,
                stationData[selectedRegion].lng,
                stationData[selectedRegion].seaSector
            );
        }
    };

    // View Settings
    const center = selectedRegion ? { lat: stationData[selectedRegion].lat, lng: stationData[selectedRegion].lng } : defaultCenter;
    const zoom = selectedRegion ? 10 : 5;

    // Disable map gestures while dragging a connection line
    const currentMapOptions = {
        ...baseMapOptions,
        draggable: !dragStartId,
        gestureHandling: dragStartId ? 'none' : 'cooperative'
    };

    if (!isLoaded) return <div style={{ width: '100vw', height: '100vh', background: '#000', color: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>Loading Map...</div>;

    return (
        <div className="gameplay-container" style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
            <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={center}
                zoom={zoom}
                options={currentMapOptions}
                onMouseMove={handleMapMouseMove}
                onMouseUp={handleMapMouseUp}
                onLoad={onMapLoad}
            >
                {/* Render Permanent Connections */}
                {connections.map((conn, idx) => {
                    // Need coordinates. For globals, look in stationData. For locals, look in localStations.
                    // Helper to get coord by ID
                    const getCoord = (id) => {
                        if (stationData[id]) return { lat: stationData[id].lat, lng: stationData[id].lng };
                        const local = localStations.find(s => s.id === id);
                        if (local) return { lat: local.lat, lng: local.lng };
                        return null;
                    };
                    const startPos = getCoord(conn.start);
                    const endPos = getCoord(conn.end);

                    if (!startPos || !endPos) return null; // Shouldn't happen if logic is tight

                    return (
                        <Polyline
                            key={`conn-${idx}`}
                            path={[startPos, endPos]}
                            options={{
                                strokeColor: '#FFFFFF',
                                strokeOpacity: 0.8,
                                strokeWeight: 2,
                                clickable: false,
                                draggable: false,
                                editable: false,
                                geodesic: true // Makes line curve with earth
                            }}
                        />
                    );
                })}

                {/* Render Dragging Temporary Line */}
                {/* Need Drag Start Coord */}
                {dragStartId && dragCurrentPos && (() => {
                    const getStartCoord = (id) => {
                        if (stationData[id]) return { lat: stationData[id].lat, lng: stationData[id].lng };
                        const local = localStations.find(s => s.id === id);
                        if (local) return { lat: local.lat, lng: local.lng };
                        return null;
                    };
                    const startPos = getStartCoord(dragStartId);
                    return startPos ? (
                        <Polyline
                            path={[startPos, dragCurrentPos]}
                            options={{
                                strokeColor: '#FFFFFF',
                                strokeOpacity: 0.5,
                                strokeWeight: 2,
                                clickable: false,
                                draggable: false,
                                editable: false,
                                geodesic: true
                            }}
                        />
                    ) : null;
                })()}

                {/* Render Ships */}
                {ships.map(ship => {
                    const getCoord = (id) => {
                        if (stationData[id]) return { lat: stationData[id].lat, lng: stationData[id].lng };
                        const local = localStations.find(s => s.id === id);
                        if (local) return { lat: local.lat, lng: local.lng };
                        const crisis = crises.find(c => c.id === id);
                        if (crisis) return { lat: crisis.lat, lng: crisis.lng };
                        return null;
                    };
                    const startPos = getCoord(ship.conn.start);
                    const endPos = getCoord(ship.conn.end);

                    if (!startPos || !endPos) return null;

                    // Linear interpolation
                    const lat = startPos.lat + (endPos.lat - startPos.lat) * ship.progress;
                    const lng = startPos.lng + (endPos.lng - startPos.lng) * ship.progress;

                    return (
                        <OverlayView
                            key={ship.id}
                            position={{ lat, lng }}
                            mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
                        >
                            <div style={{
                                width: '10px',
                                height: '10px',
                                backgroundColor: 'white',
                                borderRadius: '50%',
                                transform: 'translate(-50%, -50%)',
                                boxShadow: '0 0 5px rgba(255, 255, 255, 0.8)'
                            }} />
                        </OverlayView>
                    );
                })}

                {markersToRender.map(station => (
                    <OverlayView
                        key={station.id}
                        position={{ lat: station.lat, lng: station.lng }}
                        mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
                    >
                        <div
                            style={{
                                transform: 'translate(-50%, -50%)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                pointerEvents: 'auto' // Container still needs to layout, but maybe let children handle events?
                            }}
                        >
                            <span style={{
                                color: 'white',
                                fontWeight: 'bold',
                                marginBottom: '8px',
                                textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                                whiteSpace: 'nowrap',
                                fontSize: '0.9rem',
                                userSelect: 'none',
                                pointerEvents: 'none' // Name should not be interactive
                            }}>
                                {station.title}
                            </span>
                            <img
                                src={station.icon}
                                alt={station.title}
                                style={{
                                    width: '30px',
                                    userSelect: 'none',
                                    cursor: dragStartId ? 'grabbing' : 'pointer',
                                    pointerEvents: 'auto'
                                }}
                                onMouseEnter={() => setHoveredStation(station.id)}
                                onMouseLeave={() => setHoveredStation(null)}
                                onMouseDown={(e) => handleStationMouseDown(e, station.id, station.lat, station.lng)}
                                onMouseUp={(e) => handleStationMouseUp(e, station.id)}
                            />
                        </div>
                    </OverlayView>
                ))}
            </GoogleMap>

            {/* Back Button */}
            <button
                onClick={handleBack}
                style={{
                    position: 'absolute',
                    top: '20px',
                    left: '20px',
                    width: '32px',
                    height: '32px',
                    backgroundColor: '#353235',
                    border: 'none',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    cursor: 'pointer'
                }}
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 12H5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M12 19L5 12L12 5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            {/* Info Box */}
            {hoveredStation && stationData[hoveredStation] && (
                <div style={{
                    position: 'absolute',
                    top: '20%',
                    right: '5%',
                    width: '300px',
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    padding: '20px',
                    borderRadius: '10px',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
                    zIndex: 1000,
                    textAlign: 'left',
                    border: '1px solid #ddd'
                }}>
                    <h2 style={{ margin: '0 0 10px 0', fontSize: '1.8rem', color: '#333' }}>{stationData[hoveredStation].title}</h2>
                    <div style={{ width: '100%', height: '150px', backgroundColor: '#eee', marginBottom: '15px', borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888' }}>
                        View of {stationData[hoveredStation].title}
                    </div>
                    <p style={{ fontSize: '1rem', color: '#555', whiteSpace: 'pre-line', marginBottom: '20px' }}>
                        {stationData[hoveredStation].title} 상세 정보...
                    </p>
                    <button style={{
                        width: '100%',
                        padding: '10px',
                        backgroundColor: '#fff',
                        border: '2px solid #333',
                        borderRadius: '5px',
                        fontWeight: 'bold',
                        fontSize: '1rem',
                        cursor: 'pointer'
                    }}>
                        항해하기
                    </button>
                </div>
            )}
            {/* Time Display */}
            <div style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                color: 'white',
                fontSize: '2rem',
                fontWeight: 'bold',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end'
            }}>
                <div>{week}주차</div>
                <div style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    border: '4px solid white',
                    position: 'relative',
                    marginTop: '10px',
                    background: '#fff'
                }}>
                    {/* Clock Hand */}
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        width: '4px',
                        height: '20px',
                        backgroundColor: '#333',
                        transformOrigin: 'bottom center',
                        transform: `translate(-50%, -100%) rotate(${time * 3.6}deg)`,
                        transition: 'transform 0.1s linear'
                    }} />
                </div>
            </div>
            {isGameOver && <GameOver onRestart={handleRestart} />}
        </div>
    );
}

export default Gameplay;

