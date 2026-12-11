import { Camera, Download, PenLine, SmilePlus, Trash2, Undo2, Upload } from 'lucide-react';

interface DispenserHeaderProps {
  filledCount: number;
  slotCount: number;
  canUndo: boolean;
  isCapturing: boolean;
  isEditStripOpen: boolean;
  hasStripDecor: boolean;
  onToggleEditStrip: () => void;
  onUndo: () => void;
  onResetSession: () => void;
}

export function DispenserHeader({
  filledCount,
  slotCount,
  canUndo,
  isCapturing,
  isEditStripOpen,
  hasStripDecor,
  onToggleEditStrip,
  onUndo,
  onResetSession,
}: DispenserHeaderProps) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <div className="min-w-0">
        <h2 className="text-sm font-bold">Photo Dispenser</h2>
        <p className="truncate text-xs" style={{ color: 'var(--hb-muted)' }}>
          {filledCount === 0
            ? 'Complete shots to eject your strip'
            : `${filledCount} of ${slotCount} frames filled`}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          disabled={isCapturing}
          aria-expanded={isEditStripOpen}
          aria-label="Edit strip stickers, stamp, and cuts"
          onClick={onToggleEditStrip}
          className="relative inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold disabled:opacity-45"
          style={{
            backgroundColor: isEditStripOpen ? 'var(--hb-accent)' : 'var(--hb-surface-alt)',
            borderColor: isEditStripOpen ? 'var(--hb-accent)' : 'var(--hb-border)',
            color: isEditStripOpen ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
          }}
        >
          <PenLine className="h-3.5 w-3.5" />
          <span>Edit</span>
          {!isEditStripOpen && hasStripDecor && (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: 'var(--hb-accent)' }}
            />
          )}
        </button>

        {[
          { disabled: !canUndo || isCapturing, onClick: onUndo, label: 'Undo last frame change', title: 'Undo', icon: Undo2 },
          { disabled: filledCount === 0 || isCapturing, onClick: onResetSession, label: 'Reset session photos', title: 'Reset', icon: Trash2 },
        ].map(({ disabled, onClick, label, title, icon: Icon }) => (
          <button
            key={title}
            type="button"
            disabled={disabled}
            onClick={onClick}
            aria-label={label}
            title={title}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>
    </div>
  );
}

interface DispenserActionsFooterProps {
  filledCount: number;
  isCapturing: boolean;
  isExporting: boolean;
  showDeliveredBanner: boolean;
  stickerCount?: number;
  onOpenCamera: () => void;
  onTriggerUpload: () => void;
  onOpenStickers?: () => void;
  onDownloadStrip: () => void;
}

export function DispenserActionsFooter({
  filledCount,
  isCapturing,
  isExporting,
  showDeliveredBanner,
  stickerCount = 0,
  onOpenCamera,
  onTriggerUpload,
  onOpenStickers,
  onDownloadStrip,
}: DispenserActionsFooterProps) {
  return (
    <>
      {showDeliveredBanner && (
        <div
          className="hb-drawer-in mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          <span className="font-mono-tabular text-[11px] font-semibold" style={{ color: 'var(--hb-ink)' }}>
            Fresh off the booth
          </span>
          <div className="flex items-center gap-1.5">
            {onOpenStickers && (
              <button
                type="button"
                disabled={isCapturing}
                onClick={onOpenStickers}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold disabled:opacity-45"
                style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              >
                <SmilePlus className="h-3.5 w-3.5" />
                <span>Add Stickers</span>
              </button>
            )}
            <button
              type="button"
              disabled={isExporting || isCapturing}
              onClick={onDownloadStrip}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold disabled:opacity-45"
              style={{ backgroundColor: 'var(--hb-ink)', color: 'var(--hb-surface)' }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Save PNG</span>
            </button>
          </div>
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={isCapturing}
        onClick={onOpenCamera}
        className={`inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-semibold disabled:opacity-45 ${
          filledCount === 0 ? 'flex-1 border-0' : 'border'
        }`}
        style={
          filledCount === 0
            ? { backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }
            : { backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }
        }
      >
        <Camera className="h-4 w-4" />
        <span>{filledCount === 0 ? 'Open Camera' : 'Camera'}</span>
      </button>

      {filledCount > 0 && onOpenStickers && (
        <button
          type="button"
          disabled={isCapturing}
          onClick={onOpenStickers}
          aria-label="Add or edit stickers on strip"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold disabled:opacity-45"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <SmilePlus className="h-4 w-4" />
          <span>{stickerCount > 0 ? `Stickers (${stickerCount})` : 'Stickers'}</span>
        </button>
      )}

      {filledCount === 0 ? (
        <button
          type="button"
          disabled={isCapturing}
          onClick={onTriggerUpload}
          className="inline-flex h-11 flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-4 text-xs font-semibold disabled:opacity-45"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <Upload className="h-4 w-4" />
          <span>Upload Photos</span>
        </button>
      ) : (
        <button
          type="button"
          disabled={isCapturing || isExporting}
          onClick={onDownloadStrip}
          className="inline-flex h-11 flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold disabled:opacity-45"
          style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
        >
          <Download className="h-4 w-4" />
          <span>{isExporting ? 'Rendering 2x PNG...' : 'Download Strip PNG'}</span>
        </button>
      )}
      </div>
    </>
  );
}
