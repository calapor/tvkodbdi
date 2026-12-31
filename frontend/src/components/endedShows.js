import React, {useState} from 'react';
import { formatDaysAgo } from '../utils/dateUtils';
import '../App.css';
import { LastDownloadedEpisodeCell } from './StreamingServicePicker';

import { searchlink1,
    searchlink2,
    handleKodiClick
} from '../utils/common';


export default function EndedShows({ favorites, loading, showDownloadedCol }) {
    const [downloadDomain, setDownloadDomain] = useState(searchlink1);
    const handleDoubleClick = () => {
        setDownloadDomain(prev =>
            prev === searchlink1 ? searchlink2 : searchlink1);
    };
    return (
        <div onDoubleClick={handleDoubleClick}>
            <>
                <h1>All Favourited Series ended</h1>
                {loading ? (
                    <p>Loading...</p>
                ) : (
                    <table className="series-table">
                        <thead>
                        <tr>
                            <th>Thumb</th>
                            <th>Name</th>
                            <th>Last Aired</th>
                            <th>Last Episode</th>
                            {showDownloadedCol && <th>Last Downloaded Episode</th>}
                            <th>Days since last</th>
                        </tr>
                        </thead>
                        <tbody>
                        {favorites.filter(series => (series.status === 'Ended'))
                            .sort((a, b) => a.daysSinceLastAired - b.daysSinceLastAired)
                            .map((series) => {
                                const today = new Date();
                                const lastAiredDate = series.lastAiredDate ? new Date(series.lastAiredDate) : null;
                                let daysSinceLast = null;
                                let lastSeason = series.lastEpisode?.season ?? null;
                                let lastEpisode = series.lastEpisode?.episode ?? null;

                                if (lastAiredDate && !isNaN(lastAiredDate)) {
                                    const diffTime = today - lastAiredDate;
                                    daysSinceLast = Math.ceil(diffTime / (1000 * 60 * 60 * 24) * -1);
                                }

                                return (
                                    <tr key={series.id ?? series.name}>
                                        <td>
                                            <img
                                                src={series.image}
                                                alt={`${series.name} poster`}
                                                className="poster-thumb"
                                                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://via.placeholder.com/100x150?text=No+Image'; }}
                                            />
                                        </td>
                                        <td>{series.name}</td>
                                        <td>{series.lastAiredDate}</td>
                                        <td>{lastSeason && lastEpisode ? `S${lastSeason}E${lastEpisode}` : ''}</td>
                                        {showDownloadedCol && <LastDownloadedEpisodeCell series={series} downloadDomain={downloadDomain} rowKey={`ended:${series.id ?? series.name}`} />}
                                        <td>{formatDaysAgo(daysSinceLast)} ({daysSinceLast * -1} days)</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </>
            <div className="bottom-left-link" onClick={handleKodiClick} title="Run Kodi Refresh">
                <img
                    src="/kodi.png"
                    alt="Run Kodi"
                    className="bottom-left-image"
                />
            </div>
        </div>
    );
}
