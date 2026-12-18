import type { MsgFn } from "@lit/localize";
import { checkFileSize } from "@webwriter/widget/messages/shared";
import { mediaErrorMessage } from "./media-errors";

/** Check the bytes in an off-document player before replacing authored media. */
export async function readMediaFile(host: Element, file: File, msg: MsgFn): Promise<string> {
  await checkFileSize(host, file, 8);
  const audio = file.type.startsWith("audio/");
  if (!audio && !file.type.startsWith("video/")) {
    throw new Error(msg("This file type isn't supported. Please choose an MP4 or WebM video, or an MP3, WAV, AAC, FLAC or OGG audio file."));
  }
  const src = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    const fail = () => reject(new Error(msg("This file could not be read. Please try again or choose a different file.")));
    reader.onerror = reader.onabort = fail;
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : fail();
    reader.readAsDataURL(file);
  });
  const player = host.ownerDocument.createElement(audio ? "audio" : "video");
  player.preload = "metadata";
  try {
    await new Promise<void>((resolve, reject) => {
      const fail = () => reject(new Error(mediaErrorMessage(3, msg)()));
      player.onerror = fail;
      player.onloadedmetadata = () => {
        if (!audio && !(player as HTMLVideoElement).videoWidth) fail();
        else resolve();
      };
      player.src = src;
    });
  } finally {
    player.onloadedmetadata = player.onerror = null;
    player.removeAttribute("src");
    player.load();
  }
  return src;
}
