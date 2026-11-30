import { html } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import { customElement, property, query, state } from "lit/decorators.js";
import { LitElementWw } from "@webwriter/lit";
import { localizer } from "@webwriter/lit/localize";
import { Permissions } from "@webwriter/lit/permissions";
import type { MsgFn } from "@lit/localize";
import { sourceLocale, targetLocales } from "../../localization/generated/locale-codes.js";

import "@shoelace-style/shoelace/dist/themes/light.css";
import SlIcon from "@shoelace-style/shoelace/dist/components/icon/icon.component.js";

import x from "@tabler/icons/outline/x.svg";
import gripHorizontal from "@tabler/icons/outline/grip-horizontal.svg";

import styles from "../components/webwriter-video-interaction.styles";
import { formatTime } from "../model/time-format";

type Labelled = { msg: MsgFn };

/** The step of an arrow key, five times as large with Shift; null for other keys. */
function arrowDelta(e: KeyboardEvent): { x: number; y: number } | null {
  const step = e.shiftKey ? 5 : 1;
  switch (e.key) {
    case "ArrowLeft": return { x: -step, y: 0 };
    case "ArrowRight": return { x: step, y: 0 };
    case "ArrowUp": return { x: 0, y: -step };
    case "ArrowDown": return { x: 0, y: step };
    default: return null;
  }
}

/**
 * A timed popup, only used as a child of `webwriter-interactive-video`.
 * It appears over the player from `starttime` to `endtime`, at `posx`/`posy` with `width`/`height`, and holds flow content such as paragraphs, lists, images or another widget.
 * An empty popup gets an empty paragraph.
 * In edit mode the grip at the top moves it with a pointer or the arrow keys (1 %, or 5 % with Shift).
 * Closing a popup dismisses it for its current time window; its timeline marker opens it again.
 * On paper it is printed as a block with its time span.
 *
 * @attr {string} id - Required: a whole number as text (`0`, `1`, `2`, …), unique within the player. Give popups ids in time order: the editor labels markers id + 1, and WebVTT cues use `interaction-<id>`.
 * @slot - The popup's content: flow content such as paragraphs, lists, images or another widget. It scrolls when it is taller than the popup.
 * @part interaction - The popup box.
 * @fires interactionClicked - The visible popup was clicked; `detail.id` is its `id`. The player selects it.
 * @fires interactionClosed - The close button was pressed. The player hides the popup until playback leaves its time window.
 * @fires positionChanged - The popup was moved in edit mode; `detail.id` is its `id`.
 */
@customElement("webwriter-video-interaction")
export class WebwriterVideoInteraction extends LitElementWw {
  static styles = [styles];

  static scopedElements = {
    "sl-icon": SlIcon,
  };

  static options = {
    startTime: { type: "number" as const, control: "duration" as const, min: 0, step: 0.1, group: "timing", label: (widget: Labelled) => widget.msg("Start time") },
    endTime: { type: "number" as const, control: "duration" as const, min: 0, step: 0.1, group: "timing", label: (widget: Labelled) => widget.msg("End time") },
    noInitialPause: { type: "boolean" as const, group: "timing", label: (widget: Labelled) => widget.msg("Do not pause when shown") },
    posX: { type: "number" as const, group: "position", label: (widget: Labelled) => widget.msg("X position (%)"), min: 0, max: 100, step: 0.1, unit: "%" },
    posY: { type: "number" as const, group: "position", label: (widget: Labelled) => widget.msg("Y position (%)"), min: 0, max: 100, step: 0.1, unit: "%" },
    width: { type: "number" as const, group: "position", label: (widget: Labelled) => widget.msg("Width"), min: 10, step: 1, unit: "px" },
    height: { type: "number" as const, group: "position", label: (widget: Labelled) => widget.msg("Height"), min: 10, step: 1, unit: "px" },
    backgroundColor: { type: "color" as const, group: "appearance", label: (widget: Labelled) => widget.msg("Overlay color") },
  };

  static optionGroups = {
    timing: { label: (widget: Labelled) => widget.msg("Interaction timing"), collapsible: true, advanced: false },
    position: { label: (widget: Labelled) => widget.msg("Position and size"), collapsible: true, advanced: true },
    appearance: { label: (widget: Labelled) => widget.msg("Appearance"), collapsible: true, advanced: true },
  };

  static actions = {
    deleteInteraction: {
      label: (widget: Labelled) => widget.msg("Delete interaction"),
      group: "timing",
      icon: "Delete",
      intent: "danger" as const,
      confirm: (widget: Labelled) => widget.msg("Delete this interaction?"),
    },
  };

  localize = localizer(this, {
    sourceLocale,
    targetLocales,
    load: (locale) => import(`../../localization/generated/${locale}.ts`),
    drawer: true,
  });
  public readonly msg = this.localize.msg;
  readonly #permissions = new Permissions(this);

  /** @internal The popup keeps its own `tabindex` of -1. */
  @property({ type: Number, attribute: true, reflect: true })
  accessor tabIndex = -1;

  /** Required: when the popup appears, in seconds from the start of the media (decimals allowed; 90 is 1:30), not mm:ss. */
  @property({ type: Number, attribute: true, reflect: true })
  accessor startTime: number;

  /**
   * Required: when the popup disappears, in seconds, at least 2 s after `starttime`: the player reads the time only a few times a
   * second (Spotify less often), so a shorter window can pass unseen, without popup or pause. The editor gives new popups 5 s.
   * A paused popup stays until playback resumes past this time.
   */
  @property({ type: Number, attribute: true, reflect: true })
  accessor endTime: number;

  /** Keeps the media playing when the popup appears. Without it the popup pauses the media each time playback enters its time window. Use it for captions or notes. */
  @property({ type: Boolean, attribute: true, reflect: true })
  accessor noInitialPause = false;

  /** @internal Whether the popup has paused the media in its current time window. */
  @property({ type: Boolean })
  accessor hasPaused = false;

  /** Required: the popup's left edge in percent (0-100) of the player width. With landscape media keep `posx` + `width`/8 at most 100. New popups get 25. */
  @property({ type: Number, attribute: true, reflect: true })
  accessor posX: number;

  /** Required: the popup's top edge in percent (0-100) of the player height. With 16:9 media keep `posy` + `height`/4.5 at most 100. New popups get 25. */
  @property({ type: Number, attribute: true, reflect: true })
  accessor posY: number;

  /** Required: the popup's width in px on a player 800 px wide (800 px high for portrait media); it scales with the real player. At least 10. New popups get half the player, 400 with landscape media. */
  @property({ type: Number, attribute: true, reflect: true })
  accessor width: number;

  /** Required: the popup's height in px on the same scale, where a 16:9 player is 450 high. At least 10. New popups get 225. */
  @property({ type: Number, attribute: true, reflect: true })
  accessor height: number;

  /** CSS color of the popup box, such as `#fff3cd` or `lightyellow`. White by default. */
  @property({ type: String, attribute: "background-color", reflect: true })
  accessor backgroundColor: string | undefined = undefined;

  /** @internal The current width of the player area, set by the player. */
  @property({ type: Number, attribute: true })
  accessor parentWidth: number;

  /** @internal The current height of the player area, set by the player. */
  @property({ type: Number, attribute: true })
  accessor parentHeight: number;

  /** @internal The width of the scale that `width` and `height` refer to (800 for landscape media), set by the player. */
  @property({ type: Number, attribute: true })
  accessor videoBaseWidth = 800;

  /** @internal The height of the scale that `width` and `height` refer to (450 for 16:9 media), set by the player. */
  @property({ type: Number, attribute: true })
  accessor videoBaseHeight = 450;

  @state()
  private accessor isDragging = false;

  @state()
  private accessor draggingPosX = 0;

  @state()
  private accessor draggingPosY = 0;

  /** @internal Whether the player currently shows the popup. */
  @state()
  accessor visible = false;

  @query("#container")
  private accessor container: HTMLDivElement;

  @query("#dragIcon")
  private accessor dragIcon: SlIcon;

  protected firstUpdated() {
    this.ensureParagraph();
  }

  private ensureParagraph() {
    if (this.childElementCount || this.textContent?.trim()) return;
    this.append(this.ownerDocument.createElement("p"));
  }

  /** Removes the popup from its player. The drawer action "Delete interaction". */
  deleteInteraction(): void {
    if (!this.isConnected) return;
    const video = this.closest("webwriter-interactive-video") as
      | (HTMLElement & { selectedInteractionId?: number; updateContext?: () => void })
      | null;
    if (video && video.selectedInteractionId === Number(this.id)) video.selectedInteractionId = -1;
    this.remove();
    video?.updateContext?.();
  }

  /** Moves the popup with the arrow keys on the grip, so that it can be placed without a pointer. */
  private moveByKey(e: KeyboardEvent) {
    const delta = arrowDelta(e);
    if (!delta) return;
    e.preventDefault();
    e.stopPropagation();
    this.posX = Math.min(100, Math.max(0, (this.posX ?? 0) + delta.x));
    this.posY = Math.min(100, Math.max(0, (this.posY ?? 0) + delta.y));
    this.announcePositionChange();
  }

  private announcePositionChange() {
    this.dispatchEvent(new CustomEvent("positionChanged", { detail: { id: this.id }, bubbles: true, composed: true }));
  }

  /**
   * Initiates the dragging process when the user starts dragging the drag icon.
   * @param e - PointerEvent that initiates the dragging.
   */
  private startDragging(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const rect = this.container.getBoundingClientRect();
    const parent = this.parentElement?.shadowRoot?.querySelector("#video");

    if (!parent) return;

    const parentRect = parent.getBoundingClientRect();

    const offsetX = rect.left - parentRect.left;
    const offsetY = rect.top - parentRect.top;

    this.dragIcon.setPointerCapture(e.pointerId);

    const onPointerMove = (moveEvent: PointerEvent) => {
      const newX = offsetX + (moveEvent.clientX - startX);
      const newY = offsetY + (moveEvent.clientY - startY);

      const maxX = parentRect.width - rect.width;
      const maxY = parentRect.height - rect.height;

      const clampedX = Math.max(0, Math.min(newX, maxX));
      const clampedY = Math.max(0, Math.min(newY, maxY));

      this.draggingPosX = clampedX;
      this.draggingPosY = clampedY;
      
      this.isDragging = true;
    };

    const finish = (event: PointerEvent) => {
      this.dragIcon.removeEventListener("pointermove", onPointerMove);
      this.dragIcon.removeEventListener("pointerup", finish);
      this.dragIcon.removeEventListener("lostpointercapture", finish);
      this.container.style.willChange = "auto";
      if (this.isDragging && event.type === "pointerup") {
        this.posX = (this.draggingPosX / parentRect.width) * 100;
        this.posY = (this.draggingPosY / parentRect.height) * 100;
        this.announcePositionChange();
      }
      this.isDragging = false;
    };

    this.container.style.willChange = "transform";
    this.dragIcon.addEventListener("pointermove", onPointerMove);
    this.dragIcon.addEventListener("pointerup", finish);
    this.dragIcon.addEventListener("lostpointercapture", finish);
  }

  private handleClick() {
    if (!this.visible) return;
    this.dispatchEvent(new CustomEvent("interactionClicked", {
      detail: { id: this.id },
      bubbles: true,
      composed: true,
    }));
  }

  private closePopup() {
    this.dispatchEvent(new CustomEvent("interactionClosed", { bubbles: true, composed: true }));
  }

  /**
   * Renders the component's template.
   * Provides a slot for inserting custom content.
   *
   * @returns The HTML template for the component.
   */
  render() {
    const scale = this.parentWidth / this.videoBaseWidth;
    return html`
      <div
        id="container"
        part="interaction"
        ?hidden=${!this.visible}
        @click=${this.handleClick}
        style="width: ${this.width}px;
          height: ${this.height}px;
          background-color: ${this.backgroundColor || "inherit"};
          --popup-scale: ${scale || 1};
          transform:
            translate(
              ${this.isDragging ? this.draggingPosX : (this.posX * this.parentWidth / 100)}px,
              ${this.isDragging ? this.draggingPosY : (this.posY * this.parentHeight / 100)}px
            )
            scale(${scale});"
      >
        <div id="popup">
          <div class="popup-controls">
            ${this.#permissions.editing
              ? html`<sl-icon
                  id="dragIcon"
                  src=${gripHorizontal}
                  tabindex="0"
                  label=${this.msg("Move interaction")}
                  @pointerdown=${this.startDragging}
                  @keydown=${this.moveByKey}
                ></sl-icon>`
              : null}
            <button id="close-popup" type="button" aria-label=${this.msg("Close popup")} @click=${this.closePopup}>
              <sl-icon src=${x} aria-hidden="true"></sl-icon>
            </button>
          </div>
          <p class="print-time">${formatTime(this.startTime)} – ${formatTime(this.endTime)}</p>
          <div id="popup-content">
            <div class="page">
              <slot
                @slotchange=${this.ensureParagraph}
                style=${styleMap({ "--ww-placeholder": this.#permissions.editing ? JSON.stringify(this.msg("Popup")) : undefined })}
              ></slot>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}
