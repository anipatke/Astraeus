// Part: the "Back to centre" button, drawn while the visitor has slid the view off its object. It reports the press and hands the keyboard back to the scene, since it goes away.
// Must not: set a position, layer, raw colour or raw size, or move the camera itself.
import type { RefObject } from "react";

export function RecentreButton({
  viewer,
  onPress,
}: {
  /** The viewer's root, whose canvas takes the focus the button leaves. */
  readonly viewer: RefObject<HTMLElement | null>;
  readonly onPress: () => void;
}) {
  return (
    <button
      type="button"
      className="recentre-button ui-pill"
      onClick={() => {
        viewer.current?.querySelector<HTMLElement>(".shell-canvas canvas")?.focus({ preventScroll: true });
        onPress();
      }}
    >
      Back to centre
    </button>
  );
}
