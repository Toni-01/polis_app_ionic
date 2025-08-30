import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CourseFormPageRoutingModule } from './course-form-routing.module';

import { CourseFormPage } from './course-form.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CourseFormPageRoutingModule
  ],
  declarations: [CourseFormPage]
})
export class CourseFormPageModule {}
