// Re-export shim so design-aligned imports work alongside legacy Icon.
// The actual SVG paths live in ../Icon.tsx (identical set, same names).

import { Icon, type IconName } from '../Icon';

export const Ico = Icon;
export type IcoName = IconName;
export default Ico;
