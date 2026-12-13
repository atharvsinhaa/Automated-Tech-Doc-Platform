import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

import { Sidebar } from './layouts/sidebar/sidebar';
import { Navbar } from './layouts/navbar/navbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    Sidebar,
    Navbar
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

}