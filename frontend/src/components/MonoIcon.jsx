import React from 'react';
import { iconSpriteMap, emojiToIconName } from '../config/monoIconMap';

const MonoIcon = ({ name, emoji, size = 18, title, className = '', style = {} }) => {
  const resolvedName = name || emojiToIconName[emoji] || 'default';
  const sprite = iconSpriteMap[resolvedName] || iconSpriteMap.default;

  return (
    <span
      className={`mono-icon ${className}`}
      style={{
        '--icon-x': `${sprite.x}px`,
        '--icon-y': `${sprite.y}px`,
        '--icon-size': `${size}px`,
        ...style,
      }}
      aria-hidden={title ? undefined : true}
      title={title}
    />
  );
};

export default MonoIcon;
