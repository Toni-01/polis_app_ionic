import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { CoursesPageRoutingModule } from './courses-routing.module';
import { SharedModule } from '../../shared/shared.module';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    CoursesPageRoutingModule,
    SharedModule,
    InfiniteScrollDirective,
  ],
})
export class CoursesPageModule {}
