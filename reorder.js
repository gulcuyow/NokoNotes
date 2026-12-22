// NokoNotes — Dokunmatik ve fare destekli zarif sürükle-bırak sıralama yardımcısı
// Yalnızca tutma işareti (.drag-handle) üzerinden başlar; normal sayfa kaydırmasını bozmaz.

function dizideTasi(liste, kaynakId, hedefId) {
  if (!Array.isArray(liste) || !kaynakId || !hedefId || kaynakId === hedefId) {
    return false;
  }
  const kaynakIdx = liste.findIndex((item) => item && item.id === kaynakId);
  const hedefIdx = liste.findIndex((item) => item && item.id === hedefId);
  if (kaynakIdx === -1 || hedefIdx === -1 || kaynakIdx === hedefIdx) {
    return false;
  }
  const [tasinan] = liste.splice(kaynakIdx, 1);
  liste.splice(hedefIdx, 0, tasinan);
  return true;
}

function surukleSiralaBagla(containerEl, opts) {
  if (!containerEl || containerEl.dataset.reorderBound === "1") return;
  containerEl.dataset.reorderBound = "1";

  const {
    itemSelector = "[data-reorder-id]",
    handleSelector = ".drag-handle",
    canDrop = () => true,
    onReorder = () => {},
  } = opts || {};

  let aktifSurukleme = null;

  const temizle = () => {
    if (!aktifSurukleme) return;
    aktifSurukleme.sourceEl.classList.remove("is-dragging");
    if (aktifSurukleme.hoverEl) {
      aktifSurukleme.hoverEl.classList.remove("is-drop-target");
    }
    document.body.classList.remove("is-reordering");
    aktifSurukleme = null;
  };

  containerEl.addEventListener("pointerdown", (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    const handle = event.target.closest(handleSelector);
    if (!handle || !containerEl.contains(handle)) return;
    const sourceEl = handle.closest(itemSelector);
    if (!sourceEl || !containerEl.contains(sourceEl)) return;
    const sourceId = sourceEl.dataset.reorderId;
    if (!sourceId) return;

    event.preventDefault();
    event.stopPropagation();

    try {
      handle.setPointerCapture(event.pointerId);
    } catch (_) {}

    sourceEl.classList.add("is-dragging");
    document.body.classList.add("is-reordering");

    aktifSurukleme = {
      pointerId: event.pointerId,
      handle,
      sourceEl,
      sourceId,
      hoverEl: null,
      hoverId: null,
      moved: false,
    };
  });

  containerEl.addEventListener("pointermove", (event) => {
    if (!aktifSurukleme || event.pointerId !== aktifSurukleme.pointerId) return;
    event.preventDefault();
    aktifSurukleme.moved = true;

    const alttaki = document.elementFromPoint(event.clientX, event.clientY);
    const hedefEl = alttaki ? alttaki.closest(itemSelector) : null;
    const gecerliHedef =
      hedefEl &&
      containerEl.contains(hedefEl) &&
      hedefEl !== aktifSurukleme.sourceEl &&
      hedefEl.dataset.reorderId &&
      canDrop(aktifSurukleme.sourceId, hedefEl.dataset.reorderId)
        ? hedefEl
        : null;

    if (aktifSurukleme.hoverEl && aktifSurukleme.hoverEl !== gecerliHedef) {
      aktifSurukleme.hoverEl.classList.remove("is-drop-target");
    }

    if (gecerliHedef) {
      gecerliHedef.classList.add("is-drop-target");
      aktifSurukleme.hoverEl = gecerliHedef;
      aktifSurukleme.hoverId = gecerliHedef.dataset.reorderId;
    } else {
      aktifSurukleme.hoverEl = null;
      aktifSurukleme.hoverId = null;
    }
  });

  const bitir = (event) => {
    if (!aktifSurukleme || event.pointerId !== aktifSurukleme.pointerId) return;
    const { sourceId, hoverId, moved, handle, pointerId } = aktifSurukleme;
    try {
      if (handle.hasPointerCapture?.(pointerId)) {
        handle.releasePointerCapture(pointerId);
      }
    } catch (_) {}

    temizle();

    if (moved && hoverId && hoverId !== sourceId && canDrop(sourceId, hoverId)) {
      onReorder(sourceId, hoverId);
    }
  };

  containerEl.addEventListener("pointerup", bitir);
  containerEl.addEventListener("pointercancel", (event) => {
    if (!aktifSurukleme || event.pointerId !== aktifSurukleme.pointerId) return;
    temizle();
  });
}
