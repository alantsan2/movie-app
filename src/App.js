import { useState, useEffect } from 'react';
import './App.css';

const API_KEY = '1e480aa8fae3fc3d8847f86787cf2cee';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

function MovieCard({ movie }) {
    const posterUrl = movie.poster_path
        ? `${IMAGE_BASE_URL}${movie.poster_path}`
        : 'https://via.placeholder.com/500x750/34495e/ffffff?text=No+Poster';

    const releaseDate = movie.release_date || 'Unknown';
    const rating = movie.vote_average != null ? movie.vote_average : 'N/A';

    return (
        <div className="movie-card">
            <img src={posterUrl} alt={movie.title} className="movie-poster" loading="lazy" />
            <div className="movie-info">
                <h3 className="movie-title">{movie.title}</h3>
                <div className="movie-meta">
                    <p>Release Date: {releaseDate}</p>
                    <p>Rating: {rating}</p>
                </div>
            </div>
        </div>
    );
}

let searchTimeout = null;

function App() {
    const [movies, setMovies] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        async function fetchMovies() {
            setLoading(true);
            setError(false);

            try {
                const params = new URLSearchParams({
                    api_key: API_KEY,
                    page: currentPage
                });

                let url;

                if (search) {
                    url = `${BASE_URL}/search/movie?${params}&query=${encodeURIComponent(search)}`;
                } else {
                    params.append('sort_by', sort || 'popularity.desc');
                    url = `${BASE_URL}/discover/movie?${params}`;
                }

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                setTotalPages(data.total_pages);

                let results = data.results;

                if (search && sort) {
                    if (sort === 'release_date.asc') {
                        results.sort((a, b) => a.release_date > b.release_date ? 1 : -1);
                    } else if (sort === 'release_date.desc') {
                        results.sort((a, b) => a.release_date < b.release_date ? 1 : -1);
                    } else if (sort === 'vote_average.asc') {
                        results.sort((a, b) => a.vote_average - b.vote_average);
                    } else if (sort === 'vote_average.desc') {
                        results.sort((a, b) => b.vote_average - a.vote_average);
                    }
                }

                setMovies(results);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching movies:', error);
                setError(true);
                setLoading(false);
            }
        }

        fetchMovies();
    }, [currentPage, search, sort]);

    function handleSearchChange(e) {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            setSearch(e.target.value.trim());
            setCurrentPage(1);
        }, 500);
    }

    function handleSortChange(e) {
        setSort(e.target.value);
        setCurrentPage(1);
    }

    return (
        <div>
            <header>
                <h1>Movie Explorer</h1>
            </header>

            <div className="controls">
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search for a movie..."
                    onChange={handleSearchChange}
                />
                <select className="sort-select" onChange={handleSortChange} value={sort}>
                    <option value="">Sort By</option>
                    <option value="release_date.asc">Release Date (Asc)</option>
                    <option value="release_date.desc">Release Date (Desc)</option>
                    <option value="vote_average.asc">Rating (Asc)</option>
                    <option value="vote_average.desc">Rating (Desc)</option>
                </select>
            </div>

            <div className="container">
                <div className="movies-grid">
                    {error && (
                        <div className="error">Failed to load movies. Please try again later.</div>
                    )}
                    {!error && movies.length === 0 && !loading && (
                        <div className="no-results">No movies found.</div>
                    )}
                    {movies.map(movie => (
                        <MovieCard key={movie.id} movie={movie} />
                    ))}
                </div>

                <div className="pagination">
                    <button
                        className="page-btn"
                        onClick={() => setCurrentPage(p => p - 1)}
                        disabled={currentPage === 1}
                    >
                        Previous
                    </button>
                    <span className="page-info">Page {currentPage} of {totalPages}</span>
                    <button
                        className="page-btn"
                        onClick={() => setCurrentPage(p => p + 1)}
                        disabled={currentPage >= totalPages}
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}

export default App;