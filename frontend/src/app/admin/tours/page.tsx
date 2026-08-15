"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  PlusCircle,
} from "lucide-react";
import GlassCard from "@/components/ui/glass-card";
import GlassBadge from "@/components/ui/glass-badge";
import GlassButton from "@/components/ui/glass-button";
import GlassInput, { GlassTextarea } from "@/components/ui/glass-input";
import GlassSelect from "@/components/ui/glass-select";
import GlassSearchInput from "@/components/ui/glass-search-input";
import GlassToggle from "@/components/ui/glass-toggle";
import GlassModal from "@/components/ui/glass-modal";
import { GlassConfirmDialog } from "@/components/ui/glass-modal";
import { useToast } from "@/components/ui/glass-toaster";
import api from "@/lib/api";

interface TourForm {
  title: string;
  description: string;
  destination: string;
  region: string;
  price: string;
  duration: string;
  coverImage: string;
  maxGroupSize: string;
  status: string;
  badges: string[];
  included: string[];
  excluded: string[];
  itinerary: { day: string; title: string; description: string }[];
  batches: {
    startDate: string;
    endDate: string;
    totalSeats: string;
    pickupLocations: { city: string; time: string; locationName: string }[];
  }[];
}

const emptyForm: TourForm = {
  title: "",
  description: "",
  destination: "",
  region: "",
  price: "",
  duration: "",
  coverImage: "",
  maxGroupSize: "10",
  status: "active",
  badges: [],
  included: [""],
  excluded: [""],
  itinerary: [{ day: "Day 1", title: "", description: "" }],
  batches: [{ startDate: "", endDate: "", totalSeats: "10", pickupLocations: [{ city: "", time: "", locationName: "" }] }],
};

const PAGE_SIZE = 8;

export default function AdminToursPage() {
  const { toast } = useToast();
  const [tours, setTours] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<TourForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [viewTour, setViewTour] = useState<any>(null);

  const fetchTours = async () => {
    try {
      setLoading(true);
      const data = await api.get<{ success: boolean; tours: any[] }>("/tours");
      setTours(data.tours);
    } catch {
      toast("error", "Failed to load tours");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTours();
  }, []);

  const filtered = tours.filter(
    (t) =>
      t.title?.toLowerCase().includes(search.toLowerCase()) ||
      t.destination?.toLowerCase().includes(search.toLowerCase()),
  );

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm);
    setShowCreate(true);
  };

  const mapBatch = (b: any) => ({
    startDate: b.startDate ? b.startDate.slice(0, 10) : "",
    endDate: b.endDate ? b.endDate.slice(0, 10) : "",
    totalSeats: b.totalSeats?.toString() || "10",
    pickupLocations: b.pickupLocations?.length
      ? b.pickupLocations
      : [{ city: "", time: "", locationName: "" }],
  });

  const openEdit = (tour: any) => {
    setEditId(tour._id);
    setForm({
      title: tour.title || "",
      description: tour.description || "",
      destination: tour.destination || "",
      region: tour.region || "",
      price: tour.price?.toString() || "",
      duration: tour.duration || "",
      coverImage: tour.coverImage || "",
      maxGroupSize: tour.maxGroupSize?.toString() || "10",
      status: tour.status || "active",
      badges: tour.badges?.length ? tour.badges : [""],
      included: tour.included?.length ? tour.included : [""],
      excluded: tour.excluded?.length ? tour.excluded : [""],
      itinerary: tour.itinerary?.length
        ? tour.itinerary
        : [{ day: "Day 1", title: "", description: "" }],
      batches: tour.batches?.length ? tour.batches.map(mapBatch) : [mapBatch({})],
    });
    setShowCreate(true);
  };

  const updateField = (key: keyof TourForm, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const addArrayItem = (key: "included" | "excluded" | "badges") => {
    setForm((prev) => ({ ...prev, [key]: [...prev[key], ""] }));
  };

  const removeArrayItem = (
    key: "included" | "excluded" | "badges",
    idx: number,
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== idx),
    }));
  };

  const updateArrayItem = (
    key: "included" | "excluded" | "badges",
    idx: number,
    value: string,
  ) => {
    setForm((prev) => {
      const arr = [...prev[key]];
      arr[idx] = value;
      return { ...prev, [key]: arr };
    });
  };

  const addItineraryDay = () => {
    const dayNum = form.itinerary.length + 1;
    setForm((prev) => ({
      ...prev,
      itinerary: [
        ...prev.itinerary,
        { day: `Day ${dayNum}`, title: "", description: "" },
      ],
    }));
  };

  const updateItinerary = (idx: number, field: string, value: string) => {
    setForm((prev) => {
      const arr = [...prev.itinerary];
      arr[idx] = { ...arr[idx], [field]: value };
      return { ...prev, itinerary: arr };
    });
  };

  const removeItinerary = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      itinerary: prev.itinerary.filter((_, i) => i !== idx),
    }));
  };

  const addBatch = () => {
    setForm((prev) => ({
      ...prev,
      batches: [
        ...prev.batches,
        { startDate: "", endDate: "", totalSeats: "10", pickupLocations: [{ city: "", time: "", locationName: "" }] },
      ],
    }));
  };

  const removeBatch = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      batches: prev.batches.filter((_, i) => i !== idx),
    }));
  };

  const updateBatch = (idx: number, field: string, value: string) => {
    setForm((prev) => {
      const arr = [...prev.batches];
      arr[idx] = { ...arr[idx], [field]: value };
      return { ...prev, batches: arr };
    });
  };

  const addPickup = (batchIdx: number) => {
    setForm((prev) => {
      const arr = [...prev.batches];
      arr[batchIdx] = {
        ...arr[batchIdx],
        pickupLocations: [...arr[batchIdx].pickupLocations, { city: "", time: "", locationName: "" }],
      };
      return { ...prev, batches: arr };
    });
  };

  const removePickup = (batchIdx: number, pickupIdx: number) => {
    setForm((prev) => {
      const arr = [...prev.batches];
      arr[batchIdx] = {
        ...arr[batchIdx],
        pickupLocations: arr[batchIdx].pickupLocations.filter((_, i) => i !== pickupIdx),
      };
      return { ...prev, batches: arr };
    });
  };

  const updatePickup = (batchIdx: number, pickupIdx: number, field: string, value: string) => {
    setForm((prev) => {
      const arr = [...prev.batches];
      const locs = [...arr[batchIdx].pickupLocations];
      locs[pickupIdx] = { ...locs[pickupIdx], [field]: value };
      arr[batchIdx] = { ...arr[batchIdx], pickupLocations: locs };
      return { ...prev, batches: arr };
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const body = {
        title: form.title,
        description: form.description,
        destination: form.destination,
        region: form.region,
        price: Number(form.price),
        duration: form.duration,
        coverImage: form.coverImage,
        maxGroupSize: Number(form.maxGroupSize),
        status: form.status,
        badges: form.badges.filter(Boolean),
        included: form.included.filter(Boolean),
        excluded: form.excluded.filter(Boolean),
        itinerary: form.itinerary.filter((d) => d.title && d.description),
        batches: form.batches.map((b) => ({
          startDate: b.startDate,
          endDate: b.endDate,
          totalSeats: Number(b.totalSeats),
          pickupLocations: b.pickupLocations.filter((p) => p.city && p.time && p.locationName),
        })).filter((b) => b.startDate && b.endDate && b.totalSeats > 0),
      };

      if (editId) {
        await api.put(`/tours/${editId}`, body);
        toast("success", "Tour updated", "Changes saved successfully.");
      } else {
        await api.post("/tours", body);
        toast("success", "Tour created", "New tour has been added.");
      }
      setShowCreate(false);
      setEditId(null);
      fetchTours();
    } catch (err: any) {
      toast("error", "Failed to save", err?.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/tours/${deleteId}`);
      setTours((prev) => prev.filter((t) => t._id !== deleteId));
      toast("success", "Tour deleted", "The tour has been removed.");
    } catch {
      toast("error", "Failed to delete tour");
    }
    setDeleteId(null);
  };

  const handleToggleStatus = async (id: string, current: string) => {
    try {
      const next = current === "active" ? "draft" : "active";
      await api.put(`/tours/${id}`, { status: next });
      setTours((prev) =>
        prev.map((t) => (t._id === id ? { ...t, status: next } : t)),
      );
      toast("info", `Tour ${next === "active" ? "activated" : "deactivated"}`);
    } catch {
      toast("error", "Failed to toggle status");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <GlassBadge variant="info" size="md">
            Management
          </GlassBadge>
          <h1 className="text-2xl md:text-3xl font-bold mt-2">Manage Tours</h1>
        </div>
        <GlassButton variant="primary" onClick={openCreate}>
          <Plus size={16} />
          Create Tour
        </GlassButton>
      </div>

      <GlassSearchInput
        value={search}
        onChange={(v) => { setSearch(v); setPage(0); }}
        label="Search tours"
        className="max-w-sm"
      />

      {loading ? (
        <GlassCard className="p-12 flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        </GlassCard>
      ) : (
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-glass text-muted text-xs uppercase tracking-wider">
                  <th className="text-left px-4 py-3 font-medium">Tour</th>
                  <th className="text-left px-4 py-3 font-medium hidden md:table-cell">
                    Duration
                  </th>
                  <th className="text-left px-4 py-3 font-medium hidden md:table-cell">
                    Price
                  </th>
                  <th className="text-left px-4 py-3 font-medium hidden lg:table-cell">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 font-medium hidden lg:table-cell">
                    Seats
                  </th>
                  <th className="text-right px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-muted"
                    >
                      No tours found. Create your first tour!
                    </td>
                  </tr>
                ) : (
                  paged.map((tour, i) => (
                    <motion.tr
                      key={tour._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-glass hover:bg-glass-light transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium text-primary">
                            {tour.title}
                          </p>
                          <p className="text-xs text-muted">
                            {tour.destination}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-secondary hidden md:table-cell">
                        {tour.duration}
                      </td>
                      <td className="px-4 py-3 text-secondary hidden md:table-cell">
                        PKR {tour.price?.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <div className="flex items-center gap-2">
                          <GlassBadge
                            variant={
                              tour.status === "active" ? "success" : "warning"
                            }
                            size="sm"
                          >
                            {tour.status}
                          </GlassBadge>
                          <GlassToggle
                            checked={tour.status === "active"}
                            onChange={() =>
                              handleToggleStatus(tour._id, tour.status)
                            }
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-secondary hidden lg:table-cell">
                        {tour.batches?.length ? (
                          <span>{tour.batches.reduce((s: number, b: any) => s + (b.totalSeats - b.bookedSeats), 0)} / {tour.batches.reduce((s: number, b: any) => s + b.totalSeats, 0)} seats</span>
                        ) : (
                          <span className="text-muted">No batches</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <GlassButton
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(tour)}
                            title="Edit"
                          >
                            <Edit3 size={14} />
                          </GlassButton>
                          <GlassButton
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewTour(tour)}
                            title="View details"
                          >
                            <Eye size={14} />
                          </GlassButton>
                          <GlassButton
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteId(tour._id)}
                            title="Delete"
                            className="hover:!bg-red-500/20 hover:!text-red-400"
                          >
                            <Trash2 size={14} />
                          </GlassButton>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-glass">
              <p className="text-xs text-muted">
                Page {page + 1} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <GlassButton
                  variant="ghost"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                >
                  <ChevronLeft size={16} />
                </GlassButton>
                {Array.from({ length: totalPages }, (_, i) => (
                  <GlassButton
                    key={i}
                    variant={i === page ? "primary" : "ghost"}
                    size="sm"
                    onClick={() => setPage(i)}
                    className="!w-7 !px-0"
                  >
                    {i + 1}
                  </GlassButton>
                ))}
                <GlassButton
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setPage((p) => Math.min(totalPages - 1, p + 1))
                  }
                  disabled={page === totalPages - 1}
                >
                  <ChevronRight size={16} />
                </GlassButton>
              </div>
            </div>
          )}
        </GlassCard>
      )}

      <GlassModal
        open={showCreate}
        onClose={() => {
          setShowCreate(false);
          setEditId(null);
        }}
        title={editId ? "Edit Tour" : "Create New Tour"}
        size="5xl"
        actions={
          <>
            <GlassButton
              variant="outline"
              onClick={() => {
                setShowCreate(false);
                setEditId(null);
              }}
            >
              Cancel
            </GlassButton>
            <GlassButton
              variant="primary"
              onClick={handleSave}
              loading={saving}
            >
              {editId ? "Save Changes" : "Create Tour"}
            </GlassButton>
          </>
        }
      >
        <div className="space-y-5 max-h-[55vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GlassInput
              label="Tour Title"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
            />
            <GlassInput
              label="Destination"
              value={form.destination}
              onChange={(e) => updateField("destination", e.target.value)}
            />
          </div>

          <GlassTextarea
            label="Description"
            value={form.description}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              updateField("description", e.target.value)
            }
            rows={3}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <GlassInput
              label="Duration (e.g. 7 Days)"
              value={form.duration}
              onChange={(e) => updateField("duration", e.target.value)}
            />
            <GlassInput
              label="Price (PKR)"
              type="number"
              value={form.price}
              onChange={(e) => updateField("price", e.target.value)}
            />
            <GlassInput
              label="Cover Image URL"
              value={form.coverImage}
              onChange={(e) => updateField("coverImage", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <GlassSelect
              label="Region"
              options={[
                { label: "Gilgit-Baltistan", value: "Gilgit-Baltistan" },
                { label: "Khyber Pakhtunkhwa", value: "Khyber Pakhtunkhwa" },
              ]}
              value={form.region}
              onChange={(v) => updateField("region", v)}
            />
            <GlassInput
              label="Max Group Size"
              type="number"
              value={form.maxGroupSize}
              onChange={(e) => updateField("maxGroupSize", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GlassSelect
              label="Status"
              options={[
                { label: "Active", value: "active" },
                { label: "Draft", value: "draft" },
              ]}
              value={form.status}
              onChange={(v) => updateField("status", v)}
            />
          </div>

          {/* Batches */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm text-secondary">Batches</label>
              <GlassButton variant="ghost" size="sm" onClick={addBatch}>
                <PlusCircle size={14} /> Add Batch
              </GlassButton>
            </div>
            {form.batches.map((batch, bi) => (
              <div key={bi} className="glass rounded-xl p-3 mb-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-primary">Batch {bi + 1}</span>
                  <GlassButton
                    variant="ghost"
                    size="sm"
                    onClick={() => removeBatch(bi)}
                    className="!text-muted hover:!text-red-400"
                  >
                    <X size={14} />
                  </GlassButton>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <GlassInput
                    label="Start Date"
                    type="date"
                    value={batch.startDate}
                    onChange={(e) => updateBatch(bi, "startDate", e.target.value)}
                  />
                  <GlassInput
                    label="End Date"
                    type="date"
                    value={batch.endDate}
                    onChange={(e) => updateBatch(bi, "endDate", e.target.value)}
                  />
                  <GlassInput
                    label="Total Seats"
                    type="number"
                    value={batch.totalSeats}
                    onChange={(e) => updateBatch(bi, "totalSeats", e.target.value)}
                  />
                </div>
                {/* Pickup Locations */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted">Pickup Locations</span>
                    <GlassButton variant="ghost" size="sm" onClick={() => addPickup(bi)}>
                      <PlusCircle size={12} /> Add Pickup
                    </GlassButton>
                  </div>
                  {batch.pickupLocations.map((loc, li) => (
                    <div key={li} className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2 items-end">
                      <GlassInput
                        label="City"
                        value={loc.city}
                        onChange={(e) => updatePickup(bi, li, "city", e.target.value)}
                      />
                      <GlassInput
                        label="Time"
                        type="time"
                        value={loc.time}
                        onChange={(e) => updatePickup(bi, li, "time", e.target.value)}
                      />
                      <div className="flex items-center gap-1">
                        <GlassInput
                          label="Location"
                          value={loc.locationName}
                          onChange={(e) => updatePickup(bi, li, "locationName", e.target.value)}
                          className="flex-1"
                        />
                        <GlassButton
                          variant="ghost"
                          size="sm"
                          onClick={() => removePickup(bi, li)}
                          className="!text-muted hover:!text-red-400 mt-5"
                        >
                          <X size={14} />
                        </GlassButton>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-sm text-secondary mb-1.5">
              Badges
            </label>
            {form.badges.map((b, i) => (
              <div key={i} className="flex items-center gap-2 mb-2">
                <GlassInput
                  value={b}
                  onChange={(e) => updateArrayItem("badges", i, e.target.value)}
                  className="flex-1"
                />
                <GlassButton
                  variant="ghost"
                  size="sm"
                  onClick={() => removeArrayItem("badges", i)}
                  className="!text-muted hover:!text-red-400"
                >
                  <X size={16} />
                </GlassButton>
              </div>
            ))}
            <GlassButton
              variant="ghost"
              size="sm"
              onClick={() => addArrayItem("badges")}
            >
              <PlusCircle size={14} /> Add Badge
            </GlassButton>
          </div>

          <div>
            <label className="block text-sm text-secondary mb-1.5">
              Included
            </label>
            {form.included.map((item, i) => (
              <div key={i} className="flex items-center gap-2 mb-2">
                <GlassInput
                  value={item}
                  onChange={(e) =>
                    updateArrayItem("included", i, e.target.value)
                  }
                  className="flex-1"
                />
                <GlassButton
                  variant="ghost"
                  size="sm"
                  onClick={() => removeArrayItem("included", i)}
                  className="!text-muted hover:!text-red-400"
                >
                  <X size={16} />
                </GlassButton>
              </div>
            ))}
            <GlassButton
              variant="ghost"
              size="sm"
              onClick={() => addArrayItem("included")}
            >
              <PlusCircle size={14} /> Add Included
            </GlassButton>
          </div>

          <div>
            <label className="block text-sm text-secondary mb-1.5">
              Excluded
            </label>
            {form.excluded.map((item, i) => (
              <div key={i} className="flex items-center gap-2 mb-2">
                <GlassInput
                  value={item}
                  onChange={(e) =>
                    updateArrayItem("excluded", i, e.target.value)
                  }
                  className="flex-1"
                />
                <GlassButton
                  variant="ghost"
                  size="sm"
                  onClick={() => removeArrayItem("excluded", i)}
                  className="!text-muted hover:!text-red-400"
                >
                  <X size={16} />
                </GlassButton>
              </div>
            ))}
            <GlassButton
              variant="ghost"
              size="sm"
              onClick={() => addArrayItem("excluded")}
            >
              <PlusCircle size={14} /> Add Excluded
            </GlassButton>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm text-secondary">Itinerary</label>
              <GlassButton variant="ghost" size="sm" onClick={addItineraryDay}>
                <PlusCircle size={14} /> Add Day
              </GlassButton>
            </div>
            {form.itinerary.map((day, i) => (
              <div key={i} className="glass rounded-xl p-3 mb-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-primary">
                    Day {i + 1}
                  </span>
                  {form.itinerary.length > 1 && (
                    <GlassButton
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItinerary(i)}
                      className="!text-muted hover:!text-red-400"
                    >
                      <X size={14} />
                    </GlassButton>
                  )}
                </div>
                <GlassInput
                  value={day.title}
                  onChange={(e) => updateItinerary(i, "title", e.target.value)}
                  label="Title"
                />
                <GlassTextarea
                  value={day.description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    updateItinerary(i, "description", e.target.value)
                  }
                  label="Description"
                  rows={2}
                  className="text-sm"
                />
              </div>
            ))}
          </div>
        </div>
      </GlassModal>

      <GlassModal
        open={viewTour !== null}
        onClose={() => setViewTour(null)}
        title={viewTour?.title || "Tour Details"}
        size="3xl"
      >
        {viewTour && (
          <div className="space-y-5">
            {viewTour.coverImage && (
              <img
                src={viewTour.coverImage}
                alt={viewTour.title}
                className="w-full h-48 object-cover rounded-xl"
              />
            )}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted text-xs">Destination</p>
                <p className="text-foreground font-medium">
                  {viewTour.destination}
                </p>
              </div>
              <div>
                <p className="text-muted text-xs">Region</p>
                <p className="text-foreground font-medium">
                  {viewTour.region}
                </p>
              </div>
              <div>
                <p className="text-muted text-xs">Duration</p>
                <p className="text-foreground font-medium">
                  {viewTour.duration}
                </p>
              </div>
              <div>
                <p className="text-muted text-xs">Price</p>
                <p className="text-foreground font-medium">
                  PKR {viewTour.price?.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-muted text-xs">Max Group Size</p>
                <p className="text-foreground font-medium">
                  {viewTour.maxGroupSize}
                </p>
              </div>
              <div className="md:col-span-2">
                <p className="text-muted text-xs">Batches</p>
                <div className="text-foreground text-sm space-y-1 mt-0.5">
                  {viewTour.batches?.length ? (
                    viewTour.batches.map((b: any, i: number) => (
                      <div key={i} className="text-xs">
                        {i + 1}. {b.startDate?.slice(0, 10)} - {b.endDate?.slice(0, 10)} &middot; {b.bookedSeats}/{b.totalSeats} seats
                        {b.status !== "Upcoming" && <span className="text-muted ml-1">({b.status})</span>}
                      </div>
                    ))
                  ) : (
                    <span className="text-muted text-xs">None</span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-muted text-xs">Status</p>
                <GlassBadge
                  variant={
                    viewTour.status === "active" ? "success" : "warning"
                  }
                  size="sm"
                >
                  {viewTour.status}
                </GlassBadge>
              </div>
              <div>
                <p className="text-muted text-xs">Created</p>
                <p className="text-foreground font-medium">
                  {new Date(viewTour.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div>
              <p className="text-muted text-xs mb-1">Description</p>
              <p className="text-foreground text-sm leading-relaxed">
                {viewTour.description}
              </p>
            </div>

            {viewTour.badges?.length > 0 && (
              <div>
                <p className="text-muted text-xs mb-1.5">Badges</p>
                <div className="flex flex-wrap gap-1.5">
                  {viewTour.badges.map((b: string, i: number) => (
                    <GlassBadge key={i} size="sm">
                      {b}
                    </GlassBadge>
                  ))}
                </div>
              </div>
            )}

            {viewTour.included?.length > 0 && (
              <div>
                <p className="text-muted text-xs mb-1.5">Included</p>
                <ul className="list-disc list-inside text-sm text-foreground space-y-0.5">
                  {viewTour.included.map((item: string, i: number) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {viewTour.excluded?.length > 0 && (
              <div>
                <p className="text-muted text-xs mb-1.5">Excluded</p>
                <ul className="list-disc list-inside text-sm text-foreground space-y-0.5">
                  {viewTour.excluded.map((item: string, i: number) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {viewTour.itinerary?.length > 0 && (
              <div>
                <p className="text-muted text-xs mb-1.5">Itinerary</p>
                <div className="space-y-2">
                  {viewTour.itinerary.map(
                    (day: any, i: number) => (
                      <div
                        key={i}
                        className="glass rounded-xl p-3 text-sm"
                      >
                        <p className="text-indigo-300 font-medium text-xs mb-0.5">
                          {day.day}
                        </p>
                        <p className="text-foreground font-medium">
                          {day.title}
                        </p>
                        <p className="text-muted text-xs mt-0.5">
                          {day.description}
                        </p>
                      </div>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </GlassModal>

      <GlassConfirmDialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Tour?"
        message="This action cannot be undone. All associated bookings will also be affected."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
