import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Card2 from "../../Components/Card/Card2";

const base_url = "https://api.themoviedb.org/3";
const api_key = import.meta.env.VITE_TMDB_API_KEY;

function SearchResults() {
  const [params] = useSearchParams();
  const query = params.get("query");

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSearchResults() {
      setLoading(true);
      const res = await fetch(
        `${base_url}/search/movie?api_key=${api_key}&query=${query}`
      );
      const data = await res.json();
      setMovies(data.results || []);
      setLoading(false);
    }

    if (query) fetchSearchResults();
  }, [query]);

  if (loading) {
    return (
      <div className="bg-gray-950 min-h-screen w-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          {/* Pulsing spinner */}
          <div className="w-14 h-14 rounded-full border-4 border-purple-500 border-t-transparent animate-spin" />
          <p className="text-gray-400 text-lg animate-pulse">
            Searching for &quot;{query}&quot;…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-950 min-h-screen w-full pt-28 pb-16 px-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h2 className="text-white text-3xl font-bold">
          Results for{" "}
          <span className="text-purple-400">&ldquo;{query}&rdquo;</span>
        </h2>
        <p className="text-gray-500 text-sm mt-1">{movies.length} movies found</p>
      </div>

      {movies.length === 0 ? (
        <div className="flex flex-col items-center justify-center mt-24 gap-4">
          <p className="text-5xl">🎬</p>
          <p className="text-gray-400 text-xl">No movies found for &quot;{query}&quot;</p>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto grid gap-6"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          }}
        >
          {movies.map((movie) => (
            <Card2
              key={movie.id}
              image={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              Name={movie.title}
              rating={movie.vote_average}
              overview={movie.overview}
              certificate={movie.adult ? "18+" : "U/A"}
              movieId={movie.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchResults;
