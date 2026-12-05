import type { ImageStylePresetId } from '../types/chat';

export interface ImageStylePresetMeta {
  id: Exclude<ImageStylePresetId, 'none' | 'custom'>;
  promptTags: string;
  gradient: string;
  accentHex: string;
  iconKey: string;
}

export const IMAGE_STYLE_PRESETS: ImageStylePresetMeta[] = [
  {
    id: 'stickers',
    promptTags: 'die-cut vinyl sticker design, thick clean white border, crisp vector art, isolated on clean background, vibrant flat shading',
    gradient: 'linear-gradient(135deg, #FF9FEA 0%, #FFE066 100%)',
    accentHex: '#E040FB',
    iconKey: 'tag',
  },
  {
    id: 'schema',
    promptTags: 'technical infographic schematic diagram, blueprint layout, clean labeled callout lines, crisp vector diagram, organized visual hierarchy',
    gradient: 'linear-gradient(135deg, #2563EB 0%, #38BDF8 100%)',
    accentHex: '#2563EB',
    iconKey: 'compass',
  },
  {
    id: 'timeline',
    promptTags: 'editorial illustrated chronological timeline infographic, sequential milestones connected along clean visual path, clear structure, modern flat editorial illustration',
    gradient: 'linear-gradient(135deg, #0EA5E9 0%, #6366F1 100%)',
    accentHex: '#0EA5E9',
    iconKey: 'clock',
  },
  {
    id: 'anime',
    promptTags: 'high-quality modern anime key visual, cel-shaded artwork, expressive lighting, Makoto Shinkai and Studio Ghibli inspired atmospheric detail',
    gradient: 'linear-gradient(135deg, #F472B6 0%, #818CF8 100%)',
    accentHex: '#EC4899',
    iconKey: 'sparkle',
  },
  {
    id: 'graffiti',
    promptTags: 'bold urban street-art graffiti mural, spray paint drips, dynamic wildstyle aerosol lettering and character art on textured brick wall',
    gradient: 'linear-gradient(135deg, #F97316 0%, #EC4899 100%)',
    accentHex: '#F97316',
    iconKey: 'style',
  },
  {
    id: 'graphics',
    promptTags: 'sleek modern digital graphic art, bold geometric composition, rich color harmony, sharp studio digital painting, ArtStation trending',
    gradient: 'linear-gradient(135deg, #6366F1 0%, #22D3EE 100%)',
    accentHex: '#6366F1',
    iconKey: 'layers',
  },
  {
    id: 'handdrawn',
    promptTags: 'expressive hand-drawn freehand sketchbook illustration, organic natural strokes, warm artistic paper texture, lively gestural linework',
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #FDE68A 100%)',
    accentHex: '#D97706',
    iconKey: 'pen',
  },
  {
    id: 'pencil',
    promptTags: 'detailed graphite pencil drawing on textured cream sketch paper, realistic cross-hatching shading, soft charcoal smudge depth',
    gradient: 'linear-gradient(135deg, #64748B 0%, #CBD5E1 100%)',
    accentHex: '#475569',
    iconKey: 'pencil',
  },
  {
    id: 'pen',
    promptTags: 'crisp fineliner ink pen sketch, monochrome architectural ink linework, fine stippling and hatching contrast on white paper',
    gradient: 'linear-gradient(135deg, #1E293B 0%, #64748B 100%)',
    accentHex: '#1E293B',
    iconKey: 'wand',
  },
  {
    id: 'cartoon',
    promptTags: 'Pixar and Disney 3D animated movie style, charming stylized proportions, soft subsurface scattering, warm cinematic studio lighting',
    gradient: 'linear-gradient(135deg, #34D399 0%, #3B82F6 100%)',
    accentHex: '#10B981',
    iconKey: 'smile',
  },
  {
    id: 'cutaway',
    promptTags: 'isometric architectural cutaway cross-section illustration, intricate visible interior chambers and mechanics, ultra-clean miniature diorama detail',
    gradient: 'linear-gradient(135deg, #14B8A6 0%, #0F766E 100%)',
    accentHex: '#0D9488',
    iconKey: 'layers',
  },
  {
    id: 'threeD',
    promptTags: 'ultra-detailed 3D Octane Render, Unreal Engine 5 physically based materials, global illumination, ray-traced reflections, volumetric depth',
    gradient: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
    accentHex: '#8B5CF6',
    iconKey: 'gem',
  },
  {
    id: 'upscale',
    promptTags: '8K Ultra HD photorealistic masterpiece, extreme micro-detail texture fidelity, tack-sharp focus, RAW photograph clarity, HDR dynamic range',
    gradient: 'linear-gradient(135deg, #10B981 0%, #A3E635 100%)',
    accentHex: '#059669',
    iconKey: 'search',
  },
  {
    id: 'retro90s',
    promptTags: 'authentic 1990s retro aesthetic, nostalgic VHS camcorder analog film grain, warm CRT scanline glow, vintage 90s magazine color palette',
    gradient: 'linear-gradient(135deg, #F43F5E 0%, #F59E0B 100%)',
    accentHex: '#E11D48',
    iconKey: 'film',
  },
  {
    id: 'cyberpunk',
    promptTags: 'futuristic neon cyberpunk cityscape aesthetic, rain-slicked reflections, magenta and cyan holographic glow, dramatic sci-fi atmosphere',
    gradient: 'linear-gradient(135deg, #06B6D4 0%, #D946EF 100%)',
    accentHex: '#D946EF',
    iconKey: 'zap',
  },
  {
    id: 'pixelart',
    promptTags: 'crisp retro 16-bit pixel art sprite scene, clean pixel grid alignment, curated nostalgic palette, charming indie game aesthetic',
    gradient: 'linear-gradient(135deg, #4ADE80 0%, #FACC15 100%)',
    accentHex: '#16A34A',
    iconKey: 'game',
  },
  {
    id: 'watercolor',
    promptTags: 'delicate translucent watercolor painting on cold-press cotton paper, soft pigment blooms, gentle wet-on-wet color bleeds, airy washes',
    gradient: 'linear-gradient(135deg, #FB7185 0%, #60A5FA 100%)',
    accentHex: '#3B82F6',
    iconKey: 'brush',
  },
  {
    id: 'cinematic',
    promptTags: 'cinematic 35mm anamorphic film still, dramatic golden-hour lighting, shallow depth of field bokeh, subtle film color grading, IMAX composition',
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #4338CA 100%)',
    accentHex: '#4338CA',
    iconKey: 'film',
  },
];

export function normalizeImageStylePreset(raw: unknown): ImageStylePresetId {
  if (raw === 'none' || raw === 'custom') return raw;
  if (typeof raw === 'string' && IMAGE_STYLE_PRESETS.some((p) => p.id === raw)) {
    return raw as ImageStylePresetId;
  }
  return 'none';
}

export function getImageStylePresetMeta(id: ImageStylePresetId): ImageStylePresetMeta | null {
  if (id === 'none' || id === 'custom') return null;
  return IMAGE_STYLE_PRESETS.find((p) => p.id === id) ?? null;
}

export function applyImageStyleToPrompt(
  prompt: string,
  presetId: ImageStylePresetId,
  customStylePrompt?: string
): string {
  const clean = prompt.trim();
  if (!clean || presetId === 'none') return clean;
  if (presetId === 'custom') {
    const custom = (customStylePrompt || '').trim();
    if (!custom) return clean;
    return `${clean}, ${custom}`;
  }
  const meta = getImageStylePresetMeta(presetId);
  if (!meta) return clean;
  return `${clean}, ${meta.promptTags}`;
}
