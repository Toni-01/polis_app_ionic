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
import { StudentService } from '../../../core/services/student.service';
import { CourseService } from '../../../core/services/course.service';
import {
  StudentDto,
  CourseStudentAssocDto,
} from '../../../core/models/student.dto';
import { CourseDto } from '../../../core/models/course.dto';
import {
  ServerErrorEnum,
  SimpleStringFilterDto,
} from '../../../core/models/common.dto';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';

@Component({
  selector: 'app-student-form',
  templateUrl: './student-form.page.html',
  styleUrls: ['./student-form.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, SharedModule, RouterModule],
})
export class StudentFormPage implements OnInit {
  studentForm: FormGroup;
  isEditMode = false;
  studentId: number | null = null;
  originalStudentData: StudentDto | null = null;
  availableCourses: CourseDto[] = [];
  isLoadingCourses = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private studentService: StudentService,
    private courseService: CourseService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private navCtrl: NavController
  ) {
    this.studentForm = this.fb.group({
      id: [null],
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      serialNumber: [
        '',
        [Validators.required, Validators.pattern('^[A-Za-z0-9]+$')],
      ],
      courseId: [null],
    });
  }

  ngOnInit() {
    this.loadAvailableCourses();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.studentId = +id;
      this.loadStudentData(this.studentId);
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

  async loadAvailableCourses() {
    this.isLoadingCourses = true;
    const loading = await this.loadingCtrl.create({
      message: 'Loading courses...',
    });
    await loading.present();
    const filter: SimpleStringFilterDto = {
      filter: null,
      pagination: { pageNumber: 0, pageSize: 100 },
    };

    this.courseService.filterCourses(filter).subscribe({
      next: (response) => {
        loading.dismiss();
        this.isLoadingCourses = false;
        if (response.slice?.content) {
          this.availableCourses = response.slice.content;
        } else {
          this.availableCourses = [];
          this.presentToast('Could not load courses for selection.', 'warning');
        }
      },
      error: (err) => {
        loading.dismiss();
        this.isLoadingCourses = false;
        this.availableCourses = [];
        console.error('Error loading courses', err);
      },
    });
  }

  async loadStudentData(id: number) {
    const loading = await this.loadingCtrl.create({
      message: 'Loading student data...',
    });
    await loading.present();
    this.studentService.getStudent({ id }).subscribe({
      next: (response) => {
        loading.dismiss();
        if (response.data) {
          this.originalStudentData = response.data;
          this.studentForm.patchValue({
            id: response.data.id,
            firstName: response.data.firstName,
            lastName: response.data.lastName,
            serialNumber: response.data.serialNumber,
            courseId: response.data.course ? response.data.course.id : null,
          });
        } else {
          this.presentToast('Student not found.', 'danger');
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
    if (this.studentForm.invalid) {
      this.presentToast(
        'Please fill all required fields correctly.',
        'warning'
      );
      Object.values(this.studentForm.controls).forEach((control) =>
        control.markAsTouched()
      );
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: this.isEditMode ? 'Updating student...' : 'Creating student...',
    });
    await loading.present();

    const formValue = this.studentForm.value;
    const studentData: StudentDto = {
      id: this.isEditMode ? this.studentId : null,
      firstName: formValue.firstName,
      lastName: formValue.lastName,
      serialNumber: formValue.serialNumber,
      course: null,
    };

    this.studentService.upsertStudent(studentData).subscribe({
      next: async (response) => {
        if (response.data?.id) {
          const upsertedStudentId = response.data.id;
          await this.handleCourseAssociation(
            upsertedStudentId,
            formValue.courseId,
            loading
          );
        } else if (
          response.status?.some((s) => s.code !== ServerErrorEnum.OK)
        ) {
          loading.dismiss();
        } else {
          loading.dismiss();
          this.presentToast(
            'An unknown error occurred during student upsert.',
            'danger'
          );
        }
      },
      error: (err) => {
        loading.dismiss();
        console.error('Error upserting student', err);
      },
    });
  }

  private async handleCourseAssociation(
    studentId: number,
    selectedCourseId: number | null,
    loading: HTMLIonLoadingElement
  ) {
    const originalCourseId = this.originalStudentData?.course?.id || null;
    let operationPromise: Promise<any> = Promise.resolve();

    if (selectedCourseId && selectedCourseId !== originalCourseId) {
      const assocDto: CourseStudentAssocDto = {
        idStudent: studentId,
        idCourse: selectedCourseId,
      };
      operationPromise = new Promise((resolve, reject) => {
        this.studentService.associateStudentToCourse(assocDto).subscribe({
          next: (res) =>
            res.status?.some((s) => s.code !== ServerErrorEnum.OK)
              ? reject(res.status)
              : resolve(true),
          error: (err) => reject(err),
        });
      });
    } else if (!selectedCourseId && originalCourseId) {
      const assocDto: CourseStudentAssocDto = {
        idStudent: studentId,
        idCourse: originalCourseId,
      };
      operationPromise = new Promise((resolve, reject) => {
        this.studentService.removeStudentFromCourse(assocDto).subscribe({
          next: (res) =>
            res.status?.some((s) => s.code !== ServerErrorEnum.OK)
              ? reject(res.status)
              : resolve(true),
          error: (err) => reject(err),
        });
      });
    }

    try {
      await operationPromise;
      this.presentToast(
        this.isEditMode
          ? 'Student updated successfully!'
          : 'Student created successfully!',
        'success'
      );
      this.navCtrl.navigateBack('/tabs/students');
    } catch (error) {
      console.error('Error during course association:', error);
    } finally {
      if (loading) await loading.dismiss();
    }
  }

  get firstName() {
    return this.studentForm.get('firstName');
  }
  get lastName() {
    return this.studentForm.get('lastName');
  }
  get serialNumber() {
    return this.studentForm.get('serialNumber');
  }
  get courseId() {
    return this.studentForm.get('courseId');
  }
}
