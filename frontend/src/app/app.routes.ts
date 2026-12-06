import { Routes } from '@angular/router';

import { authGuard } from './auth.guard';
import { CategoriesComponent } from './categories.component';
import { ItemFormComponent } from './item-form.component';
import { LoginComponent } from './login.component';

export const routes: Routes = [
  { path: '', redirectTo: '/categories', pathMatch: 'full' },
  { path: 'categories', component: CategoriesComponent, canActivate: [authGuard] },
  { path: 'item', component: ItemFormComponent, canActivate: [authGuard] },
  { path: 'item/:id', component: ItemFormComponent, canActivate: [authGuard] },
  { path: 'login', component: LoginComponent },
];
