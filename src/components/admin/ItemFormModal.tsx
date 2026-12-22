import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { MenuVariant } from '../../data/restaurant';
import { getFriendlyFirebaseError, sanitizeImageUrl } from '../../lib/firebase';
import {
  formatFileSize,
  optimizeImageFile,
  uploadMenuImage,
  validateImageFile,
} from '../../lib/imageUpload';
import {
  LIMITS,
  saveMenuItem,
  validateNumericPrice,
  type FirestoreCategory,
  type FirestoreMenuItem,
} from '../../lib/menuService';

interface ItemFormModalProps {
  isOpen: boolean;
  editingItem: FirestoreMenuItem | null;
  categories: FirestoreCategory[];
  existingIds: string[];
  defaultCategoryId?: string;
  onClose: () => void;
  onSaved: (message: string) => void;
}

interface VariantDraft {
  id: string;
  label: string;
  price: string;
  image: string;
}

export function ItemFormModal({
  isOpen,
  editingItem,
  categories,
  existingIds,
  defaultCategoryId,
  onClose,
  onSaved,
}: ItemFormModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [priceStr, setPriceStr] = useState('');
  const [portion, setPortion] = useState('1 Porsiyon');
  const [description, setDescription] = useState('');
  const [details, setDetails] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [stoneOven, setStoneOven] = useState(false);
  const [spiceNote, setSpiceNote] = useState<'Acısız' | 'Orta Acılı' | 'Acılı' | ''>('');
  const [orderStr, setOrderStr] = useState('0');
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [compressionNote, setCompressionNote] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [variants, setVariants] = useState<VariantDraft[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setError(null);
    setPendingFile(null);
    setUploadProgress(null);
    setCompressionNote(null);

    if (editingItem) {
      setName(editingItem.name);
      setCategory(editingItem.category);
      setPriceStr(String(editingItem.price));
      setPortion(editingItem.portion || '1 Porsiyon');
      setDescription(editingItem.description || '');
      setDetails(editingItem.details || '');
      setIsActive(editingItem.isActive);
      setStoneOven(Boolean(editingItem.stoneOven));
      setSpiceNote(editingItem.spiceNote ?? '');
      setOrderStr(String(editingItem.order ?? 0));
      setExistingImageUrl(editingItem.image ?? '');
      setPreviewUrl(editingItem.image ?? '');
      setVariants(
        (editingItem.variants ?? []).map((v) => ({
          id: v.id,
          label: v.label,
          price: String(v.price),
          image: v.image ?? '',
        }))
      );
    } else {
      const initialCat =
        (defaultCategoryId && categories.some((c) => c.id === defaultCategoryId)
          ? defaultCategoryId
          : categories[0]?.id) ?? '';
      setName('');
      setCategory(initialCat);
      setPriceStr('');
      setPortion('1 Porsiyon');
      setDescription('');
      setDetails('');
      setIsActive(true);
      setStoneOven(false);
      setSpiceNote('');
      setOrderStr('0');
      setExistingImageUrl('');
      setPreviewUrl('');
      setVariants([]);
    }
  }, [categories, defaultCategoryId, editingItem, isOpen]);

  // Object URL temizliği
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, submitting]);

  if (!isOpen) return null;

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    const blobUrl = URL.createObjectURL(file);
    setPendingFile(file);
    setPreviewUrl(blobUrl);

    try {
      const info = await optimizeImageFile(file);
      const savedPct = Math.max(
        0,
        Math.round((1 - info.optimizedSize / info.originalSize) * 100)
      );
      setCompressionNote(
        `Optimize önizleme: ${info.width}×${info.height}px · ${formatFileSize(
          info.originalSize
        )} → ${formatFileSize(info.optimizedSize)}${
          savedPct > 0 ? ` (%${savedPct} daha hafif)` : ''
        }`
      );
    } catch (err) {
      setCompressionNote(null);
      setPendingFile(null);
      setPreviewUrl(existingImageUrl);
      setError(err instanceof Error ? err.message : 'Görsel okunamadı.');
    }
  };

  const handleRemoveImage = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPendingFile(null);
    setPreviewUrl('');
    setExistingImageUrl('');
    setCompressionNote(null);
  };

  const handleAddVariant = () => {
    if (variants.length >= LIMITS.VARIANTS_MAX) return;
    setVariants((prev) => [
      ...prev,
      { id: `secenek-${Date.now()}-${prev.length}`, label: '', price: '', image: '' },
    ]);
  };

  const handleVariantChange = (
    idx: number,
    field: keyof VariantDraft,
    value: string
  ) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v))
    );
  };

  const handleRemoveVariant = (idx: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Lütfen ürün adını girin.');
      return;
    }
    if (!category) {
      setError('Lütfen bir kategori seçin.');
      return;
    }

    const parsedPrice = Number(priceStr.replace(',', '.'));
    const priceErr = validateNumericPrice(parsedPrice);
    if (priceErr) {
      setError(priceErr);
      return;
    }

    const parsedOrder = Number(orderStr);
    const safeOrder = Number.isFinite(parsedOrder) && parsedOrder >= 0 ? parsedOrder : 0;

    const preparedVariants: MenuVariant[] = [];
    for (const v of variants) {
      const label = v.label.trim();
      if (!label) {
        setError('Eklenen seçeneklerin hepsinde ad alanı dolu olmalıdır.');
        return;
      }
      const vPrice = Number(v.price.replace(',', '.'));
      const vErr = validateNumericPrice(vPrice);
      if (vErr) {
        setError(`"${label}" seçeneği için geçerli bir fiyat girin.`);
        return;
      }
      const cleanImg = sanitizeImageUrl(v.image);
      preparedVariants.push({
        id: v.id,
        label,
        price: vPrice,
        ...(cleanImg ? { image: cleanImg } : {}),
      });
    }

    setSubmitting(true);
    try {
      let finalImageUrl = sanitizeImageUrl(existingImageUrl);

      if (pendingFile) {
        setUploadProgress(5);
        const { url } = await uploadMenuImage(
          pendingFile,
          editingItem?.id || trimmedName,
          (percent) => setUploadProgress(percent)
        );
        finalImageUrl = url;
      }

      await saveMenuItem(
        {
          id: editingItem?.id,
          name: trimmedName,
          category,
          description,
          details,
          portion,
          price: parsedPrice,
          isActive,
          order: safeOrder,
          image: finalImageUrl,
          imageAlt: editingItem?.imageAlt ?? trimmedName,
          spiceNote,
          stoneOven,
          variants: preparedVariants,
        },
        existingIds,
        editingItem
      );

      onSaved(
        editingItem
          ? `"${trimmedName}" güncellendi ve menüye yansıtıldı.`
          : `"${trimmedName}" menüye eklendi.`
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error &&
          (err.message.includes('formatında') ||
            err.message.includes('boyutu') ||
            err.message.includes('geçerli') ||
            err.message.includes('seçenek') ||
            err.message.includes('boş'))
          ? err.message
          : getFriendlyFirebaseError(err)
      );
    } finally {
      setSubmitting(false);
      setUploadProgress(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-form-title"
    >
      <button
        type="button"
        onClick={() => !submitting && onClose()}
        aria-label="Formu kapat"
        className="absolute inset-0 bg-[#12110F]/75 backdrop-blur-sm"
      />

      <div className="relative z-10 flex max-h-[94svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-[#FAF7F0] text-[#171512] shadow-2xl sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DFD6C5] bg-white px-5 py-4 sm:px-6">
          <h2 id="item-form-title" className="font-display text-lg font-bold sm:text-xl">
            {editingItem ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Kapat"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#595247] transition-colors hover:bg-[#F2ECE0] hover:text-[#12110F] disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
            >
              {error}
            </div>
          )}

          {/* Photo upload & preview */}
          <div className="rounded-xl border border-[#DFD6C5] bg-white p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative flex h-32 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F2ECE0] sm:h-28 sm:w-36">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Ürün önizlemesi"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-[#7A7266]">
                    <ImagePlus className="h-7 w-7" aria-hidden="true" />
                    <span className="text-[11px] font-medium">Görsel Yok</span>
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#171512]">Ürün Fotoğrafı</p>
                <p className="mt-1 text-xs leading-relaxed text-[#595247]">
                  JPG, PNG veya WEBP (en fazla 10 MB). Yüklemeden önce otomatik
                  boyutlandırılır ve WebP olarak optimize edilir.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#12110F] px-3.5 py-2 text-xs font-bold text-[#F2C21A] transition-colors hover:bg-[#26231E] disabled:opacity-50"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>{previewUrl ? 'Fotoğrafı Değiştir' : 'Fotoğraf Yükle'}</span>
                  </button>

                  {previewUrl && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleRemoveImage}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#DFD6C5] bg-white px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:border-red-300 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Kaldır</span>
                    </button>
                  )}
                </div>

                {compressionNote && (
                  <p className="mt-2 text-xs font-medium text-emerald-700">
                    {compressionNote}
                  </p>
                )}

                {uploadProgress !== null && (
                  <div className="mt-2.5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F2ECE0]">
                      <div
                        className="h-full bg-[#F2C21A] transition-all duration-150"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs tabular-nums text-[#595247]">
                      Yükleniyor: %{uploadProgress}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Core Fields */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="item-name" className="block text-xs font-bold text-[#171512]">
                Ürün Adı *
              </label>
              <input
                id="item-name"
                type="text"
                required
                maxLength={LIMITS.ITEM_NAME_MAX}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Örn: Kilis Tava"
                className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#DFD6C5] bg-white px-3.5 text-sm text-[#171512] focus:border-[#8A6500] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="item-category" className="block text-xs font-bold text-[#171512]">
                Kategori *
              </label>
              <select
                id="item-category"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#DFD6C5] bg-white px-3 text-sm text-[#171512] focus:border-[#8A6500] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                    {!cat.isActive ? ' (Pasif)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="item-price" className="block text-xs font-bold text-[#171512]">
                Fiyat (₺) *
              </label>
              <input
                id="item-price"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                max={LIMITS.PRICE_MAX}
                required
                value={priceStr}
                onChange={(e) => setPriceStr(e.target.value)}
                placeholder="Örn: 390"
                className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#DFD6C5] bg-white px-3.5 text-sm tabular-nums text-[#171512] focus:border-[#8A6500] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="item-portion" className="block text-xs font-bold text-[#171512]">
                Porsiyon Bilgisi
              </label>
              <input
                id="item-portion"
                type="text"
                maxLength={LIMITS.PORTION_MAX}
                value={portion}
                onChange={(e) => setPortion(e.target.value)}
                placeholder="Örn: 1 Porsiyon"
                className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#DFD6C5] bg-white px-3.5 text-sm text-[#171512] focus:border-[#8A6500] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="item-order" className="block text-xs font-bold text-[#171512]">
                Sıralama
              </label>
              <input
                id="item-order"
                type="number"
                inputMode="numeric"
                min="0"
                max="10000"
                value={orderStr}
                onChange={(e) => setOrderStr(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#DFD6C5] bg-white px-3.5 text-sm tabular-nums text-[#171512] focus:border-[#8A6500] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="item-desc" className="block text-xs font-bold text-[#171512]">
                Kısa Açıklama
              </label>
              <textarea
                id="item-desc"
                rows={2}
                maxLength={LIMITS.DESCRIPTION_MAX}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Menü kartında görünecek kısa açıklama..."
                className="mt-1.5 w-full rounded-md border border-[#DFD6C5] bg-white p-3 text-sm text-[#171512] focus:border-[#8A6500] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="item-details" className="block text-xs font-bold text-[#171512]">
                Detaylı Açıklama (İsteğe Bağlı)
              </label>
              <textarea
                id="item-details"
                rows={2}
                maxLength={LIMITS.DETAILS_MAX}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Ürün detay penceresinde gösterilecek içerik bilgisi..."
                className="mt-1.5 w-full rounded-md border border-[#DFD6C5] bg-white p-3 text-sm text-[#171512] focus:border-[#8A6500] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="item-spice" className="block text-xs font-bold text-[#171512]">
                Acılık Derecesi
              </label>
              <select
                id="item-spice"
                value={spiceNote}
                onChange={(e) =>
                  setSpiceNote(e.target.value as 'Acısız' | 'Orta Acılı' | 'Acılı' | '')
                }
                className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#DFD6C5] bg-white px-3 text-sm text-[#171512] focus:border-[#8A6500] focus:outline-none"
              >
                <option value="">Belirtilmesin</option>
                <option value="Acısız">Acısız</option>
                <option value="Orta Acılı">Orta Acılı</option>
                <option value="Acılı">Acılı</option>
              </select>
            </div>

            <div className="flex flex-col justify-end gap-2.5 pb-1">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#171512]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#12110F]"
                />
                <span>Menüde Aktif (Ziyaretçilere Göster)</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#595247]">
                <input
                  type="checkbox"
                  checked={stoneOven}
                  onChange={(e) => setStoneOven(e.target.checked)}
                  className="h-4 w-4 accent-[#12110F]"
                />
                <span>Taş Fırın Ürünü</span>
              </label>
            </div>
          </div>

          {/* Optional Variants Editor */}
          <div className="mt-6 rounded-xl border border-[#DFD6C5] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-[#171512]">
                  Çeşit / Seçenekler (İsteğe Bağlı)
                </p>
                <p className="text-xs text-[#595247]">
                  Örn: Tam / Az Çorba veya Kıyma / Kuşbaşı / Karışık.
                </p>
              </div>
              <button
                type="button"
                disabled={variants.length >= LIMITS.VARIANTS_MAX}
                onClick={handleAddVariant}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#12110F] bg-[#FAF7F0] px-3 py-1.5 text-xs font-bold text-[#12110F] transition-colors hover:bg-[#F2C21A] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Seçenek Ekle</span>
              </button>
            </div>

            {variants.length > 0 && (
              <div className="mt-3 space-y-2.5">
                {variants.map((variant, idx) => (
                  <div
                    key={variant.id}
                    className="grid grid-cols-1 gap-2 rounded-lg border border-[#DFD6C5]/80 bg-[#FAF7F0] p-3 sm:grid-cols-12 sm:items-center"
                  >
                    <input
                      type="text"
                      value={variant.label}
                      maxLength={LIMITS.CATEGORY_LABEL_MAX}
                      onChange={(e) =>
                        handleVariantChange(idx, 'label', e.target.value)
                      }
                      placeholder="Seçenek adı (ör. Kıyma)"
                      className="min-h-[40px] rounded-md border border-[#DFD6C5] bg-white px-3 text-sm sm:col-span-6"
                    />
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min="0"
                      max={LIMITS.PRICE_MAX}
                      value={variant.price}
                      onChange={(e) =>
                        handleVariantChange(idx, 'price', e.target.value)
                      }
                      placeholder="Fiyat (₺)"
                      className="min-h-[40px] rounded-md border border-[#DFD6C5] bg-white px-3 text-sm tabular-nums sm:col-span-4"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(idx)}
                      aria-label="Seçeneği sil"
                      className="flex min-h-[40px] items-center justify-center rounded-md border border-[#DFD6C5] bg-white text-red-700 transition-colors hover:bg-red-50 sm:col-span-2"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Footer Actions inside form */}
          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-[#DFD6C5] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="min-h-[46px] rounded-md border border-[#DFD6C5] bg-white px-5 py-2.5 text-sm font-semibold text-[#171512] transition-colors hover:bg-[#F2ECE0] disabled:opacity-50"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#12110F] px-6 py-2.5 text-sm font-bold text-[#F2C21A] transition-colors hover:bg-[#26231E] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Kaydediliyor...</span>
                </>
              ) : (
                <span>{editingItem ? 'Değişiklikleri Kaydet' : 'Ürünü Ekle'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
