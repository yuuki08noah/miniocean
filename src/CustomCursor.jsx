import { useEffect, useState } from 'react';
import cursorSvg from './assets/ASSET - Cursor.svg';

const CustomCursor = () => {
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [clicked, setClicked] = useState(false);

    useEffect(() => {
        const updatePosition = (e) => {
            setPosition({ x: e.clientX, y: e.clientY });
        };

        const handleMouseDown = () => setClicked(true);
        const handleMouseUp = () => setClicked(false);

        window.addEventListener('mousemove', updatePosition);
        window.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('mousemove', updatePosition);
            window.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    return (
        <div
            style={{
                position: 'fixed',
                left: `${position.x}px`,
                top: `${position.y}px`,
                pointerEvents: 'none',
                zIndex: 9999,
                transform: `translate(-50%, -50%) ${clicked ? 'scale(0.9)' : 'scale(1)'}`,
                transition: 'transform 0.1s ease',
            }}
        >
            <img src={cursorSvg} alt="Custom Cursor" width="32" height="32" />
        </div>
    );
};

export default CustomCursor;
