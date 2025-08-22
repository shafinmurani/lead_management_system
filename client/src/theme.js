import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: { main: "#5b21b6" }, // purple
    secondary: { main: "#06b6d4" }, // cyan
    background: { default: "#f7f7fb" },
  },
  shape: { borderRadius: 12 },
  typography: { button: { textTransform: "none" } },
});

export default theme;
