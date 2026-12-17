import { StarIcon, Trash2Icon, PenSquareIcon } from "lucide-react";
import { Link } from "react-router";
import { formatDate } from "../lib/utils";
import api from "../lib/axios";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";

const NoteCard = ({ note, setNotes }) => {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    api
      .get("/auth/admin/me")
      .then(() => setIsAdmin(true))
      .catch(() => setIsAdmin(false));
  }, []);

  const handleStar = async (e) => {
    e.preventDefault();
    try {
      const res = await api.patch(`/notes/${note._id}/star`);
      setNotes((prev) =>
        prev.map((item) => (item._id === note._id ? res.data : item))
      );
      toast.success(`Star count: ${res.data.starCount}`);
    } catch (error) {
      console.log("Error updating star", error);
      toast.error("Failed to update star");
    }
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    if (!window.confirm("Are you sure you want to delete this note?")) return;
    try {
      await api.delete(`/notes/${note._id}`);
      setNotes((prev) => prev.filter((item) => item._id !== note._id));
      toast.success("Note deleted");
    } catch (error) {
      console.log("Error deleting note", error);
      toast.error("Failed to delete note");
    }
  };

  return (
    <Link
      to={`/note/${note._id}`}
      className="card bg-base-100 hover:shadow-lg transition-all duration-200 
      border-t-4 border-solid"
    >
      <div className="card-body">
        <h3 className="card-title text-base-content">{note.title}</h3>
        <p className="text-base-content/70 line-clamp-3">{note.content}</p>
        <div className="card-actions justify-between items-center mt-4">
          <span className="text-sm text-base-content/60">
            {formatDate(new Date(note.createdAt))}
          </span>
          <button
            className={`btn btn-ghost btn-xs ${
              note.isStarred ? "text-warning" : "text-base-content/50"
            }`}
            onClick={handleStar}
            aria-label="Star note"
          >
            <StarIcon
              className="size-5"
              fill={note.isStarred ? "currentColor" : "none"}
            />
            <span>{note.starCount ?? 0}</span>
          </button>
            {isAdmin && (
              <div className="flex items-center gap-1">
                <Link
                  to={`/note/${note._id}?edit=true`}
                  className="btn btn-ghost btn-xs"
                  onClick={(e) => e.stopPropagation()}
                  aria-label="Edit note"
                >
                  <PenSquareIcon className="size-4" />
                </Link>
                <button
                  className="btn btn-ghost btn-xs text-error"
                  onClick={handleDelete}
                  aria-label="Delete note"
                >
                  <Trash2Icon className="size-4" />
                </button>
              </div>
            )}
        </div>
      </div>
    </Link>
  );
};
export default NoteCard;
