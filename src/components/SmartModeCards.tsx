import React, { useEffect, useMemo, useState } from 'react';
import {
  Disc3,
  Download,
  ExternalLink,
  Film,
  MapPin,
  Navigation,
  Pause,
  Play,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
} from 'lucide-react';
import type {
  MapPlaceCard,
  MusicTrackCard,
  ResponseLanguage,
  ShoppingProductCard,
} from '../types/chat';
import { getFeatureI18n } from '../i18n/featureTranslations';
import { encodeFramesToGifDataUrl } from '../utils/gifEncoder';

export const SmartMapCard: React.FC<{
  place: MapPlaceCard;
  language: ResponseLanguage;
}> = ({ place, language }) => {
  const f = getFeatureI18n(language);
  const lat = Number(place.lat);
  const lon = Number(place.lon);
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lon);

  const osmEmbedUrl = useMemo(() => {
    if (!hasCoords) return '';
    const dLat = 0.0085;
    const dLon = 0.0135;
    const bbox = `${(lon - dLon).toFixed(6)},${(lat - dLat).toFixed(6)},${(lon + dLon).toFixed(6)},${(lat + dLat).toFixed(6)}`;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${encodeURIComponent(`${lat.toFixed(6)},${lon.toFixed(6)}`)}`;
  }, [hasCoords, lat, lon]);

  const googleMapsUrl = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat.toFixed(6)},${lon.toFixed(6)}`)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name} ${place.address}`)}`;

  const osmExternalUrl = hasCoords
    ? `https://www.openstreetmap.org/?mlat=${lat.toFixed(6)}&mlon=${lon.toFixed(6)}#map=16/${lat.toFixed(6)}/${lon.toFixed(6)}`
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${place.name} ${place.address}`)}`;

  return (
    <div className="mt-3 rounded-[24px] border border-[#E0E4EE] dark:border-[#2C313E] bg-white dark:bg-[#1E212B] overflow-hidden shadow-sm m3-glass-surface m3-pretty-card m3-transition">
      <div className="px-4 py-3.5 border-b border-[#EAEEF6] dark:border-[#2A2F3C] flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl m3-icon-badge flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h4 className="font-display font-semibold text-[15px] text-[#1A1C1E] dark:text-[#E3E7F0] leading-snug">
              {place.name}
            </h4>
            {place.address && (
              <p className="text-[12.5px] text-[#5F6368] dark:text-[#A4ABB8] mt-0.5 leading-snug">
                {place.address}
              </p>
            )}
            {place.summary && (
              <p className="text-[12.5px] text-[#3B4048] dark:text-[#C5CAD4] mt-1.5 leading-relaxed">
                {place.summary}
              </p>
            )}
          </div>
        </div>
      </div>

      {hasCoords && (
        <div className="relative w-full h-56 sm:h-64 bg-[#E9EEF7] dark:bg-[#151821]">
          <iframe
            title={`${place.name} OpenStreetMap`}
            src={osmEmbedUrl}
            loading="lazy"
            className="w-full h-full border-0"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div className="absolute bottom-2.5 start-2.5 px-2.5 py-1 rounded-xl bg-white/92 dark:bg-[#181A22]/92 backdrop-blur-md border border-[#E0E4EE] dark:border-[#323746] text-[11px] font-mono text-[#1A1C1E] dark:text-[#E3E7F0] shadow-sm">
            {f.coordinatesLabel}: {lat.toFixed(5)}, {lon.toFixed(5)}
          </div>
        </div>
      )}

      <div className="px-3.5 py-3 flex flex-wrap items-center gap-2 bg-[#F8FAFD] dark:bg-[#181B24] border-t border-[#EAEEF6] dark:border-[#2A2F3C]">
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            backgroundColor: 'var(--m3-accent)',
            color: 'var(--m3-on-accent)',
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-2xl text-[13px] font-semibold shadow-sm hover:opacity-92 active:scale-[0.98] m3-transition"
        >
          <Navigation className="w-4 h-4" />
          <span>{f.openGoogleMaps}</span>
          <ExternalLink className="w-3.5 h-3.5 opacity-80" />
        </a>

        <a
          href={osmExternalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-2xl text-[12.5px] font-medium border border-[#DDE2EE] dark:border-[#303544] bg-white dark:bg-[#232631] text-[#1A1C1E] dark:text-[#E3E7F0] hover:bg-[#F1F4FA] dark:hover:bg-[#2B2F3D] m3-transition"
        >
          <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
          <span>{f.openOsm}</span>
          <ExternalLink className="w-3 h-3 opacity-70" />
        </a>
      </div>
    </div>
  );
};

export const SmartMusicCardList: React.FC<{
  tracks: MusicTrackCard[];
  language: ResponseLanguage;
}> = ({ tracks, language }) => {
  const f = getFeatureI18n(language);
  if (tracks.length === 0) return null;

  return (
    <div className="mt-3 space-y-2.5">
      {tracks.map((track, index) => {
        const query = `${track.artist} ${track.title}`.trim();
        const ytMusicUrl = `https://music.youtube.com/search?q=${encodeURIComponent(query)}`;
        const spotifyUrl = `https://open.spotify.com/search/${encodeURIComponent(query)}`;

        return (
          <div
            key={`${track.artist}-${track.title}-${index}`}
            className="rounded-[24px] border border-[#E0E4EE] dark:border-[#2C313E] bg-white dark:bg-[#1E212B] p-3.5 shadow-sm m3-glass-surface m3-pretty-card m3-transition"
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl m3-icon-badge flex items-center justify-center shrink-0">
                <Disc3 className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-display font-semibold text-[15px] text-[#1A1C1E] dark:text-[#E3E7F0] leading-snug">
                  {track.title}
                </h4>
                <p className="text-[13px] text-[#4A4F5A] dark:text-[#B5BCC9] mt-0.5">
                  {track.artist}
                  {track.album ? ` · ${track.album}` : ''}
                </p>
                {track.mood && (
                  <span
                    style={{
                      backgroundColor: 'var(--m3-accent-soft)',
                      color: 'var(--m3-accent-ink)',
                    }}
                    className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-xl text-[11.5px] font-medium"
                  >
                    <Sparkles className="w-3 h-3" />
                    {track.mood}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-[#EAEEF6] dark:border-[#2A2F3C] flex flex-wrap gap-2">
              <a
                href={ytMusicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-2xl text-[12.5px] font-semibold bg-[#FF0033]/10 dark:bg-[#FF3355]/18 text-[#C80028] dark:text-[#FF8A9E] border border-[#FF0033]/20 hover:bg-[#FF0033]/16 m3-transition"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{f.youtubeMusicBtn}</span>
                <ExternalLink className="w-3 h-3 opacity-75" />
              </a>

              <a
                href={spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-2xl text-[12.5px] font-semibold bg-[#1DB954]/12 dark:bg-[#1DB954]/20 text-[#127A37] dark:text-[#6EE799] border border-[#1DB954]/25 hover:bg-[#1DB954]/20 m3-transition"
              >
                <Disc3 className="w-3.5 h-3.5" />
                <span>{f.spotifyBtn}</span>
                <ExternalLink className="w-3 h-3 opacity-75" />
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const SmartShoppingCardList: React.FC<{
  products: ShoppingProductCard[];
  language: ResponseLanguage;
}> = ({ products, language }) => {
  const f = getFeatureI18n(language);
  if (products.length === 0) return null;

  return (
    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {products.map((item, index) => {
        const searchTerm = (item.searchQuery || `${item.name} ${item.store}`).trim();
        const shoppingUrl = `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(searchTerm)}`;

        return (
          <div
            key={`${item.name}-${item.store}-${index}`}
            className="rounded-[24px] border border-[#E0E4EE] dark:border-[#2C313E] bg-white dark:bg-[#1E212B] p-3.5 shadow-sm flex flex-col justify-between m3-glass-surface m3-pretty-card m3-transition"
          >
            <div>
              <div className="flex items-start gap-2.5">
                <div className="w-10 h-10 rounded-2xl m3-icon-badge flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-display font-semibold text-[14.5px] text-[#1A1C1E] dark:text-[#E3E7F0] leading-snug">
                    {item.name}
                  </h4>
                  <div className="flex items-center gap-1.5 mt-1 text-[12.5px] text-[#5F6368] dark:text-[#A4ABB8]">
                    <Store className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.store}</span>
                  </div>
                </div>
              </div>

              {item.priceRange && (
                <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[12.5px] font-semibold">
                  <Tag className="w-3.5 h-3.5" />
                  <span>{item.priceRange}</span>
                </div>
              )}

              {item.note && (
                <p className="mt-2 text-[12.5px] text-[#4A4F5A] dark:text-[#B5BCC9] leading-relaxed">
                  {item.note}
                </p>
              )}
            </div>

            <div className="mt-3 pt-2.5 border-t border-[#EAEEF6] dark:border-[#2A2F3C]">
              <a
                href={shoppingUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-2xl text-[12.5px] font-semibold hover:opacity-92 active:scale-[0.98] m3-transition"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{f.findProductBtn}</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const SmartGifPlayerCard: React.FC<{
  frames: string[];
  gifDataUrl?: string;
  prompt?: string;
  language: ResponseLanguage;
}> = ({ frames, gifDataUrl, prompt, language }) => {
  const f = getFeatureI18n(language);
  const [isPlaying, setIsPlaying] = useState(true);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isEncoding, setIsEncoding] = useState(false);

  const safeFrames = frames.filter(Boolean);

  useEffect(() => {
    if (!isPlaying || safeFrames.length <= 1) return;
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % safeFrames.length);
    }, 380);
    return () => window.clearInterval(timer);
  }, [isPlaying, safeFrames.length]);

  useEffect(() => {
    if (frameIndex >= safeFrames.length) {
      setFrameIndex(0);
    }
  }, [frameIndex, safeFrames.length]);

  if (safeFrames.length === 0) return null;

  const currentFrame = safeFrames[frameIndex] ?? safeFrames[0];
  const frameLabel = f.gifFrameOf
    .replace('{curr}', String(frameIndex + 1))
    .replace('{total}', String(safeFrames.length));

  const handleDownloadGif = async () => {
    let targetUrl = gifDataUrl;
    if (!targetUrl) {
      setIsEncoding(true);
      try {
        targetUrl = (await encodeFramesToGifDataUrl(safeFrames)) ?? undefined;
      } finally {
        setIsEncoding(false);
      }
    }
    if (!targetUrl) return;
    const link = document.createElement('a');
    link.href = targetUrl;
    link.download = `oretm-gif-${Date.now()}.gif`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="mt-2.5 max-w-md rounded-[24px] border border-[#E0E4EE] dark:border-[#2C313E] bg-white dark:bg-[#1E212B] overflow-hidden shadow-sm m3-glass-surface m3-pretty-card m3-transition">
      <div className="relative bg-[#EFF3FA] dark:bg-[#14161E]">
        <img
          src={currentFrame}
          alt={prompt || 'ORETM AI GIF'}
          className="w-full max-h-[340px] object-cover block"
        />

        <div className="absolute top-3 start-3 flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/65 backdrop-blur-md text-white text-[11px] font-semibold">
          <Film className="w-3.5 h-3.5" />
          <span>GIF</span>
          <span className="opacity-80">· {frameLabel}</span>
        </div>

        <div className="absolute top-3 end-3 px-2.5 py-1 rounded-xl bg-black/55 backdrop-blur-md text-white text-[11px] font-medium">
          {isPlaying ? f.gifPlaying : f.gifPaused}
        </div>
      </div>

      <div className="px-3.5 py-3 flex items-center justify-between gap-2 bg-[#F8FAFD] dark:bg-[#181B24] border-t border-[#EAEEF6] dark:border-[#2A2F3C]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-2xl border border-[#DCE1EE] dark:border-[#313646] bg-white dark:bg-[#232631] text-[12.5px] font-medium text-[#1A1C1E] dark:text-[#E3E7F0] hover:bg-[#F1F4FA] dark:hover:bg-[#2B2F3D] m3-transition"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                <span>{f.gifPaused}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>{f.gifPlaying}</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-1 px-1">
            {safeFrames.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setFrameIndex(idx);
                }}
                aria-label={`Frame ${idx + 1}`}
                className="min-w-[20px] min-h-[44px] flex items-center justify-center"
              >
                <span
                  style={
                    idx === frameIndex
                      ? { backgroundColor: 'var(--m3-accent)' }
                      : undefined
                  }
                  className={`block rounded-full transition-all ${
                    idx === frameIndex
                      ? 'w-4 h-2'
                      : 'w-2 h-2 bg-[#CBD2E0] dark:bg-[#414758]'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadGif}
          disabled={isEncoding}
          style={{
            backgroundColor: 'var(--m3-accent)',
            color: 'var(--m3-on-accent)',
          }}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-2xl text-[12.5px] font-semibold hover:opacity-92 active:scale-[0.98] disabled:opacity-60 m3-transition"
        >
          <Download className="w-4 h-4" />
          <span>{f.downloadGif}</span>
        </button>
      </div>
    </div>
  );
};
