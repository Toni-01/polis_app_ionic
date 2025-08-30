import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
  AlertController,
  LoadingController,
  NavController,
  ToastController,
  AlertInput as IonAlertInput,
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
  selector: 'app-student-detail',
  templateUrl: './student-detail.page.html',
  styleUrls: ['./student-detail.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, SharedModule, RouterModule],
})
export class StudentDetailPage implements OnInit {
  student: StudentDto | null = null;
  studentId: number | null = null;
  isLoading = false;

  availableCourses: CourseDto[] = [];
  isLoadingCourses = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private studentService: StudentService,
    private courseService: CourseService,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private navCtrl: NavController
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.studentId = +id;
      this.loadStudentDetails();
    } else {
      this.presentToast('Student ID not found.', 'danger');
      this.navCtrl.back();
    }
  }

  ionViewWillEnter() {
    if (this.studentId) {
      this.loadStudentDetails();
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

  async loadStudentDetails(refresher?: any) {
    if (!this.studentId) return;
    this.isLoading = true;
    const loading = await this.loadingCtrl.create({
      message: 'Loading student details...',
    });
    if (!refresher) await loading.present();

    this.studentService.getStudent({ id: this.studentId }).subscribe({
      next: (response) => {
        if (!refresher) loading.dismiss();
        if (refresher) refresher.target.complete();
        this.isLoading = false;
        if (response.data) {
          this.student = response.data;
        } else {
          this.presentToast('Student not found.', 'danger');
          this.navCtrl.back();
        }
      },
      error: (err) => {
        if (!refresher) loading.dismiss();
        if (refresher) refresher.target.complete();
        this.isLoading = false;
        this.navCtrl.back();
      },
    });
  }

  async openChangeCourseModal() {
    await this.loadAvailableCoursesForModal();

    const alertInputs: IonAlertInput[] = this.availableCourses.map(
      (course) => ({
        name: 'courseId',
        type: 'radio',
        label: `${course.title} (${course.code})`,
        value: course.id,
        checked: this.student?.course?.id === course.id,
      })
    );

    alertInputs.unshift({
      name: 'courseId',
      type: 'radio',
      label: '-- No Course --',
      value: null,
      checked: !this.student?.course,
    });

    const alert = await this.alertCtrl.create({
      header: 'Select Course',
      inputs: alertInputs,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Ok',
          handler: (selectedCourseId) => {
            if (selectedCourseId === undefined) return false;
            this.handleChangeCourse(selectedCourseId);
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  async loadAvailableCoursesForModal() {
    if (this.availableCourses.length > 0 && !this.isLoadingCourses) return;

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
      next: (res) => {
        loading.dismiss();
        this.isLoadingCourses = false;
        this.availableCourses = res.slice?.content || [];
      },
      error: (err) => {
        loading.dismiss();
        this.isLoadingCourses = false;
        this.presentToast('Failed to load courses.', 'danger');
      },
    });
  }

  async handleChangeCourse(selectedCourseId: number | null | undefined) {
    if (!this.studentId) {
      this.presentToast(
        'Student ID is missing. Cannot update course.',
        'danger'
      );
      return;
    }

    if (selectedCourseId === undefined) {
      this.presentToast('No course selected.', 'warning');
      return;
    }

    const currentCourseId = this.student?.course?.id || null;

    if (selectedCourseId === currentCourseId) {
      this.presentToast('No change in course selection.', 'medium');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Updating course assignment...',
    });
    await loading.present();

    let operationObservable;
    const studentIdForDto: number = this.studentId;

    if (selectedCourseId !== null) {
      const assocDto: CourseStudentAssocDto = {
        idStudent: studentIdForDto,
        idCourse: selectedCourseId,
      };
      operationObservable =
        this.studentService.associateStudentToCourse(assocDto);
    } else if (currentCourseId !== null) {
      const assocDto: CourseStudentAssocDto = {
        idStudent: studentIdForDto,
        idCourse: currentCourseId,
      };
      operationObservable =
        this.studentService.removeStudentFromCourse(assocDto);
    } else {
      loading.dismiss();
      this.presentToast('No course action to perform.', 'medium');
      return;
    }

    operationObservable.subscribe({
      next: (response) => {
        loading.dismiss();
        if (response.status?.some((s) => s.code !== ServerErrorEnum.OK)) {
        } else {
          this.presentToast('Course assignment updated.', 'success');
          this.loadStudentDetails();
        }
      },
      error: (err) => {
        loading.dismiss();
        console.error('Error handling course change:', err);
      },
    });
  }

  goToEditStudent() {
    if (this.studentId) {
      this.router.navigate(['/tabs/students/edit', this.studentId]);
    }
  }
}
