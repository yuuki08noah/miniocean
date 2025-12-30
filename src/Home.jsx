import './App.css'
import './MainPage.css'
import { useNavigate } from 'react-router-dom'
import StationCard from './components/StationCard'

function Home() {
    const navigate = useNavigate();

    const busanStation = {
        title: '부산광역시',
        // Add other properties if needed by StationCard
    };

    const handleStart = () => {
        navigate('/gameplay', { state: { startStation: 'busan' } });
    };

    return (
        <div className="main-container">
            <div className="map-background">
                {/* Background map image or component could go here if separate from CSS */}
            </div>

            <div className="content-overlay">
                <div className="station-selection">
                    <StationCard station={busanStation} onStart={handleStart} />
                </div>
            </div>
        </div>
    )
}

export default Home
