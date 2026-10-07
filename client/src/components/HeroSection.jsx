import { ArrowRight, CalendarIcon, ClockIcon, TicketIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import timeFormat from "../lib/timeFormat";
import { site } from "../config/site";

const HeroSection = () => {
  const navigate = useNavigate();
  const { shows, image_base_url } = useAppContext();

  // Feature the movie with the soonest upcoming show
  const movie = shows[0];

  const goTo = (path) => {
    navigate(path);
    scrollTo(0, 0);
  };

  return (
    <div className="relative isolate flex flex-col items-start justify-center gap-4 px-6 md:px-16 lg:px-36 h-screen overflow-hidden">
      {/* Background: movie backdrop, or a velvet curtain when nothing is showing */}
      {movie?.backdrop_path ? (
        <img
          src={image_base_url + movie.backdrop_path}
          alt=""
          className="absolute inset-0 -z-20 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 -z-20 hero-curtain" />
      )}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-ink via-ink/80 to-ink/10" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-ink to-transparent" />

      {movie ? (
        <>
          <p className="mt-20 text-sm font-semibold text-primary">
            Now showing at {site.name}
          </p>

          <h1 className="font-display text-5xl md:text-[64px] md:leading-[1.1] max-w-3xl text-balance">
            {movie.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-gray-300">
            <span>
              {movie.genres
                .slice(0, 3)
                .map((genre) => genre.name)
                .join(" | ")}
            </span>
            <div className="flex items-center gap-1">
              <CalendarIcon className="w-4.5 h-4.5" />
              {new Date(movie.release_date).getFullYear()}
            </div>
            <div className="flex items-center gap-1">
              <ClockIcon className="w-4.5 h-4.5" />
              {timeFormat(movie.runtime)}
            </div>
          </div>

          <p className="max-w-md text-gray-300 line-clamp-3">{movie.overview}</p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => goTo(`/movies/${movie._id}`)}
              className="flex items-center gap-2 px-6 py-3 text-sm bg-primary hover:bg-primary-dull text-on-primary transition rounded-full font-semibold cursor-pointer"
            >
              <TicketIcon className="w-5 h-5" />
              Book Tickets
            </button>
            <button
              onClick={() => goTo("/movies")}
              className="flex items-center gap-1 px-6 py-3 text-sm border border-gray-300/40 hover:bg-white/10 transition rounded-full font-semibold cursor-pointer"
            >
              Explore Movies
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-20 text-sm font-semibold text-primary">Welcome to</p>
          <h1 className="font-display text-5xl md:text-[70px] md:leading-[1.1] max-w-3xl">
            {site.name}
          </h1>
          <p className="max-w-md text-gray-300">
            Book your seats for the latest Pakistani and international films,
            all in one place.
          </p>
          <button
            onClick={() => goTo("/movies")}
            className="flex items-center gap-1 px-6 py-3 text-sm bg-primary hover:bg-primary-dull text-on-primary transition rounded-full font-semibold cursor-pointer"
          >
            Explore Movies
            <ArrowRight className="w-5 h-5" />
          </button>
        </>
      )}
    </div>
  );
};

export default HeroSection;
