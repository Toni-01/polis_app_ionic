import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
  LoadingController,
  ToastController,
  NavController,
  IonicModule,
} from '@ionic/angular';
import { TeacherService } from '../../../core/services/teacher.service';
import { TeacherDto } from '../../../core/models/teacher.dto';
import { ServerErrorEnum } from '../../../core/models/common.dto';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';

@Component({
  selector: 'app-teacher-form',
  templateUrl: './teacher-form.page.html',
  styleUrls: ['./teacher-form.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, SharedModule, RouterModule],
})
export class TeacherFormPage implements OnInit {
  teacherForm: FormGroup;
  isEditMode = false;
  teacherId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private teacherService: TeacherService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private navCtrl: NavController
  ) {
    this.teacherForm = this.fb.group({
      id: [null],
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      title: ['', [Validators.required, Validators.minLength(3)]],
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.teacherId = +id;
      this.loadTeacherData(this.teacherId);
    }
  }

  async presentToast(
    message: string,
    color: string = 'primary',
    duration: number = 3000
  ) {
    const toast = await this.toastCtrl.create({
      message,
      duration,
      color,
      position: 'top',
    });
    toast.present();
  }

  async loadTeacherData(id: number) {
    const loading = await this.loadingCtrl.create({
      message: 'Loading teacher data...',
    });
    await loading.present();
    this.teacherService.getTeacher({ id }).subscribe({
      next: (response) => {
        loading.dismiss();
        if (response.data) {
          this.teacherForm.patchValue(response.data);
        } else {
          this.presentToast('Teacher not found.', 'danger');
          this.navCtrl.back();
        }
      },
      error: (err) => {
        loading.dismiss();
        this.navCtrl.back();
      },
    });
  }

  async onSubmit() {
    if (this.teacherForm.invalid) {
      this.presentToast(
        'Please fill all required fields correctly.',
        'warning'
      );
      Object.values(this.teacherForm.controls).forEach((control) =>
        control.markAsTouched()
      );
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: this.isEditMode ? 'Updating teacher...' : 'Creating teacher...',
    });
    await loading.present();

    const teacherData: TeacherDto = this.teacherForm.value;
    teacherData.id = this.isEditMode ? this.teacherId : null;
    teacherData.courses = this.isEditMode
      ? this.teacherForm.value.courses || []
      : [];

    this.teacherService.upsertTeacher(teacherData).subscribe({
      next: (response) => {
        loading.dismiss();
        if (response.data?.id) {
          this.presentToast(
            this.isEditMode
              ? 'Teacher updated successfully!'
              : 'Teacher created successfully!',
            'success'
          );
          this.navCtrl.navigateBack('/tabs/teachers');
        } else if (
          response.status?.some((s) => s.code !== ServerErrorEnum.OK)
        ) {
        } else {
          this.presentToast('An unknown error occurred.', 'danger');
        }
      },
      error: (err) => {
        loading.dismiss();
      },
    });
  }

  get firstName() {
    return this.teacherForm.get('firstName');
  }
  get lastName() {
    return this.teacherForm.get('lastName');
  }
  get title() {
    return this.teacherForm.get('title');
  }
}
