import type { Routes } from '@angular/router';

import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'tab1',
        children: [
          {
            path: '',
            loadComponent: () => import('../_ciele/tab1.page').then((m) => m.Tab1Page),
          },
          {
            path: 'goal/:id',
            loadComponent: () => import('../_ciele/goal-detail/goal-detail.page').then((m) => m.GoalDetailPage),
          },
        ],
      },
      {
        path: 'tab2',
        loadComponent: () => import('../_statistiky/tab2.page').then((m) => m.Tab2Page),
      },
      {
        path: 'tab3',
        loadComponent: () => import('../_profil/tab3.page').then((m) => m.Tab3Page),
      },
      {
        path: '',
        redirectTo: '/tabs/tab1',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/tab1',
    pathMatch: 'full',
  },
];
