import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { StudentsPageRoutingModule } from './students-routing.module';
import { SharedModule } from '../../shared/shared.module';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    StudentsPageRoutingModule,
    SharedModule,
    InfiniteScrollDirective,
  ],
})
export class StudentsPageModule {}
