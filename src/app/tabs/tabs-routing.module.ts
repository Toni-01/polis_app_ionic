import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabsPage } from './tabs.page';
const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'courses',
        loadChildren: () =>
          import('../pages/courses/courses.module').then(
            (m) => m.CoursesPageModule
          ),
      },
      {
        path: 'students',
        loadChildren: () =>
          import('../pages/students/students.module').then(
            (m) => m.StudentsPageModule
          ),
      },
      {
        path: 'teachers',
        loadChildren: () =>
          import('../pages/teachers/teachers.module').then(
            (m) => m.TeachersPageModule
          ),
      },
      {
        path: '',
        redirectTo: 'courses',
        pathMatch: 'full',
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TabsPageRoutingModule {}
