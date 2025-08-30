import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TeacherListPage } from './teacher-list/teacher-list.page';
import { TeacherFormPage } from './teacher-form/teacher-form.page';
import { TeacherDetailPage } from './teacher-detail/teacher-detail.page';

const routes: Routes = [
  {
    path: '',
    component: TeacherListPage,
  },
  {
    path: 'new',
    component: TeacherFormPage,
  },
  {
    path: 'edit/:id',
    component: TeacherFormPage,
  },
  {
    path: 'detail/:id',
    component: TeacherDetailPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TeachersPageRoutingModule {}
