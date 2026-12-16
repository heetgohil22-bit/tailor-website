import React, { useState } from 'react';
import { Upload, Trash2, Loader2, ImagePlus } from 'lucide-react';
import { LookbookCategory, LookbookItem } from '../../types/boutique';
import {
  deleteLookbookItemAdmin,
  uploadLookbookItemAdmin,
} from '../../services/boutiqueApi';
import { useToast } from '../Toast';

interface LookbookManagerTabProps {
  items: LookbookItem[];
  onRefresh: () => Promise<void>;
}

const CATEGORIES: LookbookCategory[] = [
  'Back Neck Designs',
  'Sleeve Patterns',
  'Bridal Blouses',
  'Festive Suits',
];

export const LookbookManagerTab: React.FC<LookbookManagerTabProps> = ({
  items,
  onRefresh,
}) => {
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<LookbookCategory>('Back Neck Designs');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (selected.size > 10 * 1024 * 1024) {
      showToast('Please select an image under 10 MB.', 'error');
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !file) {
      showToast('Please enter a title and select a photo to upload.', 'error');
      return;
    }

    setUploading(true);
    try {
      await uploadLookbookItemAdmin({
        title,
        category,
        description,
        file,
      });
      setTitle('');
      setDescription('');
      setFile(null);
      setPreview('');
      await onRefresh();
      showToast('Lookbook photo uploaded & published!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (item: LookbookItem) => {
    if (!window.confirm(`Delete "${item.title}" from lookbook gallery?`)) return;
    setDeletingId(item.id);
    try {
      await deleteLookbookItemAdmin(item);
      await onRefresh();
      showToast('Lookbook item deleted.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete item.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl font-bold text-charcoal">
          Lookbook &amp; Gallery Manager
        </h2>
        <p className="text-sm text-charcoal/70">
          Upload new blouse or suit designs directly to Supabase{' '}
          <code className="text-maroon">lookbook-images</code> storage or remove older entries.
        </p>
      </div>

      {/* Upload Card */}
      <form
        onSubmit={handleUpload}
        className="bg-cream rounded-3xl p-6 border border-gold/35 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-5">
          <label className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-gold/50 bg-ivory hover:bg-ivory/70 cursor-pointer transition-colors text-center min-h-[220px]">
            {preview ? (
              <img
                src={preview}
                alt="Upload preview"
                className="max-h-48 rounded-xl object-contain mb-3"
              />
            ) : (
              <ImagePlus className="w-10 h-10 text-maroon mb-3" />
            )}
            <span className="text-sm font-semibold text-charcoal">
              {file ? file.name : 'Choose Design Photo'}
            </span>
            <span className="text-xs text-charcoal/60 mt-1">JPG, PNG, or WebP up to 10 MB</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
                Design Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Pearl Scallop Bridal Back"
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as LookbookCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm font-medium"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
              Stitching Notes &amp; Details
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe lining, piping, tassel work, sleeve cut, or recommended fabrics..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2.5 rounded-full bg-maroon hover:bg-maroon-dark text-ivory text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Add to Lookbook
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-ivory rounded-2xl border border-gold/30 overflow-hidden shadow-sm flex flex-col"
          >
            <div className="aspect-[4/5] bg-cream overflow-hidden">
              <img
                src={item.image_url}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <span className="inline-block px-2 py-0.5 rounded-full bg-cream text-[10px] font-bold uppercase tracking-wider text-maroon border border-gold/25">
                  {item.category}
                </span>
                <h3 className="font-serif font-bold text-base text-charcoal mt-1.5">
                  {item.title}
                </h3>
                <p className="text-xs text-charcoal/70 mt-1 line-clamp-2">{item.description}</p>
              </div>

              <button
                type="button"
                disabled={deletingId === item.id}
                onClick={() => void handleDelete(item)}
                className="w-full py-2 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {deletingId === item.id ? 'Removing...' : 'Delete Photo'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
