import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TeacherFormPage } from './teacher-form.page';

describe('TeacherFormPage', () => {
  let component: TeacherFormPage;
  let fixture: ComponentFixture<TeacherFormPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(TeacherFormPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
