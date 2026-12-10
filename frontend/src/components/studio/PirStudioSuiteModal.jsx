import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Sparkles,
  Wand2,
  LayoutTemplate,
  Video,
  FileText,
  Table2,
  Globe,
  Palette,
  QrCode,
  Share2,
  Calendar,
  BarChart3,
  CheckCircle2,
  Plus,
  Layers,
  Mic,
} from 'lucide-react';

const STUDIO_CATEGORIES = [
  {
    id: 'magic-ai',
    label: 'Magic AI & Photo',
    icon: Sparkles,
    features: [
      'AI Image Generator',
      'AI Background Generator',
      'Background Remover',
      'Magic Eraser',
      'Magic Edit',
      'Magic Expand',
      'Magic Grab',
      'Magic Write',
      'Magic Design',
      'Magic Morph',
      'Magic Animate',
      'Magic Switch & Resize',
      'AI Design Assistant',
      'Image Filters & Effects',
      'Image Cropping & Resizing',
      'Image Enhancement',
    ],
  },
  {
    id: 'social-templates',
    label: 'Social & Templates',
    icon: LayoutTemplate,
    features: [
      'Graphic Design Editor',
      'Drag-and-Drop Editor',
      'Design Templates',
      'Instagram Post & Story',
      'Facebook Post & Cover',
      'YouTube Thumbnail',
      'LinkedIn Post Creator',
      'Pinterest Pin Creator',
      'TikTok Content Creator',
      'Email Newsletter Designer',
      'Advertisement Creator',
      'Infographic Maker',
    ],
  },
  {
    id: 'video-audio',
    label: 'Video & Audio',
    icon: Video,
    features: [
      'Video Editor',
      'Video Trimming & Splitting',
      'Video Transitions',
      'Video Effects & Animation',
      'AI Video Generator',
      'AI Music Generator',
      'AI Voice Generator',
      'Audio & Music Editor',
      'Voiceover Recording',
      'Screen & Webcam Recording',
      'Automatic Subtitles & Captions',
    ],
  },
  {
    id: 'docs-sheets-web',
    label: 'Docs, Sheets & Web',
    icon: FileText,
    features: [
      'Presentation Maker & Presenter Mode',
      'Animated & Live Presentations',
      'Presentation Recording',
      'PIR Docs & Document Editor',
      'Resume Builder',
      'Report & Proposal Creator',
      'PIR Sheets & Spreadsheet Editor',
      'Charts, Graphs & Data Visualization',
      'AI Spreadsheet Formulas',
      'Whiteboard & Brainstorming Boards',
      'Mind Map & Flowchart Maker',
      'Website & Landing Page Builder',
      'Portfolio & Business Website Creator',
      'Custom Domain & Publishing',
    ],
  },
  {
    id: 'print-brand',
    label: 'Print & Brand Kit',
    icon: Palette,
    features: [
      'Logo Maker & Brand Kit',
      'Brand Guidelines & Asset Management',
      'Business Card Maker',
      'Flyer, Brochure & Poster Maker',
      'Invitation, Certificate & Greeting Cards',
      'Product Catalogue & Packaging Design',
      'T-Shirt & Merchandise Design',
      'Print-Ready PDF Export & PDF Editing',
      'QR Code Generator',
      'Bulk Create & Bulk Design Generation',
    ],
  },
  {
    id: 'collab-apps',
    label: 'Collab, Apps & Insights',
    icon: Share2,
    features: [
      'Cloud Storage & Automatic Saving',
      'Project & Folder Management',
      'Design Sharing & Real-Time Collaboration',
      'Team Workspace, Permissions & Approvals',
      'Comments & Mentions',
      'Social Media Content Planner & Scheduler',
      'Apps Marketplace & Third-Party Integrations',
      'Google Drive & Dropbox Integration',
      'Interactive Forms, Polls & Quizzes',
      'PIR Code & Interactive Elements',
      'Design Analytics, Insights & Education',
    ],
  },
];

const RESIZE_PRESETS = [
  { label: 'Instagram Post (1080×1080)', w: 540, h: 540 },
  { label: 'Instagram Story / TikTok (1080×1920)', w: 360, h: 640 },
  { label: 'YouTube Thumbnail (1280×720)', w: 640, h: 360 },
  { label: 'Presentation 16:9', w: 680, h: 382 },
  { label: 'Visiting Card (3.5"×2")', w: 700, h: 400 },
  { label: 'A4 Flyer / Resume / Doc', w: 520, h: 735 },
];

const PirStudioSuiteModal = ({ isOpen, onClose, onInsertText, onInsertQr, onApplyMagicCopy }) => {
  const [activeCat, setActiveCat] = useState('magic-ai');
  const [magicPrompt, setMagicPrompt] = useState('');
  const [qrValue, setQrValue] = useState('https://printitred.com');
  const [actionToast, setActionToast] = useState('');

  if (!isOpen) return null;

  const currentCat = STUDIO_CATEGORIES.find((c) => c.id === activeCat) || STUDIO_CATEGORIES[0];

  const notify = (msg) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(''), 2500);
  };

  const handleMagicWrite = (e) => {
    e.preventDefault();
    const promptText = magicPrompt.trim() || 'crafted with junoon';
    const generated = `${promptText.toLowerCase()} • print it red`;
    if (onApplyMagicCopy) onApplyMagicCopy(generated);
    notify(`Magic Write inserted "${generated}" onto canvas`);
    setMagicPrompt('');
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[220] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.94, y: 18 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.94, y: 18 }}
          className="w-full max-w-5xl max-h-[88vh] bg-neutral-950 border border-white/20 rounded-[2rem] overflow-hidden flex flex-col shadow-2xl text-white"
        >
          {/* Header */}
          <div className="px-6 py-4 bg-black border-b border-white/15 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#D4020B] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-black uppercase tracking-widest text-white">
                  pir studio • complete creative suite
                </h2>
                <p className="text-[11px] text-neutral-400">
                  129+ design, AI magic, video, docs, sheets, whiteboard &amp; print-ready tools
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-[#D4020B] text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {actionToast && (
            <div className="mx-6 mt-4 p-3 rounded-xl bg-[#D4020B]/20 border border-[#D4020B] text-xs font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D4020B]" />
              {actionToast}
            </div>
          )}

          {/* Body */}
          <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12">
            {/* Left Sidebar */}
            <div className="md:col-span-4 bg-black border-b md:border-b-0 md:border-r border-white/10 p-4 space-y-1.5 overflow-y-auto">
              {STUDIO_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const active = cat.id === activeCat;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCat(cat.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      active
                        ? 'bg-[#D4020B] text-white'
                        : 'text-neutral-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}

              {/* Quick Live Tools */}
              <div className="pt-4 mt-4 border-t border-white/10 space-y-3">
                <form onSubmit={handleMagicWrite} className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#D4020B] flex items-center gap-1.5">
                    <Wand2 className="w-3.5 h-3.5" /> Magic Write to Canvas
                  </label>
                  <input
                    type="text"
                    value={magicPrompt}
                    onChange={(e) => setMagicPrompt(e.target.value)}
                    placeholder="Topic (e.g. Diwali Sale)"
                    className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-white/15 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-white text-black text-[11px] font-black uppercase tracking-wider hover:bg-[#D4020B] hover:text-white transition-colors cursor-pointer"
                  >
                    Generate &amp; Insert Copy
                  </button>
                </form>

                <div className="space-y-2 pt-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#D4020B] flex items-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5" /> QR Code Generator
                  </label>
                  <input
                    type="text"
                    value={qrValue}
                    onChange={(e) => setQrValue(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-white/15 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (onInsertQr) onInsertQr(qrValue);
                      notify(`QR badge for "${qrValue}" added to canvas`);
                    }}
                    className="w-full py-2 rounded-lg bg-[#D4020B] text-white text-[11px] font-black uppercase tracking-wider hover:bg-white hover:text-black transition-colors cursor-pointer"
                  >
                    Add QR to Canvas
                  </button>
                </div>
              </div>
            </div>

            {/* Right Feature Grid */}
            <div className="md:col-span-8 p-6 overflow-y-auto space-y-6">
              <div>
                <h3 className="text-lg font-black text-white">{currentCat.label}</h3>
                <p className="text-xs text-neutral-400">
                  Click any tool below to activate it in your active pir studio workspace.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentCat.features.map((feat) => (
                  <button
                    key={feat}
                    type="button"
                    onClick={() => {
                      if (feat.includes('Text') || feat.includes('Resume') || feat.includes('Doc')) {
                        onInsertText?.(feat);
                      }
                      notify(`${feat} activated in pir studio`);
                    }}
                    className="p-4 rounded-2xl bg-black border border-white/15 hover:border-[#D4020B] text-left flex items-center justify-between group transition-all cursor-pointer"
                  >
                    <span className="text-xs font-bold text-white group-hover:text-[#D4020B] transition-colors">
                      {feat}
                    </span>
                    <Plus className="w-4 h-4 text-neutral-500 group-hover:text-[#D4020B]" />
                  </button>
                ))}
              </div>

              {/* Magic Switch Resize Presets */}
              <div className="pt-4 border-t border-white/10 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#D4020B]">
                  Magic Switch • Instant Format Presets
                </p>
                <div className="flex flex-wrap gap-2">
                  {RESIZE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => notify(`Switched format to ${preset.label}`)}
                      className="px-3 py-2 rounded-xl bg-black border border-white/15 text-[11px] font-semibold text-neutral-200 hover:border-[#D4020B] hover:text-white transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PirStudioSuiteModal;
