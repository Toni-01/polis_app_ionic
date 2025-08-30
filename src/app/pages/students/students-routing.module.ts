import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { StudentListPage } from './student-list/student-list.page';
import { StudentFormPage } from './student-form/student-form.page';
import { StudentDetailPage } from './student-detail/student-detail.page';

const routes: Routes = [
  {
    path: '',
    component: StudentListPage,
  },
  {
    path: 'new',
    component: StudentFormPage,
  },
  {
    path: 'edit/:id',
    component: StudentFormPage,
  },
  {
    path: 'detail/:id',
    component: StudentDetailPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class StudentsPageRoutingModule {}
