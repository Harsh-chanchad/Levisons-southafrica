/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./theme/**/*.{js,jsx,ts,tsx,html}"],
  corePlugins: {
    preflight: false, // avoid clashes with Less styles
  },
  theme: {
    extend: {
      // Custom colors from variables.less
      colors: {
        "brand-color": "#B0974A",
        "size-color": "#7B7B7B",
        "font-color": "#424242",
        "levisons-dark": "#222222",
        "levisons-white": "#ffffff",
        "levisons-black": "#000000",
        "error-text": "#d02e2e",
      },

      // Custom font families from fonts.less
      fontFamily: {
        archivo: ["Archivo"],
        // "road-radio": ["RoadRadio"],
        tenorsans: ['"Tenor Sans"', "sans-serif"],
        poppins: ["Poppins"],
      },

      // Custom font sizes from variables.less
      fontSize: {
        "text-1": "11px",
        "text-2": "12px",
        "text-3": "8px",
        "text-4": "10px",
        "paragraph-1": "32px",
        "paragraph-1-sm": "20px",
        "paragraph-2": "16px",
        "heading-2": "72px",
        "heading-2-sm": "40px",
        "heading-3": "49px",
        "subheading-1": "16px",
        "subheading-2": "32px",
        "subheading-2-sm": "20px",
      },
    },
  },
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/typography"),
    require("@tailwindcss/aspect-ratio"),

    // Custom utility classes plugin
    function ({ addUtilities, theme }) {
      const newUtilities = {
        // Typography Group - Mobile and Desktop
        ".typography-group": {
          fontSize: "13.5px",
          color: "#222222",
          lineHeight: "19.5px",
          "@media (min-width: 1024px)": {
            fontSize: "14.5px",
            lineHeight: "20.71px",
          },
        },

        // Text utilities matching LESS classes
        ".heading-2": {
          fontSize: theme("fontSize.heading-2"),
          fontWeight: "200",
          // "@media (max-width: 768px)": {
          //   fontSize: theme("fontSize.heading-2-mobile"),
          // },
        },
        ".heading-3": {
          fontSize: theme("fontSize.paragraph-1"),
          fontWeight: "200",
          fontFamily: theme("fontFamily.archivo"),
          color: theme("colors.neutral-light"),

          "@media (max-width: 768px)": {
            fontSize: theme("fontSize.paragraph-1-sm"),
          },
        },
        ".heading-4": {
          fontSize: theme("fontSize.heading-4"),
          fontWeight: "200",
        },
        ".paragraph-1": {
          fontSize: theme("fontSize.paragraph-1"),
          fontWeight: "200",
          color: theme("colors.ekke-black"),
          // "@media (max-width: 768px)": {
          //   fontSize: theme("fontSize.paragraph-1-mobile"),
          // },
        },
        ".subheading-1": {
          fontSize: theme("fontSize.subheading-1"),
          fontWeight: "700",
          color: theme("colors.ekke-black"),
          fontFamily: theme("fontFamily.road-radio"),
        },
        ".subheading-2": {
          fontSize: theme("fontSize.subheading-2"),
          fontWeight: "200",
          color: theme("colors.ekke-black"),
          // "@media (max-width: 768px)": {
          //   fontSize: theme("fontSize.subheading-2-mobile"),
          // },
        },
        ".subheading-3": {
          fontSize: theme("fontSize.text-1"),
          fontWeight: "700",
          color: theme("colors.ekke-black"),
          fontFamily: theme("fontFamily.road-radio"),
          // "@media (max-width: 768px)": {
          //   fontSize: theme("fontSize.subheading-2-mobile"),
          // },
        },
        ".subheading-4": {
          fontSize: theme("fontSize.subheading-1"),
          fontWeight: "700",
          color: theme("colors.ekke-black"),
          fontFamily: theme("fontFamily.road-radio"),
          // "@media (max-width: 768px)": {
          //   fontSize: theme("fontSize.subheading-2-mobile"),
          // },
        },

        ".subheading-5": {
          fontSize: theme("fontSize.text-4"),
          fontWeight: "700",
          fontFamily: theme("fontFamily.road-radio"),

          // "@media (max-width: 768px)": {
          //   fontSize: theme("fontSize.subheading-2-mobile"),
          // },
        },
        ".body-1": {
          fontSize: theme("fontSize.text-1"),
          fontWeight: "400",
          color: theme("colors.ekke-black"),
          fontFamily: theme("fontFamily.archivo"),
          textTransform: "uppercase",
        },

        ".body-2": {
          fontSize: theme("fontSize.text-1"),
          fontWeight: "400",
          fontFamily: theme("fontFamily.archivo"),
          lineHeight: "120%",
        },

        ".body-3": {
          fontSize: theme("fontSize.text-2"),
          fontWeight: "400",
          fontFamily: theme("fontFamily.archivo"),
          lineHeight: "120%",
        },
        ".body-4": {
          fontSize: theme("fontSize.text-3"),
          fontWeight: "400",
          fontFamily: theme("fontFamily.archivo"),
        },
        ".body-5": {
          fontSize: theme("fontSize.text-4"),
          fontWeight: "400",
          fontFamily: theme("fontFamily.archivo"),
        },

        // Flex utilities commonly used
        ".ekke-flex-center": {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },

        ".ekke-flex-between": {
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        },

        // Levisons typography utilities
        ".levisonsdark": {
          fontSize: "13px",
          lineHeight: "21px",
          color: "#222222",
          "@media (min-width: 768px)": {
            fontSize: "14px",
            lineHeight: "21px",
          },
        },

        ".levisonsgray": {
          fontSize: "13px",
          lineHeight: "21px",
          color: "#595959",
          "@media (min-width: 769px)": {
            fontSize: "14px",
            lineHeight: "21px",
          },
        },

        // Common typography utilities - Font Weight 400
        ".levisons-dark-400": {
          fontFamily: theme("fontFamily.poppins"),
          fontSize: "13px",
          lineHeight: "18px",
          color: "#222222",
          letterSpacing: "normal",
          fontWeight: "400",
          "@media (min-width: 1024px)": {
            fontSize: "14.5px",
            lineHeight: "20.71px",
          },
        },

        // Common typography utilities - Font Weight 700
        ".levisons-dark-700": {
          fontFamily: theme("fontFamily.poppins"),
          fontSize: "13px",
          lineHeight: "18px",
          color: "#222222",
          letterSpacing: "normal",
          fontWeight: "700",
          "@media (min-width: 1024px)": {
            fontSize: "14.5px",
            lineHeight: "20.71px",
          },
        },
        ".levisons-gray-400": {
          fontFamily: theme("fontFamily.poppins"),
          fontSize: "13px",
          lineHeight: "18px",
          color: "#222222",
          letterSpacing: "normal",
          fontWeight: "400",
          "@media (min-width: 1024px)": {
            fontSize: "14.5px",
            lineHeight: "20.71px",
          },
        },

        // Common typography utilities - Font Weight 700
        ".levisons-gray-700": {
          fontFamily: theme("fontFamily.poppins"),
          fontSize: "13px",
          lineHeight: "18px",
          color: "#222222",
          letterSpacing: "normal",
          fontWeight: "700",
          "@media (min-width: 1024px)": {
            fontSize: "14.5px",
            lineHeight: "20.71px",
          },
        },
      };

      addUtilities(newUtilities);
    },
  ],
};
