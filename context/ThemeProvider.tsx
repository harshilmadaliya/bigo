'use client'
import React, { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext({
    theme : 'light',
    toggleTheme : () =>{}
})

export const useTheme = () => useContext(ThemeContext);






const ThemeProvider = ({children} : any) => {
    const [theme, setTheme] = useState('light');

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme') || 'light';
        setTheme(savedTheme);
        document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }, []);

    const toggleTheme = () =>{
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme)
        localStorage.setItem('theme',newTheme);

        document.documentElement.classList.remove("light", "dark");
        document.documentElement.classList.add(theme);
    }

  return (
    <ThemeContext.Provider value={{theme , toggleTheme}}>{children}</ThemeContext.Provider>
  )
}

export default ThemeProvider