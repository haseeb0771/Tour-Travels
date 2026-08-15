"use client";

import { useState, useEffect, useCallback } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Plus, Edit3, Trash2, X, GripVertical, Check } from "lucide-react";
import GlassCard from "@/components/ui/glass-card";
import GlassBadge from "@/components/ui/glass-badge";
import GlassButton from "@/components/ui/glass-button";
import GlassInput, { GlassTextarea } from "@/components/ui/glass-input";
import GlassSelect from "@/components/ui/glass-select";
import GlassSearchInput from "@/components/ui/glass-search-input";
import GlassToggle from "@/components/ui/glass-toggle";
import GlassModal, { GlassConfirmDialog } from "@/components/ui/glass-modal";
import { useToast } from "@/components/ui/glass-toaster";
import api from "@/lib/api";

interface SortableRowProps {
  item: any;
  i: number;
  onEdit: (item: any) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, current: string) => void;
}

function SortableCarouselRow({
  item,
  i,
  onEdit,
  onDelete,
  onToggleStatus,
}: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className="border-b border-glass hover:bg-glass-light transition-colors"
    >
      <td className="px-2 py-3 w-10">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-muted hover:text-primary transition-colors"
          title="Drag to reorder"
        >
          <GripVertical size={16} />
        </button>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-glass-light">
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
          <p className="font-medium text-primary">{item.title}</p>
        </div>
      </td>
      <td className="px-4 py-3 text-secondary hidden md:table-cell max-w-[200px] truncate">
        {item.subtitle || "—"}
      </td>
      <td className="px-4 py-3 hidden lg:table-cell">
        <div className="flex items-center gap-2">
          <GlassBadge
            variant={item.status === "active" ? "success" : "warning"}
            size="sm"
          >
            {item.status}
          </GlassBadge>
          <GlassToggle
            checked={item.status === "active"}
            onChange={() => onToggleStatus(item._id, item.status)}
          />
        </div>
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-1">
          <GlassButton
            variant="ghost"
            size="sm"
            onClick={() => onEdit(item)}
            title="Edit"
          >
            <Edit3 size={14} />
          </GlassButton>
          <GlassButton
            variant="ghost"
            size="sm"
            onClick={() => onDelete(item._id)}
            title="Delete"
            className="hover:!bg-red-500/20 hover:!text-red-400"
          >
            <Trash2 size={14} />
          </GlassButton>
        </div>
      </td>
    </tr>
  );
}

interface CarouselForm {
  title: string;
  image: string;
  subtitle: string;
  description: string;
  rating: string;
  location: string;
  link: string;
  order: string;
  status: string;
}

const emptyForm: CarouselForm = {
  title: "",
  image: "",
  subtitle: "",
  description: "",
  rating: "0",
  location: "",
  link: "",
  order: "0",
  status: "active",
};

export default function AdminCarouselsPage() {
  const { toast } = useToast();
  const [carousels, setCarousels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<CarouselForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [orderDirty, setOrderDirty] = useState(false);
  const [orderSaving, setOrderSaving] = useState(false);

  const fetchCarousels = async () => {
    try {
      setLoading(true);
      const data = await api.get<{ success: boolean; carousels: any[] }>(
        "/carousels",
      );
      setCarousels(data.carousels);
      setOrderDirty(false);
    } catch {
      toast("error", "Failed to load carousels");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCarousels();
  }, []);

  const filtered = carousels.filter(
    (c) =>
      c.title?.toLowerCase().includes(search.toLowerCase()) ||
      c.subtitle?.toLowerCase().includes(search.toLowerCase()),
  );

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm);
    setShowCreate(true);
  };

  const openEdit = (item: any) => {
    setEditId(item._id);
    setForm({
      title: item.title || "",
      image: item.image || "",
      subtitle: item.subtitle || "",
      description: item.description || "",
      rating: item.rating?.toString() || "0",
      location: item.location || "",
      link: item.link || "",
      order: item.order?.toString() || "0",
      status: item.status || "active",
    });
    setShowCreate(true);
  };

  const updateField = (key: keyof CarouselForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const body = {
        title: form.title,
        image: form.image,
        subtitle: form.subtitle,
        description: form.description,
        rating: Number(form.rating),
        location: form.location,
        link: form.link,
        order: Number(form.order),
        status: form.status,
      };

      if (editId) {
        await api.put(`/carousels/${editId}`, body);
        toast("success", "Carousel updated", "Changes saved successfully.");
      } else {
        await api.post("/carousels", body);
        toast("success", "Carousel created", "New carousel has been added.");
      }
      setShowCreate(false);
      setEditId(null);
      fetchCarousels();
    } catch (err: any) {
      toast("error", "Failed to save", err?.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/carousels/${deleteId}`);
      setCarousels((prev) => prev.filter((c) => c._id !== deleteId));
      toast("success", "Carousel deleted", "The carousel has been removed.");
    } catch {
      toast("error", "Failed to delete carousel");
    }
    setDeleteId(null);
  };

  const handleToggleStatus = async (id: string, current: string) => {
    try {
      const next = current === "active" ? "inactive" : "active";
      await api.put(`/carousels/${id}`, { status: next });
      setCarousels((prev) =>
        prev.map((c) => (c._id === id ? { ...c, status: next } : c)),
      );
      toast(
        "success",
        `Carousel ${next === "active" ? "activated" : "deactivated"}`,
      );
    } catch {
      toast("error", "Failed to toggle status");
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const ids = filtered.map((c) => c._id);
      const oldIdx = ids.indexOf(active.id as string);
      const newIdx = ids.indexOf(over.id as string);
      const reordered = arrayMove(filtered, oldIdx, newIdx);
      const reorderedIds = reordered.map((c) => c._id);

      setCarousels((prev) => {
        const sorted = [...prev].sort(
          (a, b) => reorderedIds.indexOf(a._id) - reorderedIds.indexOf(b._id),
        );
        return sorted.map((item, idx) => ({ ...item, order: idx }));
      });

      setOrderDirty(true);
    },
    [filtered],
  );

  const handleSaveOrder = async () => {
    setOrderSaving(true);
    try {
      const orders = carousels.map((c, i) => ({ _id: c._id, order: i }));
      await api.post("/carousels/reorder", { orders });
      setOrderDirty(false);
      toast("success", "Order saved", "Carousel order has been updated.");
    } catch {
      toast("error", "Failed to save order");
      fetchCarousels();
    } finally {
      setOrderSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <GlassBadge variant="info" size="md">
            Management
          </GlassBadge>
          <h1 className="text-2xl md:text-3xl font-bold mt-2">
            Manage Carousels
          </h1>
        </div>
        <GlassButton variant="primary" onClick={openCreate}>
          <Plus size={16} />
          Create Carousel
        </GlassButton>
      </div>

      <div className="flex items-end gap-3">
        <GlassSearchInput
          value={search}
          onChange={(v) => setSearch(v)}
          label="Search carousels"
          className="max-w-sm"
        />
        {orderDirty && (
          <GlassButton
            variant="primary"
            onClick={handleSaveOrder}
            loading={orderSaving}
          >
            <Check size={16} />
            Save Order
          </GlassButton>
        )}
      </div>

      {loading ? (
        <GlassCard className="p-12 flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        </GlassCard>
      ) : (
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={filtered.map((c) => c._id)}
                strategy={verticalListSortingStrategy}
              >
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-glass text-muted text-xs uppercase tracking-wider">
                      <th className="px-2 py-3 w-10"></th>
                      <th className="text-left px-4 py-3 font-medium">Title</th>
                      <th className="text-left px-4 py-3 font-medium hidden md:table-cell">
                        Subtitle
                      </th>
                      <th className="text-left px-4 py-3 font-medium hidden lg:table-cell">
                        Status
                      </th>
                      <th className="text-right px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-12 text-center text-muted"
                        >
                          No carousels found. Create your first carousel!
                        </td>
                      </tr>
                    ) : (
                      filtered.map((item, i) => (
                        <SortableCarouselRow
                          key={item._id}
                          item={item}
                          i={i}
                          onEdit={openEdit}
                          onDelete={setDeleteId}
                          onToggleStatus={handleToggleStatus}
                        />
                      ))
                    )}
                  </tbody>
                </table>
              </SortableContext>
            </DndContext>
          </div>
        </GlassCard>
      )}

      <GlassModal
        open={showCreate}
        onClose={() => {
          setShowCreate(false);
          setEditId(null);
        }}
        title={editId ? "Edit Carousel" : "Create New Carousel"}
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
              {editId ? "Save Changes" : "Create Carousel"}
            </GlassButton>
          </>
        }
      >
        <div className="space-y-5 max-h-[55vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GlassInput
              label="Title"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
            />
            <GlassInput
              label="Image URL"
              value={form.image}
              onChange={(e) => updateField("image", e.target.value)}
            />
          </div>

          <GlassTextarea
            label="Subtitle"
            value={form.subtitle}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              updateField("subtitle", e.target.value)
            }
            rows={2}
          />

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
              label="Rating (0–5)"
              type="number"
              min={0}
              max={5}
              step={0.1}
              value={form.rating}
              onChange={(e) => updateField("rating", e.target.value)}
            />
            <GlassSelect
              label="Area / Location"
              options={[
                { label: "Select location", value: "" },
                { label: "Gilgit-Baltistan", value: "Gilgit-Baltistan" },
                { label: "Khyber Pakhtunkhwa", value: "Khyber Pakhtunkhwa" },
              ]}
              value={form.location}
              onChange={(v) => updateField("location", v)}
            />
            <GlassInput
              label="Link (optional)"
              value={form.link}
              onChange={(e) => updateField("link", e.target.value)}
            />
          </div>


        </div>
      </GlassModal>

      <GlassConfirmDialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Carousel?"
        message="This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
