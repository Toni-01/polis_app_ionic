import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CourseListPage } from './course-list/course-list.page';
import { CourseFormPage } from './course-form/course-form.page';
import { CourseDetailPage } from './course-detail/course-detail.page';

const routes: Routes = [
  {
    path: '',
    component: CourseListPage,
  },
  {
    path: 'new',
    component: CourseFormPage,
  },
  {
    path: 'edit/:id',
    component: CourseFormPage,
  },
  {
    path: 'detail/:id',
    component: CourseDetailPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CoursesPageRoutingModule {}
