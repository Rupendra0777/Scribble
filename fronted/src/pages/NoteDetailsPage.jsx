import { useEffect } from "react";
import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import api from "../lib/axios";
import toast from "react-hot-toast";
import { ArrowLeftIcon, LoaderIcon, StarIcon, Trash2Icon } from "lucide-react";

const NoteDetailPage = () => {
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starring, setStarring] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/auth/admin/me")
      .then(() => setIsAdmin(true))
      .catch(() => setIsAdmin(false));
  }, []);

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const res = await api.get(`/notes/${id}`);
        setNote(res.data);
      } catch (error) {
        console.log("Error in fetching note", error);
        toast.error("Failed to fetch the note");
      } finally {
        setLoading(false);
      }
    };

    fetchNote();
  }, [id]);

  useEffect(() => {
    setEditing(isAdmin && searchParams.get("edit") === "true");
  }, [isAdmin, searchParams]);

  const handleStar = async () => {
    setStarring(true);
    try {
      const res = await api.patch(`/notes/${id}/star`);
      setNote(res.data);
      toast.success(`Star count: ${res.data.starCount}`);
    } catch (error) {
      console.log("Error updating star:", error);
      toast.error("Failed to update star");
    } finally {
      setStarring(false);
    }
  };

  const handleSave = async () => {
    if (!note.title?.trim() || !note.content?.trim()) {
      toast.error("Title and content are required");
      return;
    }
    setSaving(true);
    try {
      const res = await api.put(`/notes/${id}`, {
        title: note.title,
        content: note.content,
      });
      setNote(res.data);
      setEditing(false);
      navigate(`/note/${id}`);
      toast.success("Note updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update note");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;
    try {
      await api.delete(`/notes/${id}`);
      toast.success("Note deleted");
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete note");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-base-200 flex items-center justify-center">
        <LoaderIcon className="animate-spin size-10" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link to="/" className="btn btn-ghost">
              <ArrowLeftIcon className="h-5 w-5" />
              Back to Notes
            </Link>
            <button
              onClick={handleStar}
              disabled={starring}
              className={`btn btn-outline ${
                note?.isStarred ? "btn-warning" : ""
              }`}
              aria-label="Star note"
            >
              <StarIcon
                className="h-5 w-5"
                fill={note?.isStarred ? "currentColor" : "none"}
              />
              <span>{note?.starCount ?? 0}</span>
            </button>
            {isAdmin && (
              <div className="flex gap-2">
                {editing ? (
                  <button
                    onClick={handleSave}
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                ) : (
                  <button
                    onClick={() => setEditing(true)}
                    className="btn btn-outline"
                  >
                    Edit
                  </button>
                )}
                <button onClick={handleDelete} className="btn btn-error">
                  <Trash2Icon className="h-5 w-5" />
                  Delete
                </button>
              </div>
            )}
          </div>

          <div className="card bg-base-100">
            <div className="card-body">
              <div className="form-control mb-4 ">
                <label className="label">
                  <span className="label-text">Title</span>
                </label>
                {editing ? (
                  <input
                    type="text"
                    className="input input-bordered w-full"
                    value={note.title}
                    onChange={(event) =>
                      setNote({ ...note, title: event.target.value })
                    }
                  />
                ) : (
                  <div className="rounded-lg border border-base-300 bg-base-200 px-4 py-3">
                    {note.title}
                  </div>
                )}
              </div>

              <div className="form-control mb-4">
                <label className="label">
                  <span className="label-text">Content</span>
                </label>
                {editing ? (
                  <textarea
                    className="textarea textarea-bordered h-32 w-full"
                    value={note.content}
                    onChange={(event) =>
                      setNote({ ...note, content: event.target.value })
                    }
                  />
                ) : (
                  <div className="min-h-32 rounded-lg border border-base-300 bg-base-200 px-4 py-3 whitespace-pre-wrap">
                    {note.content}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default NoteDetailPage;
