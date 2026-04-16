import React from 'react';

const VideoPlayer = ({ src, poster }) => {
    return (
        <div className="relative w-full rounded-2xl overflow-hidden bg-black shadow-lg group">
            <video
                controls
                className="w-full h-auto max-h-[400px] object-contain"
                poster={poster}
                preload="metadata"
            >
                <source src={`http://localhost:5001${src}`} type="video/mp4" />
                <source src={`http://localhost:5001${src}`} type="video/webm" />
                Your browser does not support the video tag.
            </video>
        </div>
    );
};

export default VideoPlayer;
