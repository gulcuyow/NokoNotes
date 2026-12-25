/* ==========================================================================
   NokoNotes — Pastel Mini Dialog Motoru & Merkezi Pencere (Modal) Kapatıcı
   Tek sorumluluk: Promise tabanlı dialog akışı, çakışma koruması ve
   açık pencerelerin Escape / Android geri tuşu ile tek kaynaktan kapatılması.
   ========================================================================== */

let activeDialogResolver = null;
let activeDialogMode = "alert";
let dialogOlaylariBaglandi = false;

// Açık/Kapalı İlkesi (OCP): Her pencere kendini bu kayıt defterine kaydeder
const MODAL_CLOSERS = [];

function _dialogEl(id) {
  return typeof document !== "undefined" ? document.getElementById(id) : null;
}

function herhangiBirModalAcikMi() {
  return Boolean(
    typeof document !== "undefined" &&
      document.querySelector(".modal-backdrop:not([hidden])")
  );
}

function modalKapaticiKaydet(modalId, closeFn) {
  if (!modalId || typeof closeFn !== "function") return;
  const idx = MODAL_CLOSERS.findIndex((entry) => entry.id === modalId);
  if (idx >= 0) {
    MODAL_CLOSERS[idx] = { id: modalId, close: closeFn };
  } else {
    MODAL_CLOSERS.push({ id: modalId, close: closeFn });
  }
}

function dialogIptalDegeri() {
  return activeDialogMode === "prompt" || activeDialogMode === "choice" ? null : false;
}

function dialoguKapat(sonuc) {
  const dialogModal = _dialogEl("dialog-modal");
  const dialogChoiceActions = _dialogEl("dialog-choice-actions");
  const dialogStandardActions = _dialogEl("dialog-standard-actions");

  if (dialogModal) dialogModal.hidden = true;
  if (dialogChoiceActions) {
    dialogChoiceActions.innerHTML = "";
    dialogChoiceActions.hidden = true;
  }
  if (dialogStandardActions) {
    dialogStandardActions.hidden = false;
  }
  if (activeDialogResolver) {
    const resolve = activeDialogResolver;
    activeDialogResolver = null;
    resolve(sonuc);
  }
}

function pastelDialogAc({ mode, title, message, defaultValue = "", inputType = "text", options = [] }) {
  // Çakışma koruması (Katman 1): Önceki dialog çözülmeden yenisi açılırsa askıda Promise bırakma
  if (activeDialogResolver) {
    const oncekiResolve = activeDialogResolver;
    const oncekiIptal = dialogIptalDegeri();
    activeDialogResolver = null;
    oncekiResolve(oncekiIptal);
  }

  const dialogModal = _dialogEl("dialog-modal");
  const dialogTitleEl = _dialogEl("dialog-title");
  const dialogMessageEl = _dialogEl("dialog-message");
  const dialogInput = _dialogEl("dialog-input");
  const dialogCancelBtn = _dialogEl("dialog-cancel-btn");
  const dialogOkBtn = _dialogEl("dialog-ok-btn");
  const dialogStandardActions = _dialogEl("dialog-standard-actions");
  const dialogChoiceActions = _dialogEl("dialog-choice-actions");

  if (!dialogModal) {
    activeDialogMode = mode;
    return Promise.resolve(dialogIptalDegeri());
  }

  return new Promise((resolve) => {
    activeDialogResolver = resolve;
    activeDialogMode = mode;

    const varsayilanBaslik = typeof APP_BRAND_NAME !== "undefined" ? APP_BRAND_NAME : "NokoNotes";
    if (dialogTitleEl) dialogTitleEl.textContent = title || varsayilanBaslik;
    if (dialogMessageEl) {
      dialogMessageEl.textContent = message || "";
      dialogMessageEl.hidden = !message;
    }

    if (dialogChoiceActions) {
      dialogChoiceActions.innerHTML = "";
      dialogChoiceActions.hidden = mode !== "choice";
    }
    if (dialogStandardActions) {
      dialogStandardActions.hidden = mode === "choice";
    }

    if (mode === "choice") {
      if (dialogInput) dialogInput.hidden = true;
      options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const stil = opt.variant || opt.tone || "primary";
        const cls =
          stil === "danger"
            ? "btn-danger"
            : stil === "ghost" || stil === "secondary"
            ? "btn-secondary"
            : "btn-primary btn-todo";
        btn.className = `${cls} dialog-choice-btn`;
        btn.textContent = opt.label;
        btn.addEventListener("click", () => dialoguKapat(opt.value));
        if (dialogChoiceActions) dialogChoiceActions.appendChild(btn);
      });
    } else if (mode === "prompt") {
      if (dialogInput) {
        dialogInput.hidden = false;
        dialogInput.type = inputType;
        dialogInput.step = inputType === "number" ? "any" : "";
        dialogInput.inputMode = inputType === "number" ? "decimal" : "text";
        dialogInput.value = defaultValue;
      }
      if (dialogCancelBtn) dialogCancelBtn.hidden = false;
    } else if (mode === "confirm") {
      if (dialogInput) dialogInput.hidden = true;
      if (dialogCancelBtn) dialogCancelBtn.hidden = false;
    } else {
      if (dialogInput) dialogInput.hidden = true;
      if (dialogCancelBtn) dialogCancelBtn.hidden = true;
    }

    dialogModal.hidden = false;
    if (mode === "prompt" && dialogInput) {
      if (typeof dialogInput.focus === "function") dialogInput.focus();
      if (typeof dialogInput.select === "function") dialogInput.select();
    } else if (mode === "choice") {
      const ilkBtn = dialogChoiceActions?.querySelector?.("button");
      if (ilkBtn && typeof ilkBtn.focus === "function") ilkBtn.focus();
    } else if (dialogOkBtn && typeof dialogOkBtn.focus === "function") {
      dialogOkBtn.focus();
    }
  });
}

function pastelPrompt(opts) {
  return pastelDialogAc({ mode: "prompt", ...opts });
}

function pastelConfirm(opts) {
  return pastelDialogAc({ mode: "confirm", ...opts });
}

function pastelChoice(opts) {
  return pastelDialogAc({ mode: "choice", ...opts });
}

function pastelAlert(opts) {
  return pastelDialogAc({ mode: "alert", ...opts });
}

// Tek ortak pencere kapatıcı (Escape tuşu ve Android geri tuşu aynı temiz yolu kullanır — M-03 / OCP)
function acikModaliKapat() {
  const dialogModal = _dialogEl("dialog-modal");
  if (dialogModal && !dialogModal.hidden) {
    dialoguKapat(dialogIptalDegeri());
    return true;
  }

  for (let i = 0; i < MODAL_CLOSERS.length; i++) {
    const { id, close } = MODAL_CLOSERS[i];
    const el = _dialogEl(id);
    if (el && !el.hidden) {
      close();
      return true;
    }
  }

  // Güvenlik ağı: kayıt dışı kalmış bir .modal-backdrop açıksa kullanıcıyı kilitleme
  if (typeof document !== "undefined") {
    const diger = document.querySelector(".modal-backdrop:not([hidden])");
    if (diger) {
      diger.hidden = true;
      return true;
    }
  }

  return false;
}

function dialogOlaylariniBagla() {
  if (dialogOlaylariBaglandi || typeof document === "undefined") return;
  dialogOlaylariBaglandi = true;

  const dialogForm = _dialogEl("dialog-form");
  const dialogInput = _dialogEl("dialog-input");
  const dialogCancelBtn = _dialogEl("dialog-cancel-btn");
  const dialogCloseBtn = _dialogEl("dialog-close-btn");

  if (dialogForm) {
    dialogForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (activeDialogMode === "choice") return;
      if (activeDialogMode === "prompt") {
        dialoguKapat(dialogInput ? dialogInput.value : "");
      } else {
        dialoguKapat(true);
      }
    });
  }

  if (dialogCancelBtn) {
    dialogCancelBtn.addEventListener("click", () => {
      dialoguKapat(dialogIptalDegeri());
    });
  }

  if (dialogCloseBtn) {
    dialogCloseBtn.addEventListener("click", () => {
      dialoguKapat(dialogIptalDegeri());
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      acikModaliKapat();
    }
  });
}
