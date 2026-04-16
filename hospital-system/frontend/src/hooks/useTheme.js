import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";

export const useTheme = () => {
  const context = useContext(ThemeContext);

  return {
    isDarkMode: context.theme === "dark",
    toggleTheme: context.toggleTheme,
  };
};