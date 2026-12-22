import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { getFriendlyFirebaseError } from '../../lib/firebase';
import {
  LIMITS,
  createCategory,
  deleteCategoryIfEmpty,
  moveCategoryItemsAndDelete,
  reorderCategories,
  toggleCategoryActive,
  updateCategoryLabel,
  type FirestoreCategory,
  type FirestoreMenuItem,
} from '../../lib/menuService';

interface CategoryManagerProps {
  categories: FirestoreCategory[];
  items: FirestoreMenuItem[];
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

export function CategoryManager({
  categories,
  items,
  onNotify,
}: CategoryManagerProps) {
  const [newLabel, setNewLabel] = useState('');
  const [adding, setAdding] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<FirestoreCategory | null>(null);
  const [moveTargetId, setMoveTargetId] = useState<string>('');
  const [deleting, setDeleting] = useState(false);

  const countItems = (catId: string) =>
    items.filter((i) => i.category === catId).length;

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newLabel.trim();
    if (!trimmed) {
      onNotify('Lütfen bir kategori adı girin.', 'error');
      return;
    }
    setAdding(true);
    try {
      await createCategory({
        label: trimmed,
        order: categories.length,
        existingIds: categories.map((c) => c.id),
      });
      setNewLabel('');
      onNotify(`"${trimmed}" kategorisi oluşturuldu.`);
    } catch (err) {
      onNotify(getFriendlyFirebaseError(err), 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleSaveRename = async (id: string) => {
    const trimmed = editingLabel.trim();
    if (!trimmed) {
      onNotify('Kategori adı boş olamaz.', 'error');
      return;
    }
    setBusyId(id);
    try {
      await updateCategoryLabel(id, trimmed);
      setEditingId(null);
      onNotify('Kategori adı güncellendi.');
    } catch (err) {
      onNotify(getFriendlyFirebaseError(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (cat: FirestoreCategory) => {
    setBusyId(cat.id);
    try {
      await toggleCategoryActive(cat.id, !cat.isActive);
      onNotify(
        `"${cat.label}" ${!cat.isActive ? 'aktif edildi' : 'pasife alındı'}.`
      );
    } catch (err) {
      onNotify(getFriendlyFirebaseError(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveOrder = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= categories.length) return;

    const next = [...categories];
    const temp = next[index];
    next[index] = next[targetIdx];
    next[targetIdx] = temp;

    setBusyId(temp.id);
    try {
      await reorderCategories(next.map((c, idx) => ({ id: c.id, order: idx })));
      onNotify('Kategori sıralaması güncellendi.');
    } catch (err) {
      onNotify(getFriendlyFirebaseError(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const openDeleteDialog = (cat: FirestoreCategory) => {
    const otherCats = categories.filter((c) => c.id !== cat.id);
    setMoveTargetId(otherCats[0]?.id ?? '');
    setDeleteTarget(cat);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const itemCount = countItems(deleteTarget.id);
    setDeleting(true);
    try {
      if (itemCount > 0) {
        if (!moveTargetId) {
          onNotify(
            'Ürünleri taşıyacak başka bir kategori olmadığı için bu kategori silinemez.',
            'error'
          );
          return;
        }
        const moved = await moveCategoryItemsAndDelete(
          deleteTarget.id,
          moveTargetId
        );
        const destLabel =
          categories.find((c) => c.id === moveTargetId)?.label ?? 'seçili kategori';
        onNotify(
          `${moved} ürün "${destLabel}" kategorisine taşındı ve "${deleteTarget.label}" silindi.`
        );
      } else {
        await deleteCategoryIfEmpty(deleteTarget.id);
        onNotify(`"${deleteTarget.label}" kategorisi silindi.`);
      }
      setDeleteTarget(null);
    } catch (err) {
      onNotify(
        err instanceof Error && err.message.includes('taşıyın')
          ? err.message
          : getFriendlyFirebaseError(err),
        'error'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Category Card */}
      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-[#DFD6C5] bg-white p-5 shadow-xs"
      >
        <h2 className="font-display text-lg font-bold text-[#171512]">
          Yeni Kategori Oluştur
        </h2>
        <p className="mt-1 text-xs text-[#595247]">
          Eklediğiniz kategoriler ana sitedeki menü sekmelerinde anında görünür.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            maxLength={LIMITS.CATEGORY_LABEL_MAX}
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Örn: Kahvaltılıklar veya Özel Menüler"
            className="min-h-[46px] flex-1 rounded-md border border-[#DFD6C5] bg-[#FAF7F0] px-4 text-sm text-[#171512] focus:border-[#8A6500] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={adding}
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-md bg-[#12110F] px-6 py-2.5 text-sm font-bold text-[#F2C21A] transition-colors hover:bg-[#26231E] disabled:opacity-60"
          >
            {adding ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Kategori Ekle</span>
          </button>
        </div>
      </form>

      {/* Categories List */}
      <div className="rounded-xl border border-[#DFD6C5] bg-white shadow-xs">
        <div className="border-b border-[#DFD6C5] px-5 py-4">
          <h3 className="font-display text-base font-bold text-[#171512]">
            Mevcut Kategoriler ({categories.length})
          </h3>
          <p className="mt-0.5 text-xs text-[#595247]">
            Yukarı/aşağı oklarla sıralamayı değiştirebilir, aktif/pasif yapabilir
            veya güvenli şekilde silebilirsiniz.
          </p>
        </div>

        {categories.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#595247]">
            Henüz kategori bulunmuyor.
          </div>
        ) : (
          <ul className="divide-y divide-[#DFD6C5]">
            {categories.map((cat, idx) => {
              const count = countItems(cat.id);
              const isEditing = editingId === cat.id;
              const isBusy = busyId === cat.id;

              return (
                <li
                  key={cat.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F2ECE0] text-xs font-bold tabular-nums text-[#595247]">
                      {idx + 1}
                    </span>

                    {isEditing ? (
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <input
                          type="text"
                          autoFocus
                          maxLength={LIMITS.CATEGORY_LABEL_MAX}
                          value={editingLabel}
                          onChange={(e) => setEditingLabel(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') void handleSaveRename(cat.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className="min-h-[38px] min-w-0 flex-1 rounded-md border border-[#8A6500] bg-white px-3 text-sm text-[#171512] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleSaveRename(cat.id)}
                          aria-label="Kaydet"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#12110F] text-[#F2C21A] hover:bg-[#26231E]"
                        >
                          <Check className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="İptal"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#DFD6C5] text-[#595247] hover:bg-[#F2ECE0]"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate font-semibold text-[#171512]">
                            {cat.label}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                              cat.isActive
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-stone-200 text-stone-700'
                            }`}
                          >
                            {cat.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs tabular-nums text-[#595247]">
                          {count} ürün
                        </p>
                      </div>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                      <button
                        type="button"
                        disabled={isBusy || idx === 0}
                        onClick={() => void handleMoveOrder(idx, -1)}
                        aria-label={`${cat.label} yukarı taşı`}
                        className="flex h-9 w-9 items-center justify-center rounded-md border border-[#DFD6C5] bg-white text-[#171512] transition-colors hover:border-[#8A6500] disabled:opacity-35"
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy || idx === categories.length - 1}
                        onClick={() => void handleMoveOrder(idx, 1)}
                        aria-label={`${cat.label} aşağı taşı`}
                        className="flex h-9 w-9 items-center justify-center rounded-md border border-[#DFD6C5] bg-white text-[#171512] transition-colors hover:border-[#8A6500] disabled:opacity-35"
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setEditingId(cat.id);
                          setEditingLabel(cat.label);
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFD6C5] bg-white px-3 text-xs font-semibold text-[#171512] transition-colors hover:border-[#8A6500]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Düzenle</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleActive(cat)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFD6C5] bg-white px-3 text-xs font-semibold text-[#171512] transition-colors hover:border-[#8A6500]"
                      >
                        {cat.isActive ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Pasif Yap</span>
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Aktif Et</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => openDeleteDialog(cat)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sil</span>
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Safe Delete / Migration Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-cat-title"
        >
          <button
            type="button"
            onClick={() => !deleting && setDeleteTarget(null)}
            aria-label="Kapat"
            className="absolute inset-0 bg-[#12110F]/75 backdrop-blur-sm"
          />

          <div className="relative z-10 w-full max-w-md rounded-xl bg-white p-6 text-[#171512] shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="delete-cat-title"
                  className="font-display text-lg font-bold"
                >
                  Kategoriyi Sil: {deleteTarget.label}
                </h3>
                {countItems(deleteTarget.id) > 0 ? (
                  <>
                    <p className="mt-2 text-sm leading-relaxed text-[#595247]">
                      Bu kategoride{' '}
                      <strong className="text-[#171512]">
                        {countItems(deleteTarget.id)} ürün
                      </strong>{' '}
                      bulunuyor. Ürünlerin yanlışlıkla silinmesini önlemek için
                      önce hangi kategoriye taşınacağını seçin.
                    </p>
                    {categories.filter((c) => c.id !== deleteTarget.id).length >
                    0 ? (
                      <div className="mt-4">
                        <label
                          htmlFor="move-target-category"
                          className="block text-xs font-bold text-[#171512]"
                        >
                          Ürünlerin Taşınacağı Kategori
                        </label>
                        <select
                          id="move-target-category"
                          value={moveTargetId}
                          onChange={(e) => setMoveTargetId(e.target.value)}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#DFD6C5] bg-[#FAF7F0] px-3 text-sm"
                        >
                          {categories
                            .filter((c) => c.id !== deleteTarget.id)
                            .map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                        </select>
                      </div>
                    ) : (
                      <p className="mt-3 rounded-md bg-red-50 p-3 text-xs font-medium text-red-800">
                        Başka kategori bulunmadığı için önce yeni bir kategori
                        oluşturmanız gerekiyor.
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mt-2 text-sm text-[#595247]">
                    Bu kategori boş olduğu için güvenle silinebilir. Devam etmek
                    istiyor musunuz?
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="min-h-[42px] rounded-md border border-[#DFD6C5] bg-white px-4 text-sm font-semibold text-[#171512] hover:bg-[#F2ECE0]"
              >
                Vazgeç
              </button>
              <button
                type="button"
                disabled={
                  deleting ||
                  (countItems(deleteTarget.id) > 0 && !moveTargetId)
                }
                onClick={() => void handleConfirmDelete()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-red-700 px-4 text-sm font-bold text-white hover:bg-red-800 disabled:opacity-50"
              >
                {deleting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {countItems(deleteTarget.id) > 0
                    ? 'Taşı ve Sil'
                    : 'Evet, Sil'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
