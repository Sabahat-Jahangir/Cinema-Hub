import { useEffect, useState } from "react";
import { Trash2Icon } from "lucide-react";
import toast from "react-hot-toast";
import Loading from "../../components/Loading";
import Title from "../../components/admin/Title";
import { dateFormat } from "../../lib/dateFormat";
import { useAppContext } from "../../context/AppContext";
import { formatPrice } from "../../lib/formatPrice";

const ListShows = () => {
  const { axios, getToken, user, fetchShows } = useAppContext();

  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const getAllShow = async () => {
    try {
      const { data } = await axios.get("/api/admin/all-shows", {
        headers: { Authorization: `Bearer ${await getToken()}` },
      });
      setShows(data.shows);
      setLoading(false);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (show) => {
    const bookedSeats = Object.keys(show.occupiedSeats).length;
    const warning = bookedSeats
      ? `\n\n${bookedSeats} seat(s) are already booked. Those bookings will also be deleted.`
      : "";

    const confirmed = window.confirm(
      `Delete the show "${show.movie.title}" on ${dateFormat(show.showDateTime)}?${warning}`
    );
    if (!confirmed) return;

    try {
      setDeletingId(show._id);
      const { data } = await axios.delete(`/api/admin/delete-show/${show._id}`, {
        headers: { Authorization: `Bearer ${await getToken()}` },
      });

      if (data.success) {
        toast.success(data.message);
        setShows((prev) => prev.filter((s) => s._id !== show._id));
        fetchShows(); // refresh the movies shown on the website
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("Could not delete the show. Please try again.");
    }
    setDeletingId(null);
  };

  useEffect(() => {
    if (user) {
      getAllShow();
    }
  }, [user]);

  return !loading ? (
    <>
      <Title text1="List" text2="Shows" />
      <div className="max-w-4xl mt-6 overflow-x-auto">
        <table className="w-full border-collapse rounded-md overflow-hidden text-nowrap">
          <thead>
            <tr className="bg-primary/20 text-left text-white">
              <th className="p-2 font-medium pl-5">Movie Name</th>
              <th className="p-2 font-medium">Show Time</th>
              <th className="p-2 font-medium">Total Bookings</th>
              <th className="p-2 font-medium">Earnings</th>
              <th className="p-2 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {shows.length === 0 && (
              <tr>
                <td colSpan={5} className="p-5 text-center text-gray-400">
                  No upcoming shows. Add one from "Add Shows".
                </td>
              </tr>
            )}
            {shows.map((show) => (
              <tr
                key={show._id}
                className="border-b border-primary/10 bg-primary/5 even:bg-primary/10"
              >
                <td className="p-2 min-w-45 pl-5">{show.movie?.title}</td>
                <td className="p-2">{dateFormat(show.showDateTime)}</td>
                <td className="p-2">
                  {Object.keys(show.occupiedSeats).length}
                </td>
                <td className="p-2">
                  {formatPrice(
                    Object.keys(show.occupiedSeats).length * show.showPrice
                  )}
                </td>
                <td className="p-2">
                  <button
                    onClick={() => handleDelete(show)}
                    disabled={deletingId === show._id}
                    className="flex items-center gap-1 px-3 py-1 text-xs rounded border border-red-500/60 text-red-400 hover:bg-red-500/15 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Trash2Icon className="w-4 h-4" />
                    {deletingId === show._id ? "Deleting..." : "Delete"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  ) : (
    <Loading />
  );
};

export default ListShows;
