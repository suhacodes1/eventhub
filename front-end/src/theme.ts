import { extendTheme } from "@chakra-ui/react";

const theme = extendTheme({
  fonts: {
    heading: `sans-serif`,
    body: `sans-serif`,
    mono: `'Monomaniac One', sans-serif`,
  },
  colors: {
    brand: {
      500: "#600000",
      600: "#630000",
    },
    background: {
      light: "#FAF4E8",
    },
  },
  styles: {
    global: {
      body: {
        bg: "background.light",
        color: "brand.700",
      },
    },
  },
});

export default theme;
