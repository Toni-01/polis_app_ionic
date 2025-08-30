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
  AlertController,
  IonicModule,
} from '@ionic/angular';
import { CourseService } from '../../../core/services/course.service';
import { TeacherService } from '../../../core/services/teacher.service';
import {
  CourseDto,
  CourseTeacherAssocDto,
} from '../../../core/models/course.dto';
import { TeacherDto } from '../../../core/models/teacher.dto';
import {
  ServerErrorEnum,
  SimpleStringFilterDto,
  Pagination,
} from '../../../core/models/common.dto';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';

@Component({
  selector: 'app-course-form',
  templateUrl: './course-form.page.html',
  styleUrls: ['./course-form.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, SharedModule, RouterModule],
})
export class CourseFormPage implements OnInit {
  courseForm: FormGroup;
  isEditMode = false;
  courseId: number | null = null;
  originalCourseData: CourseDto | null = null;

  availableTeachers: TeacherDto[] = [];
  isLoadingTeachers = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private courseService: CourseService,
    private teacherService: TeacherService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private navCtrl: NavController
  ) {
    this.courseForm = this.fb.group({
      id: [null],
      code: ['', [Validators.required, Validators.minLength(3)]],
      title: ['', [Validators.required, Validators.minLength(5)]],
      description: ['', [Validators.required]],
      year: [
        new Date().getFullYear(),
        [Validators.required, Validators.pattern('^[0-9]{4}$')],
      ],
      teacherId: [null as number | null],
    });
  }

  ngOnInit() {
    this.loadAvailableTeachers();
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.courseId = +idParam;
      this.loadCourseData(this.courseId);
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

  async loadAvailableTeachers() {
    this.isLoadingTeachers = true;
    const loading = await this.loadingCtrl.create({
      message: 'Loading teachers...',
    });
    await loading.present();

    const filterPagination: Pagination = { pageNumber: 0, pageSize: 100 };
    const filter: SimpleStringFilterDto = {
      filter: null,
      pagination: filterPagination,
    };

    this.teacherService.filterTeachers(filter).subscribe({
      next: (response) => {
        loading.dismiss();
        this.isLoadingTeachers = false;
        if (response.slice && response.slice.content) {
          this.availableTeachers = response.slice.content;
        } else {
          this.availableTeachers = [];
          if (!response.status?.some((s) => s.code === ServerErrorEnum.OK)) {
            this.presentToast(
              'Could not load teachers for selection.',
              'warning'
            );
          }
        }
      },
      error: (err) => {
        loading.dismiss();
        this.isLoadingTeachers = false;
        this.availableTeachers = [];
        console.error('Error loading teachers', err);
      },
    });
  }

  async loadCourseData(id: number) {
    const loading = await this.loadingCtrl.create({
      message: 'Loading course data...',
    });
    await loading.present();
    this.courseService.getCourse({ id }).subscribe({
      next: (response) => {
        loading.dismiss();
        if (response.data) {
          this.originalCourseData = response.data;
          this.courseForm.patchValue({
            code: response.data.code,
            title: response.data.title,
            description: response.data.description,
            year: response.data.year,
            teacherId: response.data.teacher ? response.data.teacher.id : null,
          });
        } else {
          this.presentToast('Course not found.', 'danger');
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
    if (this.courseForm.invalid) {
      this.presentToast(
        'Please fill all required fields correctly.',
        'warning'
      );
      Object.values(this.courseForm.controls).forEach((control) => {
        control.markAsTouched();
      });
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: this.isEditMode ? 'Updating course...' : 'Creating course...',
    });
    await loading.present();

    const formValue = this.courseForm.value;

    const minimalCourseData: CourseDto = {
      id: this.isEditMode ? this.courseId : null,
      code: formValue.code,
      title: formValue.title,
      description: formValue.description,
      year: formValue.year,
      teacher: null,
      students: null,
    };

    this.courseService.upsertCourse(minimalCourseData).subscribe({
      next: async (response) => {
        if (response.data && response.data.id) {
          const upsertedCourseId = response.data.id;
          await this.handleTeacherAssociation(
            upsertedCourseId,
            formValue.teacherId,
            loading
          );
        } else if (
          response.status &&
          response.status.some((s) => s.code !== ServerErrorEnum.OK)
        ) {
          await loading.dismiss();
        } else {
          await loading.dismiss();
          this.presentToast(
            'An unknown error occurred during course save.',
            'danger'
          );
        }
      },
      error: async (err) => {
        await loading.dismiss();
        console.error('Error saving course', err);
      },
    });
  }

  private async handleTeacherAssociation(
    courseId: number,
    selectedTeacherId: number | null,
    mainUpsertLoading: HTMLIonLoadingElement
  ) {
    const originalTeacherId = this.originalCourseData?.teacher?.id || null;
    let associationChanged = false;
    let operationPromise: Promise<any> = Promise.resolve(true);
    if (selectedTeacherId !== originalTeacherId) {
      associationChanged = true;
      if (selectedTeacherId !== null) {
        const assocDto: CourseTeacherAssocDto = {
          idCourse: courseId,
          idTeacher: selectedTeacherId,
        };
        operationPromise = new Promise((resolve, reject) => {
          this.courseService.associateTeacherToCourse(assocDto).subscribe({
            next: (assocResponse) =>
              assocResponse.status?.some((s) => s.code !== ServerErrorEnum.OK)
                ? reject(assocResponse.status)
                : resolve(true),
            error: (assocError) => reject(assocError),
          });
        });
      } else if (originalTeacherId !== null) {
        const assocDto: CourseTeacherAssocDto = {
          idCourse: courseId,
          idTeacher: originalTeacherId,
        };
        operationPromise = new Promise((resolve, reject) => {
          this.courseService.removeTeacherFromCourse(assocDto).subscribe({
            next: (removeResponse) =>
              removeResponse.status?.some((s) => s.code !== ServerErrorEnum.OK)
                ? reject(removeResponse.status)
                : resolve(true),
            error: (removeError) => reject(removeError),
          });
        });
      } else {
        associationChanged = false;
      }
    }

    try {
      const associationResult = await operationPromise;
      if (associationResult) {
        this.presentToast(
          this.isEditMode
            ? 'Course updated successfully!'
            : 'Course created successfully!',
          'success'
        );
        this.navCtrl.navigateBack('/tabs/courses');
      } else {
      }
    } catch (error) {
      console.error('Error during teacher association step:', error);
    } finally {
      if (mainUpsertLoading) {
        try {
          await mainUpsertLoading.dismiss();
        } catch (e) {
          /* ignore if already dismissed */
        }
      }
    }
  }

  get code() {
    return this.courseForm.get('code');
  }
  get title() {
    return this.courseForm.get('title');
  }
  get description() {
    return this.courseForm.get('description');
  }
  get year() {
    return this.courseForm.get('year');
  }
  get teacherIdFormControl() {
    return this.courseForm.get('teacherId');
  }
}
