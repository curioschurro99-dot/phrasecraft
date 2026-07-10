import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { Mail, Plus, Trash2, ArrowLeft } from "lucide-react";

export default function AdminPage({ onBack }: { onBack: () => void }) {
  const [emails, setEmails] = useState<{ id: string; email: string }[]>([]);
  const [newEmail, setNewEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadEmails();
  }, []);

  async function loadEmails() {
    setLoading(true);
    const { data } = await supabase
      .from("allowed_emails")
      .select("*")
      .order("created_at", { ascending: true });
    setEmails(data ?? []);
    setLoading(false);
  }

  const handleAdd = async () => {
    setError("");
    setSuccess("");
    const email = newEmail.trim().toLowerCase();
    if (!email) return;
    if (!email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (emails.some((e) => e.email === email)) {
      setError("This email is already in the list.");
      return;
    }

    const { error: err } = await supabase.from("allowed_emails").insert({ email });

    if (err) {
      setError(err.message);
      return;
    }

    setNewEmail("");
    setSuccess(`${email} has been added.`);
    loadEmails();
    setTimeout(() => setSuccess(""), 3000);
  };

  const handleDelete = async (id: string, email: string) => {
    setError("");
    setSuccess("");

    const { error: err } = await supabase.from("allowed_emails").delete().eq("id", id);

    if (err) {
      setError(err.message);
      return;
    }

    setSuccess(`${email} has been removed.`);
    setEmails((prev) => prev.filter((e) => e.id !== id));
    setTimeout(() => setSuccess(""), 3000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="p-1.5 rounded-lg hover:bg-[#F5F5F7] text-[#86868B] transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <h2 className="text-sm font-semibold text-[#86868B] uppercase tracking-wider">
            Manage Students
          </h2>
        </div>
        <span className="text-xs text-[#86868B]">{emails.length} approved</span>
      </div>

      {success && (
        <p className="text-xs text-green-700 bg-green-50 rounded-lg px-3 py-2">{success}</p>
      )}

      {error && <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86868B]" />
          <input
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAdd();
            }}
            placeholder="student@school.edu"
            className="w-full bg-white border border-[#E8E8ED] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#0071E3] focus:ring-1 focus:ring-[#0071E3] transition-all"
          />
        </div>
        <button
          onClick={handleAdd}
          className="w-10 h-10 bg-[#3A3A3C] rounded-xl flex items-center justify-center hover:bg-[#2C2C2E] transition-colors active:scale-95 shrink-0"
        >
          <Plus size={18} className="text-white" />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="w-5 h-5 border-2 border-[#E8E8ED] border-t-[#0071E3] rounded-full animate-spin" />
        </div>
      ) : emails.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Mail size={32} className="text-[#E8E8ED] mb-2" />
          <p className="text-sm text-[#86868B]">No approved emails yet.</p>
          <p className="text-xs text-[#86868B] mt-1">
            Add a student's email above to let them sign up.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {emails.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-[#E8E8ED] px-4 py-3 flex items-center justify-between shadow-sm"
            >
              <span className="text-sm text-[#1D1D1F]">{item.email}</span>
              <button
                onClick={() => handleDelete(item.id, item.email)}
                className="p-1.5 rounded-lg hover:bg-red-50 text-[#86868B] hover:text-red-500 transition-colors"
                title="Remove"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
