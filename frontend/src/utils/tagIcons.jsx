import React from 'react';
import {
  Paintbrush,
  Smartphone,
  Globe,
  Layout,
  Box,
  PenTool,
  Sparkles,
  Type,
  Layers,
  Cpu,
  Image as ImageIcon,
  Palette,
  Tag as TagIcon,
} from 'lucide-react';

export const getTagIcon = (iconName, className = 'w-3.5 h-3.5') => {
  switch (iconName) {
    case 'brush':
      return <Paintbrush className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'layout':
      return <Layout className={className} />;
    case 'box':
      return <Box className={className} />;
    case 'pen-tool':
      return <PenTool className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'type':
      return <Type className={className} />;
    case 'figma':
      return <Palette className={className} />;
    case 'blender':
      return <Box className={className} />;
    case 'illustrator':
      return <PenTool className={className} />;
    case 'photoshop':
      return <ImageIcon className={className} />;
    default:
      return <TagIcon className={className} />;
  }
};
