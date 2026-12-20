import { ChevronUp, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";

export function Hud() {
  const [note, setNote] = useState("");
  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(""), 4800);
    return () => clearTimeout(id);
  }, [note]);
  return (
    <>
      <div className="meter">
        <div className="rail" />
        <input
          type="range"
          min="0"
          max="10000"
          step="1"
          aria-label="Exploration position"
          data-ocid="exploration.drag_handle"
        />
        <div className="readout">
          <output />
          <small>Market cap unavailable</small>
        </div>
      </div>
      <div className="actions" hidden>
        <button
          type="button"
          data-ocid="signin.button"
          onClick={() => setNote("Preview only · Sign in is unavailable.")}
        >
          SIGN IN
        </button>
        <button
          type="button"
          data-ocid="create.button"
          onClick={() =>
            setNote("Preview only · Challenge creation is unavailable.")
          }
        >
          <Plus size={17} />
          CREATE
        </button>
        {note && (
          <div className="notice" aria-live="polite" data-ocid="preview.toast">
            {note}
            <button
              type="button"
              aria-label="Dismiss"
              data-ocid="preview.close_button"
              onClick={() => setNote("")}
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>
      <div className="cue">
        <ChevronUp strokeWidth={1.5} size={32} />
        SCROLL UP TO CLIMB
      </div>
    </>
  );
}
