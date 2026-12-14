// Yazıyı ölçüp verilen genişliğe sığan en büyük boyutu bulan yardımcılar.
// Yazı tipleri yüklenmeden ölçüm yapılırsa yedek fontun genişliği döner; çağıran bileşen
// fontların yüklenmesini beklemeli (bkz. useFontsReady).
import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";

let ctx: CanvasRenderingContext2D | null = null;

export const textWidth = (
  text: string,
  size: number,
  weight: number,
  family: string,
  letterSpacing = 0,
) => {
  if (typeof document === "undefined") return text.length * size * 0.55;
  ctx ??= document.createElement("canvas").getContext("2d");
  if (!ctx) return text.length * size * 0.55;
  ctx.font = `${weight} ${size}px "${family}"`;
  return ctx.measureText(text).width + letterSpacing * text.length;
};

/** Tek satıra sığacak en büyük yazı boyutu (min ile sınırlı). */
export const fitOneLine = (
  text: string,
  opts: {
    max: number;
    min: number;
    width: number;
    weight: number;
    family: string;
    letterSpacing?: number;
  },
) => {
  const w = textWidth(
    text,
    opts.max,
    opts.weight,
    opts.family,
    opts.letterSpacing,
  );
  return Math.max(
    opts.min,
    Math.min(opts.max, Math.floor((opts.max * opts.width) / Math.max(1, w))),
  );
};

/** Verilen font yükleme sözü bitene kadar render'ı bekletir; bittiğinde true döner. */
export const useFontsReady = (loaded: Promise<unknown>) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Yazı tipleri yükleniyor"));
  useEffect(() => {
    loaded.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [loaded, handle]);
  return ready;
};
