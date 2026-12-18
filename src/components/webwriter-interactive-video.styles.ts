import { css } from "lit";

export default css`
  :host {
    display: block;
    box-sizing: border-box;
    min-width: min(300px, 100%);
    max-width: 2100px;
    min-height: 10rem;
    overflow-y: hidden !important; /* Prevent scrollbars */
    font-family: var(--ww-font-family, inherit);
  }

  .print-view {
    display: none;
  }

  :host * {
    box-sizing: border-box;
  }

  #widget {
    display: flex;
    align-items: center;
    position: relative;
    height: 100%;
    width: 100%;
    overflow: hidden;
  }

  #widget.fullscreen.controls-hidden, 
  #widget.fullscreen.controls-hidden * {
    cursor: none;
  }

  #container-vertical {
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    width: 100%;
    height: 100%;
  }

  .fullscreen #container-vertical {
    display: block;
  }

  #container-video-area {
    display: flex;
    flex-grow: 1;
    flex-shrink: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    background-color: black;
    width: 100%;
  }

  .fullscreen #container-video-area {
    height: 100%;
  }

  #container-video {
    display: flex;
    position: relative;
  }

  #video {
    width: 100%;
    height: 100%;
  }

  #controls {
    display: flex;
    flex-grow: 0;
    flex-shrink: 0;

    position: relative;

    flex-direction: column;
    align-items: center; /* Prevent stretching */

    width: 100%;

    background-color: #2c2c2c;
    
    transition: filter 0.25s ease, visibility 0.25s ease;
  }

  .fullscreen #controls {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;

    background: rgba(44, 44, 44, 0.7);
  }

  .fullscreen #controls.hide {
    filter: opacity(0);
    visibility: hidden;
  }

  #controls * {
    box-sizing: border-box;
    width: 100%;
  }

  #progress-bar {
    width: calc(100% - 20px);
    min-block-size: 24px;
    --thumb-size: 18px;
    overflow: visible;
    --track-color-active: #e9e9e9;
    --track-color-inactive: #4d4d4d;
    --tooltip-offset: 21px;
    --sl-color-primary-600: var(--ww-theme-accent-1, #0284c7);
  }

  #progress-bar::part(base) {
    min-block-size: 24px;
    display: flex;
    align-items: center;
  }

  /* The thumb and track keep their visual size inside the larger hit area. */
  #progress-bar::part(input) {
    block-size: 24px;
    background-repeat: no-repeat;
    background-position: center;
    background-size: 100% var(--track-height);
  }

  #progress-bar::part(form-control-label) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  #confirm-delete-dialog {
    pointer-events: none;
    position: absolute;
    inset: 0;
    z-index: 10;
    transform: translateX(0px);
  }

  #remove-video-dialog {
    pointer-events: all;
  }

  @media print {
    :host {
      overflow: visible !important;
      min-height: 0;
      max-width: none;
    }

    #widget {
      display: block;
      height: auto;
      overflow: visible;
    }

    .print-view {
      display: block;
      break-inside: avoid;
      margin-bottom: 0.75rem;
      color: var(--ww-text-color, inherit);
    }

    .print-view p,
    .print-view ol {
      margin: 0 0 0.4rem;
    }

    .print-title {
      font-weight: bold;
      font-size: 1.15em;
    }

    .print-chapters {
      padding-left: 1.5rem;
    }

    #container-vertical {
      display: block;
      height: auto;
    }

    #container-video-area {
      display: block;
      height: auto;
      background: none;
    }

    #container-video {
      display: block;
      width: auto !important;
      height: auto !important;
    }

    #video,
    #controls,
    video-chapter-drawer,
    video-input-overlay,
    #confirm-delete-dialog {
      display: none !important;
    }

    :host([hide-interactions]) ::slotted(*) {
      display: none !important;
    }

    ::slotted(webwriter-video-interaction) {
      display: block !important;
    }
  }
`;
