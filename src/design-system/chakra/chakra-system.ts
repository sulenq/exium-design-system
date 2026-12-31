// src/design-system/chakra/chakra-system.ts

import { buttonRecipe } from "@/design-system/chakra/recipes/button.recipe";
import { inputRecipe } from "@/design-system/chakra/recipes/input.recipe";
import { carouselRecipe } from "@/design-system/chakra/slot-recipes/carousel.recipe";
import { checkboxRecipe } from "@/design-system/chakra/slot-recipes/checkbox.recipe";
import { dialogRecipe } from "@/design-system/chakra/slot-recipes/dialog.recipe";
import { drawerRecipe } from "@/design-system/chakra/slot-recipes/drawer.recipe";
import { selectRecipe } from "@/design-system/chakra/slot-recipes/select.recipe";
import { stepsRecipe } from "@/design-system/chakra/slot-recipes/steps.recipe";
import {
  DIALOG_OFFSET_X_VAR,
  DIALOG_OFFSET_Y_VAR,
} from "@/design-system/components/overlay/stores/dialog-animation-store";
import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const REDUCED_MOTION_STYLES = {
  animationDuration: "0.01ms !important",
  animationIterationCount: "1 !important",
  transitionDuration: "0.01ms !important",
  scrollBehavior: "auto !important",
};

export const chakraConfig = defineConfig({
  utilities: {
    borderRadius: {
      values: "radii",
      transform(value: string) {
        const isFull =
          value === "9999px" ||
          value === "var(--chakra-radii-full)" ||
          value === "full";
        if (isFull) {
          return { borderRadius: value, cornerShape: "round" };
        }
        const pxMatch = /^(\d+(?:\.\d+)?)px$/.exec(value);
        if (pxMatch && value !== "0px") {
          const scaled = `${Math.round(Number(pxMatch[1]) * 1.35 * 10) / 10}px`;
          return {
            borderRadius: value,
            "@supports (corner-shape: squircle)": {
              borderRadius: scaled,
            },
          };
        }
        return { borderRadius: value };
      },
    },
    rounded: {
      values: "radii",
      transform(value: string) {
        const isFull =
          value === "9999px" ||
          value === "var(--chakra-radii-full)" ||
          value === "full";
        if (isFull) {
          return { borderRadius: value, cornerShape: "round" };
        }
        const pxMatch = /^(\d+(?:\.\d+)?)px$/.exec(value);
        if (pxMatch && value !== "0px") {
          const scaled = `${Math.round(Number(pxMatch[1]) * 1.35 * 10) / 10}px`;
          return {
            borderRadius: value,
            "@supports (corner-shape: squircle)": {
              borderRadius: scaled,
            },
          };
        }
        return { borderRadius: value };
      },
    },
  },

  // conditions: {
  //   hover: "&:is(:hover, [data-hover]):not(:disabled, [data-disabled])",
  // },

  globalCss: {
    "html, body": {
      bg: "bg.body",
      fontSize: "md",
      fontWeight: "normal",
      fontFeatureSettings: '"zero" 0',
    },
    // Respect OS-level "reduce motion" and user preference toggle. Durations are
    // shortened instead of removed so `animationend` / `transitionend` still fire
    // for Presence and overlay exit flows.
    "*, *::before, *::after": {
      "@media (prefers-reduced-motion: reduce)": REDUCED_MOTION_STYLES,
    },
    "html[data-animations='off'] *, html[data-animations='off'] *::before, html[data-animations='off'] *::after":
      REDUCED_MOTION_STYLES,
  },

  // Theme config ---------------------------------------------------

  theme: {
    breakpoints: {
      sm: "350px",
      md: "750px",
      lg: "960px",
      xl: "1200px",
    },

    keyframes: {
      "panel-slide-in-right": {
        "0%": {
          transform: "translateX(12px)",
          opacity: 0,
        },
        "100%": {
          transform: "translateX(0)",
          opacity: 1,
        },
      },

      "panel-slide-out-right": {
        "0%": {
          transform: "translateX(0)",
          opacity: 1,
        },
        "100%": {
          transform: "translateX(12px)",
          opacity: 0,
        },
      },

      "scale-up": {
        "0%": {
          transform: "scale(0.25)",
          opacity: 0,
        },
        "100%": {
          transform: "scale(1)",
          opacity: 1,
        },
      },

      "scale-up-from-click-origin": {
        "0%": {
          transform: `translate(var(${DIALOG_OFFSET_X_VAR}), var(${DIALOG_OFFSET_Y_VAR})) scale(0)`,
          opacity: 0,
        },
        "100%": {
          transform: "translate(0, 0) scale(1)",
          opacity: 1,
        },
      },

      "scale-up-overshoot": {
        "0%": {
          transform: "scale(0.85)",
          opacity: 0,
        },
        "50%": {
          transform: "scale(1.015)",
          opacity: 1,
        },
        "100%": {
          transform: "scale(1)",
        },
      },

      "scale-up-overshoot-from-click-origin": {
        "0%": {
          transform: `translate(var(${DIALOG_OFFSET_X_VAR}), var(${DIALOG_OFFSET_Y_VAR})) scale(0)`,
          opacity: 0,
        },
        "50%": {
          transform: "translate(0, 0) scale(1.015)",
        },
        "100%": {
          transform: "translate(0, 0) scale(1)",
          opacity: 1,
        },
      },

      "scale-down": {
        "0%": {
          transform: "scale(1)",
          opacity: 1,
        },
        "100%": {
          transform: "scale(0.85)",
          opacity: 0,
        },
      },

      "scale-down-to-click-origin": {
        "0%": {
          transform: "translate(0, 0) scale(1)",
          opacity: 1,
        },
        "100%": {
          transform: `translate(var(${DIALOG_OFFSET_X_VAR}), var(${DIALOG_OFFSET_Y_VAR})) scale(0)`,
          opacity: 0,
        },
      },

      "shrink-x": {
        "0%": {
          transform: "scaleX(1)",
        },
        "100%": {
          transform: `scaleX(0)`,
        },
      },

      ping: {
        "75%, 100%": {
          transform: "scale(2)",
          opacity: 0,
        },
      },
    },

    tokens: {
      colors: {
        canvasLight: {
          value:
            "color-mix(in oklch, #ededed, var(--theme-primary-hex, #808080) 1.5%)",
        },
        canvasDark: {
          value:
            "color-mix(in oklch, #141414, var(--theme-primary-hex, #808080) 1%)",
        },

        canvasLightAlpha: { value: "rgba(232, 232, 232, 0.45)" },
        canvasDarkAlpha: { value: "rgba(20, 20, 20, 0.55)" },

        bodyLight: {
          value:
            "color-mix(in oklch, #f7f7f7, var(--theme-primary-hex, #808080) 1.5%)",
        },
        bodyDark: {
          value:
            "color-mix(in oklch, #1b1b1b, var(--theme-primary-hex, #808080) 1%)",
        },

        bodyLightAlpha: {
          value: "color-mix(in srgb, {colors.bodyLight} 75%, transparent)",
        },
        bodyDarkAlpha: {
          value: "color-mix(in srgb, {colors.bodyDark} 75%, transparent)",
        },

        an0: { value: "#6e737c14" },
        an1: { value: "#6e737c22" },
        an2: { value: "#6e737c3a" },
        an3: { value: "#6e737c52" },
        an4: { value: "#6e737c70" },

        placeholder: { value: "#9ca3af91" },

        neutral: {
          50: {
            value:
              "color-mix(in oklch, #f1f1f1, var(--theme-primary-hex, #808080) 1.5%)",
          },
          100: {
            value:
              "color-mix(in oklch, #ededed, var(--theme-primary-hex, #808080) 1.5%)",
          },
          200: {
            value:
              "color-mix(in oklch, #e1e1e1, var(--theme-primary-hex, #808080) 1.5%)",
          },
          300: {
            value:
              "color-mix(in oklch, #cccccc, var(--theme-primary-hex, #808080) 1.5%)",
          },
          400: {
            value:
              "color-mix(in oklch, #a3a3a3, var(--theme-primary-hex, #808080) 1.5%)",
          },
          500: {
            value:
              "color-mix(in oklch, #808080, var(--theme-primary-hex, #808080) 1.5%)",
          },
          600: {
            value:
              "color-mix(in oklch, #6b6b6b, var(--theme-primary-hex, #808080) 1.5%)",
          },
          700: {
            value:
              "color-mix(in oklch, #545454, var(--theme-primary-hex, #808080) 1.5%)",
          },
          800: {
            value:
              "color-mix(in oklch, #2e2e2e, var(--theme-primary-hex, #808080) 1.5%)",
          },
          900: {
            value:
              "color-mix(in oklch, #232323, var(--theme-primary-hex, #808080) 1.5%)",
          },
          950: {
            value:
              "color-mix(in oklch, #181818, var(--theme-primary-hex, #808080) 1.5%)",
          },
        },

        grey: {
          50: { value: "#edeff1" },
          100: { value: "#e3e6e8" },
          200: { value: "#ccd1d6" },
          300: { value: "#b2b9c2" },
          400: { value: "#98a1ae" },
          500: { value: "#707d8f" },
          600: { value: "#606c7c" },
          700: { value: "#4d5661" },
          800: { value: "#383e45" },
          900: { value: "#282b2e" },
          950: { value: "#1c1e20" },
        },

        darkAlpha: {
          50: { value: "#1212120a" },
          100: { value: "#1212120f" },
          200: { value: "#12121214" },
          300: { value: "#12121229" },
          400: { value: "#1212123d" },
          500: { value: "#1212125c" },
          600: { value: "#1212127a" },
          700: { value: "#121212a3" },
          800: { value: "#121212cc" },
          900: { value: "#121212eb" },
          950: { value: "#121212f5" },
        },

        cream: {
          50: { value: "#f9efdf" },
          100: { value: "#efddc2" },
          200: { value: "#e5caa0" },
          300: { value: "#d9b57b" },
          400: { value: "#cca25c" },
          500: { value: "#bd9042" },
          600: { value: "#a1782e" },
          700: { value: "#836126" },
          800: { value: "#5a441f" },
          900: { value: "#382d1a" },
          950: { value: "#262017" },
        },

        caramel: {
          50: { value: "#ffecdc" },
          100: { value: "#fad9bc" },
          200: { value: "#f5c497" },
          300: { value: "#eead6e" },
          400: { value: "#e4984b" },
          500: { value: "#d68529" },
          600: { value: "#b76d0f" },
          700: { value: "#95590e" },
          800: { value: "#663f12" },
          900: { value: "#3e2b15" },
          950: { value: "#291e14" },
        },

        mocha: {
          50: { value: "#fdece3" },
          100: { value: "#f2d5c6" },
          200: { value: "#e6bba4" },
          300: { value: "#d8a081" },
          400: { value: "#c88764" },
          500: { value: "#b5714a" },
          600: { value: "#9c5e3a" },
          700: { value: "#814e30" },
          800: { value: "#5a3926" },
          900: { value: "#3a281f" },
          950: { value: "#271f1a" },
        },

        brown: {
          50: { value: "#fcece7" },
          100: { value: "#eed4cb" },
          200: { value: "#e0b9ac" },
          300: { value: "#ce9c8b" },
          400: { value: "#bc836f" },
          500: { value: "#a86c57" },
          600: { value: "#915b47" },
          700: { value: "#794c3c" },
          800: { value: "#55382d" },
          900: { value: "#372822" },
          950: { value: "#261f1c" },
        },

        maroon: {
          50: { value: "#f9e6ea" },
          100: { value: "#efc2cc" },
          200: { value: "#de8ea0" },
          300: { value: "#c2536e" },
          400: { value: "#a12644" },
          500: { value: "#800020" },
          600: { value: "#72182d" },
          700: { value: "#5f1829" },
          800: { value: "#4a1723" },
          900: { value: "#35161e" },
          950: { value: "#24161a" },
        },

        red: {
          50: { value: "#ffebe8" },
          100: { value: "#ffcbc4" },
          200: { value: "#ffa69b" },
          300: { value: "#fd786c" },
          400: { value: "#ee5149" },
          500: { value: "#d92828" },
          600: { value: "#be161b" },
          700: { value: "#9e1819" },
          800: { value: "#6f1b18" },
          900: { value: "#461c19" },
          950: { value: "#2e1917" },
        },

        salmon: {
          50: { value: "#ffebe7" },
          100: { value: "#ffcfc5" },
          200: { value: "#ffaf9e" },
          300: { value: "#ff8770" },
          400: { value: "#ff5b3d" },
          500: { value: "#ed3612" },
          600: { value: "#cd2600" },
          700: { value: "#ab1f02" },
          800: { value: "#761e0e" },
          900: { value: "#481d14" },
          950: { value: "#2f1915" },
        },

        pastelOrange: {
          50: { value: "#ffebe5" },
          100: { value: "#ffd3c5" },
          200: { value: "#ffb69f" },
          300: { value: "#ff9472" },
          400: { value: "#ff7041" },
          500: { value: "#f2520d" },
          600: { value: "#cf4200" },
          700: { value: "#ab3500" },
          800: { value: "#76280a" },
          900: { value: "#472113" },
          950: { value: "#2e1a14" },
        },

        orange: {
          50: { value: "#ffece0" },
          100: { value: "#ffdac3" },
          200: { value: "#ffc5a0" },
          300: { value: "#ffad77" },
          400: { value: "#ff9648" },
          500: { value: "#f98006" },
          600: { value: "#d16a00" },
          700: { value: "#aa5500" },
          800: { value: "#743a03" },
          900: { value: "#462810" },
          950: { value: "#2b1d11" },
        },

        gold: {
          50: { value: "#fdeed6" },
          100: { value: "#fde3b9" },
          200: { value: "#fdd594" },
          300: { value: "#fcc669" },
          400: { value: "#f9b941" },
          500: { value: "#f2ad0d" },
          600: { value: "#c98e00" },
          700: { value: "#a17100" },
          800: { value: "#6c4c03" },
          900: { value: "#40300d" },
          950: { value: "#271f0f" },
        },

        yellow: {
          50: { value: "#faf0d4" },
          100: { value: "#fbe9b8" },
          200: { value: "#fde294" },
          300: { value: "#fed96a" },
          400: { value: "#fdd140" },
          500: { value: "#fac905" },
          600: { value: "#cea500" },
          700: { value: "#a38200" },
          800: { value: "#6c5603" },
          900: { value: "#3e3409" },
          950: { value: "#26200e" },
        },

        lime: {
          50: { value: "#edf4d5" },
          100: { value: "#e5f1bb" },
          200: { value: "#dced98" },
          300: { value: "#d3e770" },
          400: { value: "#cae14a" },
          500: { value: "#c3db24" },
          600: { value: "#a0b400" },
          700: { value: "#7e8f00" },
          800: { value: "#535f03" },
          900: { value: "#32380d" },
          950: { value: "#20230f" },
        },

        olive: {
          50: { value: "#eaf5db" },
          100: { value: "#daedbf" },
          200: { value: "#c8e39e" },
          300: { value: "#b4d979" },
          400: { value: "#a4ce59" },
          500: { value: "#96c23d" },
          600: { value: "#7aa222" },
          700: { value: "#628219" },
          800: { value: "#435817" },
          900: { value: "#2b3616" },
          950: { value: "#1d2314" },
        },

        green: {
          50: { value: "#dcf9e0" },
          100: { value: "#c1f5ca" },
          200: { value: "#9ff0af" },
          300: { value: "#77ea92" },
          400: { value: "#50e37b" },
          500: { value: "#26d968" },
          600: { value: "#00b551" },
          700: { value: "#009140" },
          800: { value: "#04612c" },
          900: { value: "#123b1f" },
          950: { value: "#112517" },
        },

        jade: {
          50: { value: "#dbf8ea" },
          100: { value: "#c1f5dd" },
          200: { value: "#9ff2cf" },
          300: { value: "#77edbf" },
          400: { value: "#4ee8b2" },
          500: { value: "#1fe0a6" },
          600: { value: "#00ba88" },
          700: { value: "#00946c" },
          800: { value: "#036348" },
          900: { value: "#0f3b2d" },
          950: { value: "#10241d" },
        },

        teal: {
          50: { value: "#daf8f2" },
          100: { value: "#c1f6ec" },
          200: { value: "#9ff4e6" },
          300: { value: "#76f0df" },
          400: { value: "#4cecd8" },
          500: { value: "#19e6d1" },
          600: { value: "#00beac" },
          700: { value: "#009789" },
          800: { value: "#03645a" },
          900: { value: "#0c3b36" },
          950: { value: "#0f2422" },
        },

        tealBlue: {
          50: { value: "#daf7f7" },
          100: { value: "#c1f2f4" },
          200: { value: "#9feef1" },
          300: { value: "#76e8ec" },
          400: { value: "#4ee2e7" },
          500: { value: "#1fdae0" },
          600: { value: "#00b5ba" },
          700: { value: "#009094" },
          800: { value: "#036163" },
          900: { value: "#0f393b" },
          950: { value: "#102424" },
        },

        cyan: {
          50: { value: "#daf6fe" },
          100: { value: "#bfeffd" },
          200: { value: "#9ce8fe" },
          300: { value: "#72dffd" },
          400: { value: "#47d6f9" },
          500: { value: "#0dccf2" },
          600: { value: "#00a9c9" },
          700: { value: "#0087a2" },
          800: { value: "#035b6d" },
          900: { value: "#0f3741" },
          950: { value: "#112328" },
        },

        sky: {
          50: { value: "#e2f3ff" },
          100: { value: "#c4e6ff" },
          200: { value: "#9fd7ff" },
          300: { value: "#73c6ff" },
          400: { value: "#44b7fd" },
          500: { value: "#0da6f2" },
          600: { value: "#008bcd" },
          700: { value: "#0071a7" },
          800: { value: "#074e73" },
          900: { value: "#133245" },
          950: { value: "#14222b" },
        },

        powderBlue: {
          50: { value: "#e5f2ff" },
          100: { value: "#c5ddf7" },
          200: { value: "#a3c6ec" },
          300: { value: "#7daddf" },
          400: { value: "#5e97d0" },
          500: { value: "#4280bd" },
          600: { value: "#346da5" },
          700: { value: "#2c5b89" },
          800: { value: "#244260" },
          900: { value: "#1e2d3d" },
          950: { value: "#1a2129" },
        },

        blue: {
          50: { value: "#e7f1ff" },
          100: { value: "#c3dbff" },
          200: { value: "#9ac3ff" },
          300: { value: "#6ba6ff" },
          400: { value: "#3e8bfd" },
          500: { value: "#1471eb" },
          600: { value: "#025fd0" },
          700: { value: "#0950ac" },
          800: { value: "#113c77" },
          900: { value: "#162b4a" },
          950: { value: "#17202f" },
        },

        sapphire: {
          50: { value: "#e9f0ff" },
          100: { value: "#c0d4ff" },
          200: { value: "#93b4ff" },
          300: { value: "#628fff" },
          400: { value: "#3969fa" },
          500: { value: "#1c44e3" },
          600: { value: "#1639cc" },
          700: { value: "#1434ac" },
          800: { value: "#152d7a" },
          900: { value: "#17254d" },
          950: { value: "#172033" },
        },

        indigo: {
          50: { value: "#ebf0ff" },
          100: { value: "#c4d2ff" },
          200: { value: "#9bb0fd" },
          300: { value: "#738bf0" },
          400: { value: "#5369df" },
          500: { value: "#3947c6" },
          600: { value: "#313db2" },
          700: { value: "#2b3797" },
          800: { value: "#242d6c" },
          900: { value: "#1e2546" },
          950: { value: "#1c202f" },
        },

        ultramarine: {
          50: { value: "#eef1ff" },
          100: { value: "#d6ddff" },
          200: { value: "#adbaff" },
          300: { value: "#7e92ff" },
          400: { value: "#5268f5" },
          500: { value: "#3046dc" },
          600: { value: "#2336bc" },
          700: { value: "#1c2b96" },
          800: { value: "#18236a" },
          900: { value: "#161d46" },
          950: { value: "#14172b" },
        },

        lavender: {
          50: { value: "#edefff" },
          100: { value: "#cbd0ff" },
          200: { value: "#a7acff" },
          300: { value: "#8382ff" },
          400: { value: "#6853ff" },
          500: { value: "#530ff0" },
          600: { value: "#4900d8" },
          700: { value: "#3e12b7" },
          800: { value: "#2f1d81" },
          900: { value: "#241f50" },
          950: { value: "#1d1d35" },
        },

        powderLavender: {
          50: { value: "#f5f2ff" },
          100: { value: "#e8e2ff" },
          200: { value: "#d3c7ff" },
          300: { value: "#baa8ff" },
          400: { value: "#a28ef8" },
          500: { value: "#8b74ec" },
          600: { value: "#745bd8" },
          700: { value: "#5f47be" },
          800: { value: "#453589" },
          900: { value: "#2f2655" },
          950: { value: "#201c34" },
        },

        purple: {
          50: { value: "#f6ebff" },
          100: { value: "#e8cbff" },
          200: { value: "#d9a5ff" },
          300: { value: "#c877ff" },
          400: { value: "#b54ff3" },
          500: { value: "#9f20df" },
          600: { value: "#8b0cc5" },
          700: { value: "#7414a5" },
          800: { value: "#531a73" },
          900: { value: "#371c47" },
          950: { value: "#271a2f" },
        },

        bubblegumPink: {
          50: { value: "#ffe9f4" },
          100: { value: "#ffcde7" },
          200: { value: "#ffabd8" },
          300: { value: "#ff81ca" },
          400: { value: "#ff4ebd" },
          500: { value: "#f20dad" },
          600: { value: "#cf0093" },
          700: { value: "#ab0079" },
          800: { value: "#770d55" },
          900: { value: "#481636" },
          950: { value: "#2e1625" },
        },

        pink: {
          50: { value: "#ffeaf0" },
          100: { value: "#ffccdb" },
          200: { value: "#ffa8c4" },
          300: { value: "#ff7bab" },
          400: { value: "#fb4a95" },
          500: { value: "#e81780" },
          600: { value: "#c9006c" },
          700: { value: "#a7025a" },
          800: { value: "#741341" },
          900: { value: "#47192c" },
          950: { value: "#2e1720" },
        },

        pine: {
          50: { value: "#e8f1ef" },
          100: { value: "#cce0dc" },
          200: { value: "#9fc4bd" },
          300: { value: "#6fa59b" },
          400: { value: "#427f74" },
          500: { value: "#1f4942" },
          600: { value: "#21453f" },
          700: { value: "#1e3c37" },
          800: { value: "#1c322e" },
          900: { value: "#1b2826" },
          950: { value: "#1a2220" },
        },

        charcoal: {
          50: { value: "#ebebeb" },
          100: { value: "#d6d6d6" },
          200: { value: "#b3b3b3" },
          300: { value: "#8a8a8a" },
          400: { value: "#5e5e5e" },
          500: { value: "#333333" },
          600: { value: "#2e2e2e" },
          700: { value: "#292929" },
          800: { value: "#242424" },
          900: { value: "#1f1f1f" },
          950: { value: "#1b1b1b" },
        },
      },

      gradients: {},

      sizes: {},
      spacing: {},

      fonts: {
        heading: {
          value: "'Figtree Variable', sans-serif",
        },
        body: {
          value: "'Figtree Variable', sans-serif",
        },
        number: {
          value: "'Plus Jakarta Sans Variable', sans-serif",
        },

        jakarta: { value: "'Plus Jakarta Sans Variable', sans-serif" },
        figtree: { value: "'Figtree Variable', sans-serif" },
        ubuntu: { value: "'Ubuntu', sans-serif" },
        outfit: { value: "'Outfit Variable', sans-serif" },
        sortsMillGoudy: { value: "'Sorts Mill Goudy', serif" },
      },
      fontSizes: {
        "2xs": { value: "0.6875rem" }, // 11px
        xs: { value: "0.75rem" }, // 12px
        sm: { value: "0.875rem" }, // 14px
        md: { value: "1rem" }, // 16px
        lg: { value: "1.125rem" }, // 18px
        xl: { value: "1.25rem" }, // 20px
        "2xl": { value: "1.5rem" }, // 24px
        "3xl": { value: "1.875rem" }, // 30px
        "4xl": { value: "2.25rem" }, // 36px
        "5xl": { value: "3rem" }, // 48px
        "6xl": { value: "3.75rem" }, // 60px
        "7xl": { value: "4.5rem" }, // 72px
        "8xl": { value: "6rem" }, // 96px
        "9xl": { value: "8rem" }, // 128px
        // xs: { value: "0.6875rem" }, // 11px
        // sm: { value: "0.8125rem" }, // 13px
        // md: { value: "0.9375rem" }, // 15px
        // lg: { value: "1.0625rem" }, // 17px
        // xl: { value: "1.1875rem" }, // 19px
        // "2xl": { value: "1.4375rem" }, // 23px
        // "3xl": { value: "1.8125rem" }, // 29px
        // "4xl": { value: "2.1875rem" }, // 35px
        // "5xl": { value: "2.9375rem" }, // 47px
        // "6xl": { value: "3.6875rem" }, // 59px
        // "7xl": { value: "4.4375rem" }, // 71px
        // "8xl": { value: "5.9375rem" }, // 95px
        // "9xl": { value: "7.9375rem" }, // 127px
      },
      fontWeights: {
        normal: { value: "400" },
        medium: { value: "500" },
        semibold: { value: "600" },
        bold: { value: "700" },
        extrabold: { value: "800" },
        black: { value: "900" },
      },
      letterSpacings: {
        tighter: { value: "-0.05em" },
        tight: { value: "-0.025em" },
        normal: { value: "0em" },
        wide: { value: "0.025em" },
        wider: { value: "0.05em" },
        widest: { value: "0.1em" },
      },
      lineHeights: {
        none: { value: "1" },
        tight: { value: "1.25" },
        snug: { value: "1.375" },
        normal: { value: "1.5" },
        relaxed: { value: "1.625" },
        loose: { value: "2" },
      },

      radii: {},

      borders: {},
      borderWidths: {},

      shadows: {},

      easings: {
        enter: { value: "ease-out" },
        exit: { value: "ease-in" },
        standard: { value: "ease" },
      },

      opacity: {},

      zIndex: {},

      assets: {},

      durations: {
        fastest: { value: "40ms" },
        faster: { value: "75ms" },
        fast: { value: "110ms" },
        moderate: { value: "150ms" },
        slow: { value: "225ms" },
        slower: { value: "340ms" },
        slowest: { value: "400ms" },
      },

      // Motion preset
      animations: {
        "scale-up-from-click-origin": {
          value: "scale-up-from-click-origin",
        },
        "scale-up-overshoot-from-click-origin": {
          value: "scale-up-overshoot-from-click-origin",
        },
        "scale-up": {
          value: "scale-up",
        },
        "scale-up-overshoot": {
          value: "scale-up-overshoot",
        },
        "scale-down-to-click-origin": {
          value: "scale-down-to-click-origin",
        },
        "scale-down": {
          value: "scale-down",
        },
        "shrink-x": {
          value: "shrink-x",
        },
      },

      aspectRatios: {},
    },

    semanticTokens: {
      colors: {
        fg: {
          muted: {
            value: {
              base: "{colors.gray.600} !important",
              _dark: "{colors.gray.300} !important",
            },
          },
          subtle: {
            value: {
              base: "{colors.neutral.600} !important",
              _dark: "{colors.neutral.400} !important",
            },
          },
          error: {
            value: {
              base: "{colors.red.600} !important",
              _dark: "{colors.red.300} !important",
            },
          },
          warning: {
            value: {
              base: "{colors.orange.700} !important",
              _dark: "{colors.orange.300} !important",
            },
          },
          success: {
            value: {
              base: "{colors.green.800} !important",
              _dark: "{colors.green.300} !important",
            },
          },
          info: {
            value: {
              base: "{colors.blue.600} !important",
              _dark: "{colors.blue.300} !important",
            },
          },
        },
        bg: {
          panel: {
            value: {
              base: "{colors.neutral.100} !important",
              _dark: "{colors.bodyDark} !important",
            },
          },
          commonAppSidebar2: {
            value: { base: "{colors.bg.subtle}", _dark: "{colors.an0}" },
          },
          subtle: {
            value: {
              base: "{colors.neutral.50} !important",
              _dark:
                "color-mix(in oklch, {colors.bodyDark} 50%, {colors.neutral.900}) !important",
            },
          },
          muted: {
            value: {
              base: "{colors.neutral.100} !important",
              _dark: "{colors.neutral.900} !important",
            },
          },
          emphasized: {
            value: {
              base: "{colors.neutral.200} !important",
              _dark: "{colors.neutral.800} !important",
            },
          },
          canvas: {
            value: {
              base: "{colors.canvasLight}",
              _dark: "{colors.canvasDark}",
            },
          },
          canvasAlpha: {
            value: {
              base: "{colors.canvasLightAlpha}",
              _dark: "{colors.canvasDarkAlpha}",
            },
          },
          canvasAlphaInverted: {
            value: {
              base: "{colors.canvasDarkAlpha}",
              _dark: "{colors.canvasLightAlpha}",
            },
          },
          body: {
            value: {
              base: "{colors.bodyLight}",
              _dark: "{colors.bodyDark}",
            },
          },
          inverted: {
            value: {
              base: "{colors.bodyDark}",
              _dark: "{colors.bodyLight}",
            },
          },
          bodyAlpha: {
            value: {
              base: "{colors.bodyLightAlpha}",
              _dark: "{colors.bodyDarkAlpha}",
            },
          },
          bodyAlphaInverted: {
            value: {
              base: "{colors.bodyDarkAlpha}",
              _dark: "{colors.bodyLightAlpha}",
            },
          },
          backdrop: {
            value: {
              base: "{colors.blackAlpha.500}",
              _dark: "{colors.blackAlpha.500}",
            },
          },
        },

        border: {
          DEFAULT: {
            value: {
              base: "{colors.neutral.200} !important",
              _dark: "{colors.neutral.800} !important",
            },
          },
          subtle: {
            value: {
              base: "{colors.an1} !important",
              _dark: "{colors.an1} !important",
            },
          },
          muted: {
            value: {
              base: "{colors.an2} !important",
              _dark: "{colors.an2} !important",
            },
          },
          emphasized: {
            value: {
              base: "{colors.an3} !important",
              _dark: "{colors.an3} !important",
            },
          },
        },

        neutral: {
          contrast: {
            value: {
              base: "{colors.bodyLight}",
              _dark: "{colors.bodyDark}",
            },
          },
          fg: {
            value: {
              base: "{colors.neutral.800}",
              _dark: "{colors.neutral.200}",
            },
          },
          subtle: {
            value: {
              base: "{colors.neutral.100}",
              _dark: "{colors.neutral.900}",
            },
          },
          muted: {
            value: {
              base: "{colors.neutral.200}",
              _dark: "{colors.neutral.800}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.neutral.300}",
              _dark: "{colors.neutral.700}",
            },
          },
          solid: {
            value: {
              base: "{colors.bodyDark}",
              _dark: "{colors.neutral.300}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.neutral.500}",
              _dark: "{colors.neutral.700}",
            },
          },
          border: {
            value: {
              base: "{colors.neutral.200}",
              _dark: "{colors.neutral.800}",
            },
          },
        },

        light: {
          solid: { value: "#ffffff" },
          contrast: { value: "#171717" },
          fg: { value: "#ffffff" },
          muted: { value: "rgba(255, 255, 255, 0.28)" },
          subtle: { value: "rgba(255, 255, 255, 0.16)" },
          emphasized: { value: "rgba(255, 255, 255, 0.45)" },
          focusRing: { value: "#ffffff" },
        },

        dark: {
          solid: { value: "#171717" },
          contrast: { value: "#ffffff" },
          fg: { value: "#171717" },
          muted: { value: "rgba(23, 23, 23, 0.28)" },
          subtle: { value: "rgba(23, 23, 23, 0.16)" },
          emphasized: { value: "rgba(23, 23, 23, 0.45)" },
          focusRing: { value: "#171717" },
        },

        // slight blue tint gray (light mode only, neutral for dark mode)
        grey: {
          contrast: {
            value: {
              base: "{colors.grey.50}",
              _dark: "{colors.grey.50}",
            },
          },
          fg: {
            value: {
              base: "{colors.grey.600}",
              _dark: "{colors.grey.200}",
            },
          },
          subtle: {
            value: {
              base: "{colors.grey.50}",
              _dark: "{colors.grey.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.grey.100}",
              _dark: "{colors.grey.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.grey.200}",
              _dark: "{colors.grey.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.grey.500}",
              _dark: "{colors.grey.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.grey.500}",
              _dark: "{colors.grey.700}",
            },
          },
          border: {
            value: {
              base: "{colors.grey.100}",
              _dark: "{colors.grey.900}",
            },
          },
        },

        charcoal: {
          contrast: {
            value: {
              base: "{colors.charcoal.50}",
              _dark: "{colors.charcoal.50}",
            },
          },
          fg: {
            value: {
              base: "{colors.charcoal.500}",
              _dark: "{colors.charcoal.200}",
            },
          },
          subtle: {
            value: {
              base: "{colors.charcoal.50}",
              _dark: "{colors.charcoal.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.charcoal.100}",
              _dark: "{colors.charcoal.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.charcoal.200}",
              _dark: "{colors.charcoal.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.charcoal.500}",
              _dark: "{colors.charcoal.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.charcoal.500}",
              _dark: "{colors.charcoal.400}",
            },
          },
          border: {
            value: {
              base: "{colors.charcoal.100}",
              _dark: "{colors.charcoal.900}",
            },
          },
        },

        cream: {
          contrast: {
            value: {
              base: "{colors.cream.50}",
              _dark: "{colors.cream.50}",
            },
          },
          fg: {
            value: {
              base: "{colors.cream.600}",
              _dark: "{colors.cream.200}",
            },
          },
          subtle: {
            value: {
              base: "{colors.cream.50}",
              _dark: "{colors.cream.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.cream.100}",
              _dark: "{colors.cream.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.cream.200}",
              _dark: "{colors.cream.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.cream.500}",
              _dark: "{colors.cream.700}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.cream.500}",
              _dark: "{colors.cream.700}",
            },
          },
          border: {
            value: {
              base: "{colors.cream.100}",
              _dark: "{colors.cream.900}",
            },
          },
        },

        caramel: {
          contrast: {
            value: {
              base: "{colors.caramel.50}",
              _dark: "{colors.caramel.100}",
            },
          },
          fg: {
            value: {
              base: "{colors.caramel.500}",
              _dark: "{colors.caramel.200}",
            },
          },
          subtle: {
            value: {
              base: "{colors.caramel.50}",
              _dark: "{colors.caramel.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.caramel.100}",
              _dark: "{colors.caramel.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.caramel.200}",
              _dark: "{colors.caramel.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.caramel.500}",
              _dark: "{colors.caramel.700}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.caramel.500}",
              _dark: "{colors.caramel.700}",
            },
          },
          border: {
            value: {
              base: "{colors.caramel.100}",
              _dark: "{colors.caramel.900}",
            },
          },
        },

        mocha: {
          contrast: {
            value: { base: "{colors.mocha.50}", _dark: "{colors.mocha.100}" },
          },
          fg: {
            value: {
              base: "{colors.mocha.500}",
              _dark: "{colors.mocha.200}",
            },
          },
          subtle: {
            value: {
              base: "{colors.mocha.50}",
              _dark: "{colors.mocha.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.mocha.100}",
              _dark: "{colors.mocha.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.mocha.200}",
              _dark: "{colors.mocha.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.mocha.500}",
              _dark: "{colors.mocha.700}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.mocha.500}",
              _dark: "{colors.mocha.700}",
            },
          },
          border: {
            value: {
              base: "{colors.mocha.100}",
              _dark: "{colors.mocha.900}",
            },
          },
        },

        brown: {
          contrast: {
            value: { base: "{colors.brown.50}", _dark: "{colors.brown.100}" },
          },
          fg: {
            value: {
              base: "{colors.brown.500}",
              _dark: "{colors.brown.200}",
            },
          },
          subtle: {
            value: {
              base: "{colors.brown.50}",
              _dark: "{colors.brown.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.brown.100}",
              _dark: "{colors.brown.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.brown.200}",
              _dark: "{colors.brown.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.brown.500}",
              _dark: "{colors.brown.700}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.brown.500}",
              _dark: "{colors.brown.700}",
            },
          },
          border: {
            value: {
              base: "{colors.brown.100}",
              _dark: "{colors.brown.900}",
            },
          },
        },

        maroon: {
          contrast: {
            value: {
              base: "{colors.maroon.50}",
              _dark: "{colors.maroon.100}",
            },
          },
          fg: {
            value: {
              base: "{colors.maroon.500}",
              _dark: "{colors.maroon.300}",
            },
          },
          subtle: {
            value: {
              base: "{colors.maroon.50}",
              _dark: "{colors.maroon.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.maroon.100}",
              _dark: "{colors.maroon.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.maroon.200}",
              _dark: "{colors.maroon.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.maroon.500}",
              _dark: "{colors.maroon.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.maroon.500}",
              _dark: "{colors.maroon.700}",
            },
          },
          border: {
            value: {
              base: "{colors.maroon.100}",
              _dark: "{colors.maroon.900}",
            },
          },
        },

        red: {
          contrast: {
            value: {
              base: "{colors.red.50} !important",
              _dark: "white !important",
            },
          },
          fg: {
            value: {
              base: "{colors.red.600} !important",
              _dark: "{colors.red.300} !important",
            },
          },
          subtle: {
            value: {
              base: "{colors.red.50} !important",
              _dark: "{colors.red.950} !important",
            },
          },
          muted: {
            value: {
              base: "{colors.red.100} !important",
              _dark: "{colors.red.900} !important",
            },
          },
          emphasized: {
            value: {
              base: "{colors.red.200} !important",
              _dark: "{colors.red.800} !important",
            },
          },
          solid: {
            value: {
              base: "{colors.red.600}  !important",
              _dark: "{colors.red.400} !important",
            },
          },
          focusRing: {
            value: {
              base: "{colors.red.500} !important",
              _dark: "{colors.red.400} !important",
            },
          },
          border: {
            value: {
              base: "{colors.red.100} !important",
              _dark: "{colors.red.900} !important",
            },
          },
        },

        salmon: {
          contrast: {
            value: {
              base: "{colors.salmon.50}",
              _dark: "{colors.salmon.100}",
            },
          },
          fg: {
            value: {
              base: "{colors.salmon.500}",
              _dark: "{colors.salmon.300}",
            },
          },
          subtle: {
            value: {
              base: "{colors.salmon.50}",
              _dark: "{colors.salmon.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.salmon.100}",
              _dark: "{colors.salmon.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.salmon.200}",
              _dark: "{colors.salmon.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.salmon.500}",
              _dark: "{colors.salmon.700}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.salmon.500}",
              _dark: "{colors.salmon.700}",
            },
          },
          border: {
            value: {
              base: "{colors.salmon.100}",
              _dark: "{colors.salmon.900}",
            },
          },
        },

        pastelOrange: {
          contrast: {
            value: {
              base: "{colors.pastelOrange.50}",
              _dark: "{colors.pastelOrange.100}",
            },
          },
          fg: {
            value: {
              base: "{colors.pastelOrange.600}",
              _dark: "{colors.pastelOrange.400}",
            },
          },
          subtle: {
            value: {
              base: "{colors.pastelOrange.50}",
              _dark: "{colors.pastelOrange.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.pastelOrange.100}",
              _dark: "{colors.pastelOrange.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.pastelOrange.200}",
              _dark: "{colors.pastelOrange.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.pastelOrange.500}",
              _dark: "{colors.pastelOrange.700}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.pastelOrange.500}",
              _dark: "{colors.pastelOrange.700}",
            },
          },
          border: {
            value: {
              base: "{colors.pastelOrange.100}",
              _dark: "{colors.pastelOrange.900}",
            },
          },
        },

        orange: {
          contrast: {
            value: {
              base: "{colors.orange.950} !important",
              _dark: "{colors.orange.950} !important",
            },
          },
          fg: {
            value: {
              base: "{colors.orange.700} !important",
              _dark: "{colors.orange.300} !important",
            },
          },
          subtle: {
            value: {
              base: "{colors.orange.50} !important",
              _dark: "{colors.orange.950} !important",
            },
          },
          muted: {
            value: {
              base: "{colors.orange.100} !important",
              _dark: "{colors.orange.900} !important",
            },
          },
          emphasized: {
            value: {
              base: "{colors.orange.200} !important",
              _dark: "{colors.orange.800} !important",
            },
          },
          solid: {
            value: {
              base: "{colors.orange.500} !important",
              _dark: "{colors.orange.400} !important",
            },
          },
          focusRing: {
            value: {
              base: "{colors.orange.500}",
              _dark: "{colors.orange.400}",
            },
          },
          border: {
            value: {
              base: "{colors.orange.100} !important",
              _dark: "{colors.orange.900} !important",
            },
          },
        },

        gold: {
          contrast: {
            value: {
              base: "{colors.gold.900}",
              _dark: "{colors.gold.900}",
            },
          },
          fg: {
            value: {
              base: "{colors.gold.600}",
              _dark: "{colors.gold.500}",
            },
          },
          subtle: {
            value: {
              base: "{colors.gold.50}",
              _dark: "{colors.gold.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.gold.100}",
              _dark: "{colors.gold.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.gold.200}",
              _dark: "{colors.gold.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.gold.500}",
              _dark: "{colors.gold.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.gold.500}",
              _dark: "{colors.gold.700}",
            },
          },
          border: {
            value: {
              base: "{colors.gold.100}",
              _dark: "{colors.gold.900}",
            },
          },
        },

        yellow: {
          contrast: {
            value: {
              base: "{colors.yellow.900} !important",
              _dark: "{colors.yellow.950} !important",
            },
          },
          fg: {
            value: {
              base: "{colors.yellow.600} !important",
              _dark: "{colors.yellow.500} !important",
            },
          },
          subtle: {
            value: {
              base: "{colors.yellow.50} !important",
              _dark: "{colors.yellow.950} !important",
            },
          },
          muted: {
            value: {
              base: "{colors.yellow.100} !important",
              _dark: "{colors.yellow.900} !important",
            },
          },
          emphasized: {
            value: {
              base: "{colors.yellow.200} !important",
              _dark: "{colors.yellow.800} !important",
            },
          },
          solid: {
            value: {
              base: "{colors.yellow.500}",
              _dark: "{colors.yellow.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.yellow.500}",
              _dark: "{colors.yellow.700}",
            },
          },
          border: {
            value: {
              base: "{colors.yellow.100} !important",
              _dark: "{colors.yellow.900} !important",
            },
          },
        },

        lime: {
          contrast: {
            value: {
              base: "{colors.lime.800}",
              _dark: "{colors.lime.950}",
            },
          },
          fg: {
            value: {
              base: "{colors.lime.700}",
              _dark: "{colors.lime.300}",
            },
          },
          subtle: {
            value: {
              base: "{colors.lime.50}",
              _dark: "{colors.lime.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.lime.100}",
              _dark: "{colors.lime.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.lime.200}",
              _dark: "{colors.lime.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.lime.500}",
              _dark: "{colors.lime.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.lime.500}",
              _dark: "{colors.lime.700}",
            },
          },
          border: {
            value: {
              base: "{colors.lime.100}",
              _dark: "{colors.lime.900}",
            },
          },
        },

        olive: {
          contrast: {
            value: {
              base: "{colors.olive.950}",
              _dark: "{colors.olive.950}",
            },
          },
          fg: {
            value: {
              base: "{colors.olive.700}",
              _dark: "{colors.olive.300}",
            },
          },
          subtle: {
            value: {
              base: "{colors.olive.50}",
              _dark: "{colors.olive.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.olive.100}",
              _dark: "{colors.olive.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.olive.200}",
              _dark: "{colors.olive.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.olive.500}",
              _dark: "{colors.olive.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.olive.500}",
              _dark: "{colors.olive.700}",
            },
          },
          border: {
            value: {
              base: "{colors.olive.100}",
              _dark: "{colors.olive.900}",
            },
          },
        },

        pine: {
          contrast: {
            value: {
              base: "{colors.pine.50}",
              _dark: "{colors.pine.50}",
            },
          },
          fg: {
            value: {
              base: "{colors.pine.500}",
              _dark: "{colors.pine.400}",
            },
          },
          subtle: {
            value: {
              base: "{colors.pine.50}",
              _dark: "{colors.pine.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.pine.100}",
              _dark: "{colors.pine.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.pine.200}",
              _dark: "{colors.pine.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.pine.500}",
              _dark: "{colors.pine.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.pine.500}",
              _dark: "{colors.pine.400}",
            },
          },
          border: {
            value: {
              base: "{colors.pine.100}",
              _dark: "{colors.pine.900}",
            },
          },
        },

        green: {
          contrast: {
            value: {
              base: "{colors.green.950} !important",
              _dark: "{colors.green.950} !important",
            },
          },
          fg: {
            value: {
              base: "{colors.green.800} !important",
              _dark: "{colors.green.300} !important",
            },
          },
          subtle: {
            value: {
              base: "{colors.green.50} !important",
              _dark: "{colors.green.950} !important",
            },
          },
          muted: {
            value: {
              base: "{colors.green.100} !important",
              _dark: "{colors.green.900} !important",
            },
          },
          emphasized: {
            value: {
              base: "{colors.green.200} !important",
              _dark: "{colors.green.800} !important",
            },
          },
          solid: {
            value: {
              base: "{colors.green.600} !important",
              _dark: "{colors.green.400} !important",
            },
          },
          focusRing: {
            value: {
              base: "{colors.green.500}",
              _dark: "{colors.green.400}",
            },
          },
          border: {
            value: {
              base: "{colors.green.100} !important",
              _dark: "{colors.green.900} !important",
            },
          },
        },

        jade: {
          contrast: {
            value: {
              base: "{colors.jade.950}",
              _dark: "{colors.jade.950}",
            },
          },
          fg: {
            value: {
              base: "{colors.jade.600}",
              _dark: "{colors.jade.300}",
            },
          },
          subtle: {
            value: {
              base: "{colors.jade.50}",
              _dark: "{colors.jade.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.jade.100}",
              _dark: "{colors.jade.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.jade.200}",
              _dark: "{colors.jade.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.jade.500}",
              _dark: "{colors.jade.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.jade.500}",
              _dark: "{colors.jade.500}",
            },
          },
          border: {
            value: {
              base: "{colors.jade.100}",
              _dark: "{colors.jade.900}",
            },
          },
        },

        teal: {
          contrast: {
            value: {
              base: "{colors.teal.950} !important",
              _dark: "{colors.teal.950} !important",
            },
          },
          fg: {
            value: {
              base: "{colors.teal.600} !important",
              _dark: "{colors.teal.500} !important",
            },
          },
          subtle: {
            value: {
              base: "{colors.teal.50} !important",
              _dark: "{colors.teal.950} !important",
            },
          },
          muted: {
            value: {
              base: "{colors.teal.100} !important",
              _dark: "{colors.teal.900} !important",
            },
          },
          emphasized: {
            value: {
              base: "{colors.teal.200} !important",
              _dark: "{colors.teal.800} !important",
            },
          },
          solid: {
            value: {
              base: "{colors.teal.500} !important",
              _dark: "{colors.teal.500} !important",
            },
          },
          focusRing: {
            value: {
              base: "{colors.teal.500}",
              _dark: "{colors.teal.500}",
            },
          },
          border: {
            value: {
              base: "{colors.teal.100} !important",
              _dark: "{colors.teal.900} !important",
            },
          },
        },

        tealBlue: {
          contrast: {
            value: {
              base: "{colors.tealBlue.950}",
              _dark: "{colors.tealBlue.950}",
            },
          },
          fg: {
            value: {
              base: "{colors.tealBlue.600}",
              _dark: "{colors.tealBlue.400}",
            },
          },
          subtle: {
            value: {
              base: "{colors.tealBlue.50}",
              _dark: "{colors.tealBlue.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.tealBlue.100}",
              _dark: "{colors.tealBlue.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.tealBlue.200}",
              _dark: "{colors.tealBlue.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.tealBlue.500}",
              _dark: "{colors.tealBlue.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.tealBlue.500}",
              _dark: "{colors.tealBlue.500}",
            },
          },
          border: {
            value: {
              base: "{colors.tealBlue.100}",
              _dark: "{colors.tealBlue.900}",
            },
          },
        },

        cyan: {
          contrast: {
            value: {
              base: "{colors.cyan.950} !important",
              _dark: "{colors.cyan.950} !important",
            },
          },
          fg: {
            value: {
              base: "{colors.cyan.800} !important",
              _dark: "{colors.cyan.400} !important",
            },
          },
          subtle: {
            value: {
              base: "{colors.cyan.50} !important",
              _dark: "{colors.cyan.950} !important",
            },
          },
          muted: {
            value: {
              base: "{colors.cyan.100} !important",
              _dark: "{colors.cyan.900} !important",
            },
          },
          emphasized: {
            value: {
              base: "{colors.cyan.200} !important",
              _dark: "{colors.cyan.800} !important",
            },
          },
          solid: {
            value: {
              base: "{colors.cyan.500} !important",
              _dark: "{colors.cyan.500} !important",
            },
          },
          focusRing: {
            value: {
              base: "{colors.cyan.500}",
              _dark: "{colors.cyan.500}",
            },
          },
          border: {
            value: {
              base: "{colors.cyan.100} !important",
              _dark: "{colors.cyan.900} !important",
            },
          },
        },

        sky: {
          contrast: {
            value: { base: "{colors.sky.50}", _dark: "{colors.sky.900}" },
          },
          fg: {
            value: {
              base: "{colors.sky.500}",
              _dark: "{colors.sky.400}",
            },
          },
          subtle: {
            value: {
              base: "{colors.sky.50}",
              _dark: "{colors.sky.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.sky.100}",
              _dark: "{colors.sky.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.sky.200}",
              _dark: "{colors.sky.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.sky.500}",
              _dark: "{colors.sky.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.sky.500}",
              _dark: "{colors.sky.700}",
            },
          },
          border: {
            value: {
              base: "{colors.sky.100}",
              _dark: "{colors.sky.900}",
            },
          },
        },

        powderBlue: {
          contrast: {
            value: {
              base: "{colors.powderBlue.50}",
              _dark: "{colors.powderBlue.900}",
            },
          },
          fg: {
            value: {
              base: "{colors.powderBlue.500}",
              _dark: "{colors.powderBlue.400}",
            },
          },
          subtle: {
            value: {
              base: "{colors.powderBlue.50}",
              _dark: "{colors.powderBlue.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.powderBlue.100}",
              _dark: "{colors.powderBlue.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.powderBlue.200}",
              _dark: "{colors.powderBlue.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.powderBlue.500}",
              _dark: "{colors.powderBlue.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.powderBlue.500}",
              _dark: "{colors.powderBlue.700}",
            },
          },
          border: {
            value: {
              base: "{colors.powderBlue.100}",
              _dark: "{colors.powderBlue.900}",
            },
          },
        },

        blue: {
          contrast: {
            value: {
              base: "{colors.blue.50} !important",
              _dark: "white !important",
            },
          },
          fg: {
            value: {
              base: "{colors.blue.600} !important",
              _dark: "{colors.blue.300} !important",
            },
          },
          subtle: {
            value: {
              base: "{colors.blue.50} !important",
              _dark: "{colors.blue.950} !important",
            },
          },
          muted: {
            value: {
              base: "{colors.blue.100} !important",
              _dark: "{colors.blue.900} !important",
            },
          },
          emphasized: {
            value: {
              base: "{colors.blue.200} !important",
              _dark: "{colors.blue.800} !important",
            },
          },
          solid: {
            value: {
              base: "{colors.blue.600} !important",
              _dark: "{colors.blue.400} !important",
            },
          },
          focusRing: {
            value: {
              base: "{colors.blue.500} !important",
              _dark: "{colors.blue.400} !important",
            },
          },
          border: {
            value: {
              base: "{colors.blue.100} !important",
              _dark: "{colors.blue.900} !important",
            },
          },
        },

        sapphire: {
          contrast: {
            value: {
              base: "{colors.sapphire.100}",
              _dark: "{colors.sapphire.100}",
            },
          },
          fg: {
            value: {
              base: "{colors.sapphire.500}",
              _dark: "{colors.sapphire.400}",
            },
          },
          subtle: {
            value: {
              base: "{colors.sapphire.50}",
              _dark: "{colors.sapphire.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.sapphire.100}",
              _dark: "{colors.sapphire.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.sapphire.200}",
              _dark: "{colors.sapphire.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.sapphire.500}",
              _dark: "{colors.sapphire.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.sapphire.500}",
              _dark: "{colors.sapphire.700}",
            },
          },
          border: {
            value: {
              base: "{colors.sapphire.100}",
              _dark: "{colors.sapphire.900}",
            },
          },
        },

        indigo: {
          contrast: {
            value: { base: "{colors.indigo.50}", _dark: "{colors.indigo.50}" },
          },
          fg: {
            value: {
              base: "{colors.indigo.500}",
              _dark: "{colors.indigo.300}",
            },
          },
          subtle: {
            value: {
              base: "{colors.indigo.50}",
              _dark: "{colors.indigo.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.indigo.100}",
              _dark: "{colors.indigo.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.indigo.200}",
              _dark: "{colors.indigo.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.indigo.500}",
              _dark: "{colors.indigo.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.indigo.500}",
              _dark: "{colors.indigo.700}",
            },
          },
          border: {
            value: {
              base: "{colors.indigo.100}",
              _dark: "{colors.indigo.900}",
            },
          },
        },

        ultramarine: {
          contrast: {
            value: {
              base: "{colors.ultramarine.50}",
              _dark: "{colors.ultramarine.100}",
            },
          },
          fg: {
            value: {
              base: "{colors.ultramarine.500}",
              _dark: "{colors.ultramarine.300}",
            },
          },
          subtle: {
            value: {
              base: "{colors.ultramarine.50}",
              _dark: "{colors.ultramarine.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.ultramarine.100}",
              _dark: "{colors.ultramarine.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.ultramarine.200}",
              _dark: "{colors.ultramarine.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.ultramarine.500}",
              _dark: "{colors.ultramarine.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.ultramarine.500}",
              _dark: "{colors.ultramarine.700}",
            },
          },
          border: {
            value: {
              base: "{colors.ultramarine.100}",
              _dark: "{colors.ultramarine.900}",
            },
          },
        },

        powderLavender: {
          contrast: {
            value: {
              base: "{colors.powderLavender.50}",
              _dark: "{colors.powderLavender.900}",
            },
          },
          fg: {
            value: {
              base: "{colors.powderLavender.600}",
              _dark: "{colors.powderLavender.400}",
            },
          },
          subtle: {
            value: {
              base: "{colors.powderLavender.50}",
              _dark: "{colors.powderLavender.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.powderLavender.100}",
              _dark: "{colors.powderLavender.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.powderLavender.200}",
              _dark: "{colors.powderLavender.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.powderLavender.500}",
              _dark: "{colors.powderLavender.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.powderLavender.500}",
              _dark: "{colors.powderLavender.700}",
            },
          },
          border: {
            value: {
              base: "{colors.powderLavender.100}",
              _dark: "{colors.powderLavender.900}",
            },
          },
        },

        lavender: {
          contrast: {
            value: {
              base: "{colors.lavender.50}",
              _dark: "{colors.lavender.100}",
            },
          },
          fg: {
            value: {
              base: "{colors.lavender.500}",
              _dark: "{colors.lavender.300}",
            },
          },
          subtle: {
            value: {
              base: "{colors.lavender.50}",
              _dark: "{colors.lavender.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.lavender.100}",
              _dark: "{colors.lavender.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.lavender.200}",
              _dark: "{colors.lavender.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.lavender.500}",
              _dark: "{colors.lavender.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.lavender.500}",
              _dark: "{colors.lavender.700}",
            },
          },
          border: {
            value: {
              base: "{colors.lavender.100}",
              _dark: "{colors.lavender.900}",
            },
          },
        },

        purple: {
          contrast: {
            value: {
              base: "{colors.purple.50} !important",
              _dark: "{colors.purple.950} !important",
            },
          },
          fg: {
            value: {
              base: "{colors.purple.500} !important",
              _dark: "{colors.purple.400} !important",
            },
          },
          subtle: {
            value: {
              base: "{colors.purple.50} !important",
              _dark: "{colors.purple.950} !important",
            },
          },
          muted: {
            value: {
              base: "{colors.purple.100} !important",
              _dark: "{colors.purple.900} !important",
            },
          },
          emphasized: {
            value: {
              base: "{colors.purple.200} !important",
              _dark: "{colors.purple.800} !important",
            },
          },
          solid: {
            value: {
              base: "{colors.purple.500} !important",
              _dark: "{colors.purple.500} !important",
            },
          },
          focusRing: {
            value: {
              base: "{colors.purple.500} !important",
              _dark: "{colors.purple.700} !important",
            },
          },
          border: {
            value: {
              base: "{colors.purple.100} !important",
              _dark: "{colors.purple.900} !important",
            },
          },
        },

        bubblegumPink: {
          contrast: {
            value: {
              base: "{colors.bubblegumPink.50}",
              _dark: "{colors.bubblegumPink.100}",
            },
          },
          fg: {
            value: {
              base: "{colors.bubblegumPink.500}",
              _dark: "{colors.bubblegumPink.400}",
            },
          },
          subtle: {
            value: {
              base: "{colors.bubblegumPink.50}",
              _dark: "{colors.bubblegumPink.950}",
            },
          },
          muted: {
            value: {
              base: "{colors.bubblegumPink.100}",
              _dark: "{colors.bubblegumPink.900}",
            },
          },
          emphasized: {
            value: {
              base: "{colors.bubblegumPink.200}",
              _dark: "{colors.bubblegumPink.800}",
            },
          },
          solid: {
            value: {
              base: "{colors.bubblegumPink.500}",
              _dark: "{colors.bubblegumPink.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.bubblegumPink.500}",
              _dark: "{colors.bubblegumPink.700}",
            },
          },
          border: {
            value: {
              base: "{colors.bubblegumPink.100}",
              _dark: "{colors.bubblegumPink.900}",
            },
          },
        },

        pink: {
          contrast: {
            value: {
              base: "{colors.pink.50} !important",
              _dark: "{colors.pink.950} !important",
            },
          },
          fg: {
            value: {
              base: "{colors.pink.500} !important",
              _dark: "{colors.pink.400} !important",
            },
          },
          subtle: {
            value: {
              base: "{colors.pink.50} !important",
              _dark: "{colors.pink.950} !important",
            },
          },
          muted: {
            value: {
              base: "{colors.pink.100} !important",
              _dark: "{colors.pink.900} !important",
            },
          },
          emphasized: {
            value: {
              base: "{colors.pink.200} !important",
              _dark: "{colors.pink.800} !important",
            },
          },
          solid: {
            value: {
              base: "{colors.pink.500}",
              _dark: "{colors.pink.500}",
            },
          },
          focusRing: {
            value: {
              base: "{colors.pink.500} !important",
              _dark: "{colors.pink.700} !important",
            },
          },
          border: {
            value: {
              base: "{colors.pink.100} !important",
              _dark: "{colors.pink.900} !important",
            },
          },
        },
      },
      gradients: {},

      shadows: {
        xs: {
          value: {
            base: "-0.5px -0.5px 1px rgba(0,0,0,0.02), 0 1px 1px rgba(0,0,0,0.01) !important",
            _dark:
              "-0.5px -0.5px 1px rgba(0,0,0,0.08), 0 1px 1px rgba(0,0,0,0.07) !important",
          },
        },
        sm: {
          value: {
            base: "-1px -1px 3px rgba(0,0,0,0.035), 0 1.5px 3px rgba(0,0,0,0.025) !important",
            _dark:
              "-1px -1px 3px rgba(0,0,0,0.13), 0 1.5px 3px rgba(0,0,0,0.11) !important",
          },
        },
        md: {
          value: {
            base: "-1.5px -1.5px 5px rgba(0,0,0,0.045), 0 2.5px 5px rgba(0,0,0,0.035) !important",
            _dark:
              "-1.5px -1.5px 5px rgba(0,0,0,0.15), 0 2.5px 5px rgba(0,0,0,0.13) !important",
          },
        },
        lg: {
          value: {
            base: "-2px -2px 8px rgba(0,0,0,0.055), 0 3.5px 7px rgba(0,0,0,0.045) !important",
            _dark:
              "-2px -2px 8px rgba(0,0,0,0.17), 0 3.5px 7px rgba(0,0,0,0.15) !important",
          },
        },
        xl: {
          value: {
            base: "-3px -3px 12px rgba(0,0,0,0.065), 0 5px 10px rgba(0,0,0,0.055) !important",
            _dark:
              "-3px -3px 12px rgba(0,0,0,0.19), 0 5px 10px rgba(0,0,0,0.17) !important",
          },
        },
        "2xl": {
          value: {
            base: "-4px -4px 17px rgba(0,0,0,0.075), 0 7px 14px rgba(0,0,0,0.065) !important",
            _dark:
              "-4px -4px 17px rgba(0,0,0,0.22), 0 7px 14px rgba(0,0,0,0.20) !important",
          },
        },
      },

      radii: {},
      borders: {},

      spacing: {
        "2xs": { value: "4px" },
        xs: { value: "8px" },
        sm: { value: "12px" },
        md: { value: "5px" },
        lg: { value: "24px" },
        xl: { value: "32px" },
        "2xl": { value: "48px" },
        "3xl": { value: "64px" },
      },
      sizes: {
        headerH: { value: "56px" },
        tableRowH: { value: "56px" },
        tableCellH: { value: "56px" },
        tableActionsW: { value: "56px" },
        modalControlsW: { value: "70px" },
        feedbackMinH: { value: "240px" },
      },

      zIndex: {
        modal: { value: 1400 },
      },

      blurs: {
        none: { value: "0" },
        sm: { value: "4px" },
        md: { value: "10px" },
        lg: { value: "5px" },
        xl: { value: "50px" },
        backdrop: { value: "10px" },
      },
    },

    textStyles: {},

    layerStyles: {
      glass: {
        value: {
          position: "relative",
          isolation: "isolate",
          bg: "bg.bodyAlpha",
          border: "1px solid",
          borderColor: "#9b9b9b1a !important",
          backdropFilter: "blur(5px) saturate(120%)",
          WebkitBackdropFilter: "blur(5px) saturate(120%)",
          color: "fg",
          boxShadow: {
            base: "inset 0 1px 0 0 rgba(255, 255, 255, 0.95)",
            _dark: "inset 0 1px 0 0 rgba(255, 255, 255, 0.1)",
          },
          backgroundImage: {
            base: "linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0) 30%)",
            _dark:
              "linear-gradient(180deg, rgba(255, 255, 255, 0.008) 0%, rgba(255, 255, 255, 0) 30%)",
          },
          _after: {
            content: '""',
            position: "absolute",
            inset: "0",
            borderRadius: "inherit",
            pointerEvents: "none",
            background: {
              base: "radial-gradient(ellipse 65% 30% at 50% 100%, rgba(255, 255, 255, 0.75) 0%, rgba(255, 255, 255, 0) 75%)",
              _dark:
                "radial-gradient(ellipse 80% 45% at 50% 105%, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0) 70%)",
            },
          },
        },
      },
      glassGhost: {
        value: {
          bg: "transparent",
          color: "fg",
          transition: "background 150ms ease",
          _hover: {
            bg: {
              base: "rgba(255, 255, 255, 0.65)",
              _dark: "rgba(255, 255, 255, 0.08)",
            },
          },
          _active: {
            bg: {
              base: "rgba(255, 255, 255, 0.8)",
              _dark: "rgba(255, 255, 255, 0.14)",
            },
          },
        },
      },
      rimlessGlass: {
        value: {
          position: "relative",
          isolation: "isolate",
          bg: "bg.bodyAlpha",
          border: "1px solid",
          borderColor: "#9b9b9b1a !important",
          backdropFilter: "blur(5px) saturate(180%)",
          WebkitBackdropFilter: "blur(5px) saturate(180%)",
          color: "fg",
          // boxShadow: {
          //   base: "inset 0 1px 0 0 rgba(255, 255, 255, 0.95)",
          //   _dark: "inset 0 1px 0 0 rgba(255, 255, 255, 0.2)",
          // },
          backgroundImage: {
            base: "linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0) 30%)",
            _dark:
              "linear-gradient(180deg, rgba(255, 255, 255, 0.008) 0%, rgba(255, 255, 255, 0) 30%)",
          },
          _after: {
            content: '""',
            position: "absolute",
            inset: "0",
            borderRadius: "inherit",
            pointerEvents: "none",
            background: {
              base: "radial-gradient(ellipse 65% 30% at 50% 100%, rgba(255, 255, 255, 0.75) 0%, rgba(255, 255, 255, 0) 75%)",
              _dark:
                "radial-gradient(ellipse 80% 45% at 50% 105%, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0) 70%)",
            },
          },
        },
      },
      lightGlass: {
        value: {
          position: "relative",
          isolation: "isolate",
          bg: "rgba(255, 255, 255, 0.72)",
          border: "1px solid",
          borderColor: "rgba(0, 0, 0, 0.08) !important",
          backdropFilter: "blur(5px) saturate(180%)",
          WebkitBackdropFilter: "blur(5px) saturate(180%)",
          color: "#171717",
          boxShadow: "inset 0 1px 0 0 rgba(255, 255, 255, 0.95)",
          backgroundImage:
            "linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0) 30%)",
          _after: {
            content: '""',
            position: "absolute",
            inset: "0",
            borderRadius: "inherit",
            pointerEvents: "none",
            background:
              "radial-gradient(ellipse 65% 30% at 50% 100%, rgba(255, 255, 255, 0.75) 0%, rgba(255, 255, 255, 0) 75%)",
          },
        },
      },
      darkGlass: {
        value: {
          position: "relative",
          isolation: "isolate",
          bg: "rgba(23, 23, 23, 0.72)",
          border: "1px solid",
          borderColor: "rgba(255, 255, 255, 0.12) !important",
          backdropFilter: "blur(5px) saturate(180%)",
          WebkitBackdropFilter: "blur(5px) saturate(180%)",
          color: "#ffffff",
          boxShadow: "inset 0 1px 0 0 rgba(255, 255, 255, 0.2)",
          backgroundImage:
            "linear-gradient(180deg, rgba(255, 255, 255, 0.008) 0%, rgba(255, 255, 255, 0) 30%)",
          _after: {
            content: '""',
            position: "absolute",
            inset: "0",
            borderRadius: "inherit",
            pointerEvents: "none",
            background:
              "radial-gradient(ellipse 80% 45% at 50% 105%, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0) 70%)",
          },
        },
      },

      frosted: {
        value: {
          bg: "bg.bodyAlpha",
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(5px)",
        },
      },
      frostedInverted: {
        value: {
          bg: "bg.frostedInverted",
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(5px)",
        },
      },
      frostedLight: {
        value: {
          bg: "{colors.frostedLight}",
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(5px)",
        },
      },
      frostedDark: {
        value: {
          bg: "{colors.frostedDark}",
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(5px)",
        },
      },
    },

    animationStyles: {},

    recipes: {
      button: buttonRecipe,
      input: inputRecipe,
    },

    slotRecipes: {
      select: selectRecipe,
      checkbox: checkboxRecipe,
      dialog: dialogRecipe,
      drawer: drawerRecipe,
      carousel: carouselRecipe,
      steps: stepsRecipe,
    },
  },
});

export const chakraSystem = createSystem(defaultConfig, chakraConfig);

export default chakraSystem;
