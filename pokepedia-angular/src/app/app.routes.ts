import { Routes } from '@angular/router';
import { MainPage } from './main-page/main-page';
import { AboutMe } from './about-me/about-me';
import { Explore } from './explore/explore';

export const routes: Routes = [
  { path: '', component: MainPage },
  { path: 'about', component: AboutMe },
  { path: 'explore', component: Explore },
];
