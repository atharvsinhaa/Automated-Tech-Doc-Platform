import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  isDarkMode = true;

  constructor() {

    const savedTheme = localStorage.getItem('theme');

    if (savedTheme === 'light') {

      this.isDarkMode = false;

      document.body.classList.add('light-theme');

    } else {

      this.isDarkMode = true;

      document.body.classList.remove('light-theme');

    }

  }

  toggleTheme() {

    this.isDarkMode = !this.isDarkMode;

    if (this.isDarkMode) {

      document.body.classList.remove('light-theme');

      localStorage.setItem('theme', 'dark');

    } else {

      document.body.classList.add('light-theme');

      localStorage.setItem('theme', 'light');

    }

  }

}
