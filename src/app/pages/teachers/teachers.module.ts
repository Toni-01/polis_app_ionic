import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { TeachersPageRoutingModule } from './teachers-routing.module';
import { SharedModule } from '../../shared/shared.module';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    TeachersPageRoutingModule,
    SharedModule,
    InfiniteScrollDirective,
  ],
})
export class TeachersPageModule {}
