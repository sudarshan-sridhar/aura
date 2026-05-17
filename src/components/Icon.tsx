// Custom 24x24 icon set mirroring `Ico` from aura-tokens.jsx.
// Stroke 1.6 default, round caps. No emoji anywhere in the app.

import React from 'react';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import { colors } from '../theme/tokens';

export type IconName =
  | 'home' | 'sparkle' | 'camera' | 'list' | 'gear'
  | 'mic' | 'plus' | 'pin' | 'snapshot' | 'recal' | 'homeArm' | 'estop' | 'send'
  | 'menu' | 'search' | 'bell' | 'back' | 'forward' | 'close' | 'info'
  | 'play' | 'chevR' | 'chevD' | 'speaker' | 'bolt'
  | 'wifi' | 'bluetooth' | 'chip' | 'grip' | 'tool' | 'cube' | 'chess' | 'armSigil';

interface Props {
  name: IconName;
  size?: number;
  color?: string;
  filled?: boolean;
  stroke?: number;
}

export const Icon: React.FC<Props> = ({
  name,
  size = 24,
  color = colors.text,
  filled = false,
  stroke = 1.6,
}) => {
  const c = color;
  const sw = stroke;
  const fillCol = filled ? c : 'none';
  // Common path props.
  const p = {
    fill: 'none' as const,
    stroke: c,
    strokeWidth: sw,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  let body: React.ReactNode = null;

  switch (name) {
    case 'home':
      body = (
        <Path d="M4 11.5L12 4.5L20 11.5V19.5C20 20.05 19.55 20.5 19 20.5H14.5V14.5H9.5V20.5H5C4.45 20.5 4 20.05 4 19.5V11.5Z" {...p} fill={fillCol} />
      );
      break;
    case 'sparkle':
      body = (
        <G>
          <Path d="M12 3L13.6 8.4L19 10L13.6 11.6L12 17L10.4 11.6L5 10L10.4 8.4L12 3Z" {...p} fill={fillCol} />
          <Path d="M18.5 15.5L19.2 17.3L21 18L19.2 18.7L18.5 20.5L17.8 18.7L16 18L17.8 17.3L18.5 15.5Z" {...p} fill={fillCol} />
        </G>
      );
      break;
    case 'camera':
      body = (
        <G>
          <Rect x={3} y={6.5} width={18} height={13} rx={2} {...p} fill={fillCol} />
          <Circle cx={12} cy={13} r={3.5} {...p} />
          <Path d="M9 6.5L10 4.5H14L15 6.5" {...p} />
        </G>
      );
      break;
    case 'list':
      body = <Path d="M4 7H20M4 12H20M4 17H14" {...p} />;
      break;
    case 'gear':
      body = (
        <G>
          <Circle cx={12} cy={12} r={3} {...p} fill={fillCol} />
          <Path d="M12 3V5M12 19V21M3 12H5M19 12H21M5.6 5.6L7 7M17 17L18.4 18.4M5.6 18.4L7 17M17 7L18.4 5.6" {...p} />
        </G>
      );
      break;
    case 'mic':
      body = (
        <G>
          <Rect x={9} y={3.5} width={6} height={11} rx={3} {...p} />
          <Path d="M5.5 11.5C5.5 15 8.5 17.5 12 17.5C15.5 17.5 18.5 15 18.5 11.5M12 17.5V20.5M8.5 20.5H15.5" {...p} />
        </G>
      );
      break;
    case 'plus':
      body = <Path d="M12 5V19M5 12H19" {...p} />;
      break;
    case 'pin':
      body = <Path d="M12 2.5L14.5 8L20 9L16 13L17 19L12 16L7 19L8 13L4 9L9.5 8L12 2.5Z" {...p} fill={fillCol} />;
      break;
    case 'snapshot':
      body = (
        <G>
          <Rect x={3} y={6.5} width={18} height={13} rx={2} {...p} />
          <Circle cx={12} cy={13} r={3.5} {...p} />
          <Circle cx={17} cy={10} r={0.7} fill={c} />
        </G>
      );
      break;
    case 'recal':
      body = (
        <G>
          <Path d="M4 12C4 7.6 7.6 4 12 4C15.3 4 18.1 6 19.3 8.8M20 12C20 16.4 16.4 20 12 20C8.7 20 5.9 18 4.7 15.2" {...p} />
          <Path d="M19.3 4V8.8H14.5M4.7 20V15.2H9.5" {...p} />
        </G>
      );
      break;
    case 'homeArm':
      body = (
        <G>
          <Path d="M5 18H19M7 18V11M17 18V14M7 11L10 8L13 11M13 11L15.5 9L17 11M17 11V14" {...p} />
          <Circle cx={10} cy={8} r={1} fill={c} />
          <Circle cx={15.5} cy={9} r={0.8} fill={c} />
        </G>
      );
      break;
    case 'estop':
      body = (
        <G>
          <Circle cx={12} cy={12} r={8.5} {...p} />
          <Rect x={8.5} y={8.5} width={7} height={7} rx={1} fill={c} />
        </G>
      );
      break;
    case 'menu':
      body = <Path d="M4 7H20M4 12H20M4 17H20" {...p} />;
      break;
    case 'search':
      body = (
        <G>
          <Circle cx={11} cy={11} r={6} {...p} />
          <Path d="M16 16L20 20" {...p} />
        </G>
      );
      break;
    case 'bell':
      body = (
        <G>
          <Path d="M6 16.5C6 16.5 7.5 15 7.5 11.5C7.5 8.5 9.5 6 12 6C14.5 6 16.5 8.5 16.5 11.5C16.5 15 18 16.5 18 16.5H6Z" {...p} />
          <Path d="M10 19.5C10.3 20.4 11.1 21 12 21C12.9 21 13.7 20.4 14 19.5" {...p} />
        </G>
      );
      break;
    case 'back':
      body = <Path d="M15 5L8 12L15 19" {...p} />;
      break;
    case 'forward':
      body = <Path d="M9 5L16 12L9 19" {...p} />;
      break;
    case 'close':
      body = <Path d="M6 6L18 18M18 6L6 18" {...p} />;
      break;
    case 'info':
      body = (
        <G>
          <Circle cx={12} cy={12} r={8.5} {...p} />
          <Path d="M12 11V16M12 8.2V8.5" {...p} />
        </G>
      );
      break;
    case 'play':
      body = <Path d="M7 5L18 12L7 19V5Z" {...p} fill={fillCol} />;
      break;
    case 'send':
      body = <Path d="M4 12L20 4L13 20L11 13L4 12Z" {...p} fill={fillCol} />;
      break;
    case 'chevR':
      body = <Path d="M9 6L15 12L9 18" {...p} />;
      break;
    case 'chevD':
      body = <Path d="M6 9L12 15L18 9" {...p} />;
      break;
    case 'speaker':
      body = (
        <G>
          <Path d="M5 9V15H8L13 19V5L8 9H5Z" {...p} />
          <Path d="M16 9C17 10 17 14 16 15" {...p} />
        </G>
      );
      break;
    case 'bolt':
      body = <Path d="M13 3L5 13H11L10 21L19 11H13L13 3Z" {...p} fill={fillCol} />;
      break;
    case 'wifi':
      body = (
        <G>
          <Path d="M3 9C7 5 17 5 21 9M6 12C9 9.5 15 9.5 18 12M9 15C10.5 13.5 13.5 13.5 15 15" {...p} />
          <Circle cx={12} cy={18} r={1} fill={c} />
        </G>
      );
      break;
    case 'bluetooth':
      body = <Path d="M8 6L16 13L12 17V7L16 11L8 18" {...p} />;
      break;
    case 'chip':
      body = (
        <G>
          <Rect x={6} y={6} width={12} height={12} rx={2} {...p} />
          <Path d="M9 3V5M12 3V5M15 3V5M9 19V21M12 19V21M15 19V21M3 9H5M3 12H5M3 15H5M19 9H21M19 12H21M19 15H21" {...p} />
        </G>
      );
      break;
    case 'grip':
      body = (
        <G>
          <Circle cx={9} cy={6} r={1.2} fill={c} />
          <Circle cx={15} cy={6} r={1.2} fill={c} />
          <Circle cx={9} cy={12} r={1.2} fill={c} />
          <Circle cx={15} cy={12} r={1.2} fill={c} />
          <Circle cx={9} cy={18} r={1.2} fill={c} />
          <Circle cx={15} cy={18} r={1.2} fill={c} />
        </G>
      );
      break;
    case 'tool':
      body = (
        <Path
          d="M15 4C13 4 11.5 6 12 8L4.5 15.5C3.8 16.2 3.8 17.3 4.5 18L6 19.5C6.7 20.2 7.8 20.2 8.5 19.5L16 12C18 12.5 20 11 20 9C20 8.5 19.9 8 19.7 7.5L17 10L14 7L16.5 4.3C16 4.1 15.5 4 15 4Z"
          {...p}
        />
      );
      break;
    case 'cube':
      body = (
        <G>
          <Path d="M12 3L20 7V17L12 21L4 17V7L12 3Z" {...p} />
          <Path d="M4 7L12 11L20 7M12 11V21" {...p} />
        </G>
      );
      break;
    case 'chess':
      body = (
        <G>
          <Path d="M10 4H14V6L13 7V9H15V11H9V9H11V7L10 6V4Z" {...p} />
          <Path d="M8 11H16L15 17H9L8 11Z" {...p} />
          <Path d="M7 17H17V20H7V17Z" {...p} />
        </G>
      );
      break;
    case 'armSigil':
      body = (
        <G>
          <Path d="M4 19H20M6 19V14L10 9M10 9L14 13M10 9V6M14 13L17 10M14 13V15M17 10L19 8" {...p} />
          <Circle cx={10} cy={9} r={1.3} fill={c} />
          <Circle cx={14} cy={13} r={1} fill={c} />
          <Circle cx={17} cy={10} r={0.9} fill={c} />
        </G>
      );
      break;
    default:
      body = <Circle cx={12} cy={12} r={6} fill="none" stroke={c} strokeWidth={sw} />;
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {body}
    </Svg>
  );
};
