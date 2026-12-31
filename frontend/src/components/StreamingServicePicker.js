import React, { useEffect, useState } from 'react';
import { slugify } from '../utils/common';

const services = {
    prime: { label: 'Prime Video', icon: '/streaming-icons/prime-video.svg' },
    apple: { label: 'Apple TV', icon: '/streaming-icons/apple-tv.svg' },
    netflix: { label: 'Netflix', icon: '/streaming-icons/netflix.svg' },
};

function readSelections() {
    try {
        return JSON.parse(localStorage.getItem('streaming-service-selections') || '{}');
    } catch {
        return {};
    }
}

export default function StreamingServicePicker({ rowKey, series, downloadDomain }) {
    const [selections, setSelections] = useState(readSelections);
    const [isEditing, setIsEditing] = useState(false);
    const selected = selections[rowKey] || '';
    const service = services[selected];

    useEffect(() => {
        const syncSelections = () => setSelections(readSelections());
        window.addEventListener('streaming-service-selections-change', syncSelections);
        return () => window.removeEventListener('streaming-service-selections-change', syncSelections);
    }, []);

    const handleChange = (event) => {
        const value = event.target.value;
        const nextSelections = { ...selections };
        if (value) {
            nextSelections[rowKey] = value;
        } else {
            delete nextSelections[rowKey];
        }
        setSelections(nextSelections);
        setIsEditing(false);
        try {
            localStorage.setItem('streaming-service-selections', JSON.stringify(nextSelections));
        } catch {
            // Keep the selection for this page session when storage is unavailable.
        }
        window.dispatchEvent(new Event('streaming-service-selections-change'));
    };

    return (
        <span className="streaming-service-picker">
            {service && !isEditing ? (
                <img
                    className="streaming-service-icon streaming-service-icon-button"
                    src={service.icon}
                    alt={service.label}
                    title={`Double-click to change ${series.name}'s streaming service`}
                    role="button"
                    tabIndex={0}
                    onDoubleClick={() => setIsEditing(true)}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') setIsEditing(true);
                    }}
                />
            ) : (
                <>
                    <select
                        aria-label={`Streaming service for ${series.name}`}
                        value={selected}
                        onChange={handleChange}
                        onBlur={() => selected && setIsEditing(false)}
                    >
                        <option value="">Select service</option>
                        <option value="prime">Prime Video</option>
                        <option value="apple">Apple TV</option>
                        <option value="netflix">Netflix</option>
                    </select>
                    {!selected && <DownloadSearchLink series={series} downloadDomain={downloadDomain} />}
                </>
            )}
        </span>
    );
}

export function LastDownloadedEpisodeCell({ series, downloadDomain, rowKey }) {
    const localSeason = series.mostRecentLocal?.season ?? null;
    const localEpisode = series.mostRecentLocal?.episode ?? null;
    const lastSeason = series.lastEpisode?.season ?? null;
    const lastEpisode = series.lastEpisode?.episode ?? null;
    const hasDownloadedEpisode = Boolean(localSeason && localEpisode);
    const missingEpisodes = hasDownloadedEpisode &&
        (lastSeason > localSeason || (lastSeason === localSeason && lastEpisode > localEpisode));

    return (
        <td>
            {hasDownloadedEpisode ? (
                <>
                    {`S${localSeason}E${localEpisode}`}
                    {missingEpisodes && <DownloadSearchLink series={series} downloadDomain={downloadDomain} />}
                </>
            ) : (
                <StreamingServicePicker rowKey={rowKey} series={series} downloadDomain={downloadDomain} />
            )}
        </td>
    );
}

function DownloadSearchLink({ series, downloadDomain }) {
    return (
        <a
            href={`${downloadDomain}${slugify(series.name)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="download-search-link"
            aria-label={`Search for downloads of ${series.name}`}
            title="Search for downloads"
        >
            ⚠️
        </a>
    );
}

