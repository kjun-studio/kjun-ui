# @kjun-ui/native

Shared KJUN UI geometry, state and interaction contracts. Your app supplies colors and fonts.

Wrap the app in `<KjunProvider colors={appColors} fontFamily={appFont}>`. `colors` must supply the 27 core roles in `KjunColors<ColorValue>`; Component roles are optional and fall back to app-supplied roles. The app maps its existing tokens and owns mode changes. Missing Provider/colors produce an error. `useKjunStyles()` reads the nearest values. Nested Providers inherit the parent font unless overridden; the root uses the system font when omitted. Load custom fonts in the app.

No CSS import is needed. Native Web is a preview; iOS/Android device verification has not been performed.

Browser bundlers use the `browser` export and require React DOM matching React. This preview keeps Modal·Drawer content mounted during interrupted exits while their browser windows are reordered. The device entry has no React DOM dependency and retains the platform Modal host; browser results do not certify device window behavior.

Project color and font setup: https://ui.kjun.dev/styling.

Install: `npm install @kjun-ui/native @kjun-ui/tokens @kjun-ui/icons react-native-svg`

For coding agents: `llms.txt` lists every component with a one-line summary, and `docs/<component>.md` gives its behavior, basic usage, props and platform notes for this installed version.

Peer requirements: `react` `^19.2.3`, `react-native` `>=0.86.3` and `react-native-svg` `^15.15.5`. `react-dom` `^19.2.3` is an optional peer, needed only for the browser entry.

## Provider options

`KjunProvider` also accepts:

- `fontFamily` / `numericFontFamily`: one family name, or names by weight such as `{ 400: "Pretendard-Regular", 700: "Pretendard-Bold" }` for Android and Expo, where each weight is a separate family (`KjunFontFamily`).
- `locale`: a BCP 47 tag such as `"en-US"` for KJUN's own copy and Intl formats. Without it KJUN stays Korean.
- `messages`: `Partial<KjunMessages>` that replaces part of KJUN's copy, for example with the app's translations. `kjunMessagesKo` and `kjunMessagesEn` are exported as starting points.
- `safeArea`: `{ top?: number; bottom?: number }` in px, for example from `react-native-safe-area-context`, for toasts, modals, menus and edge components.
- `icons`: the project icon registry described below.

The root Provider requires `colors`; a nested Provider may omit them to inherit its parent's, for example to change only `safeArea`.

## Card composition

Card uses `surface` for its background/foreground roles, `padding` for section insets, `bodyPadding` for an independent body inset, and `radius` for none/sm/md/lg/xl corners (0/8/12/16/24px). `border`, `elevation` and `dividers` are independent. Use `bodyPadding="none"` to embed a table while retaining header/footer insets. `headerActions` works without a title and alongside a custom `header`. The `media` area clips only its own top corners. Native uses the supplied glass background; Web also applies backdrop blur.

## Tab panel state

`KjunTabPane` children mount with their parent tabs and stay mounted when another tab is selected. Hidden panels are excluded from layout, keyboard navigation and accessibility navigation. Removing a pane or unmounting the tabs disposes its children. Effects and timers continue while a pane is hidden; use the controlled tab value to manage active requests or subscriptions. This contract is shared across React, Vue 3 and Native. Native browser tests do not certify device behavior.

Disabled tabs block selection and auxiliary menu callbacks. Disabling or removing a tab during a press cancels its pending auxiliary action.

## Icons

`@kjun-ui/icons` and `@kjun-ui/tokens` are dependencies of this package at the same version.
Tabler 3.48.0 includes 5,166 outline and 1,054 filled icons. 153 outline names and
12 filled shapes (heart, star, info-circle, circle-check, alert-triangle, alert-circle, home, search, bell, user, settings and list)
are available by default. Additional icons
require an explicit import and Provider registration; `KjunIcon`, `prefixIcon` and
`suffixIcon` use the same registry.

```tsx
import rocket from '@kjun-ui/icons/icons/rocket';
const projectIcons = { rocket };
<KjunProvider colors={appColors} icons={projectIcons}>
  <KjunIcon name="rocket" />
  <KjunButton prefixIcon="rocket">시작</KjunButton>
</KjunProvider>
```

Registries merge by name and shape: defaults, parent Provider, then current Provider.
Prop changes update descendants, including layers, without global registration.
A missing filled shape uses the registered outline; unknown names use `help-circle`.
Import `@kjun-ui/icons/all` only when intentionally registering the complete set.
