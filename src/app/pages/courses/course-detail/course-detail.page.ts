import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
  AlertController,
  LoadingController,
  ModalController,
  NavController,
  ToastController,
  AlertInput as IonAlertInput,
  IonicModule,
} from '@ionic/angular';
import { CourseService } from '../../../core/services/course.service';
import { TeacherService } from '../../../core/services/teacher.service';
import { StudentService } from '../../../core/services/student.service';
import {
  CourseDto,
  CourseTeacherAssocDto,
} from '../../../core/models/course.dto';
import {
  StudentDto,
  CourseStudentAssocDto,
} from '../../../core/models/student.dto';
import { TeacherDto } from '../../../core/models/teacher.dto';
import {
  ServerErrorEnum,
  SimpleStringFilterDto,
} from '../../../core/models/common.dto';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';

@Component({
  selector: 'app-course-detail',
  templateUrl: './course-detail.page.html',
  styleUrls: ['./course-detail.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, SharedModule, RouterModule],
})
export class CourseDetailPage implements OnInit {
  course: CourseDto | null = null;
  courseId: number | null = null;
  isLoading = false;

  availableTeachers: TeacherDto[] = [];
  isLoadingTeachers = false;

  availableStudents: StudentDto[] = [];
  isLoadingStudents = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private courseService: CourseService,
    private teacherService: TeacherService,
    private studentService: StudentService,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private modalCtrl: ModalController,
    private navCtrl: NavController
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.courseId = +id;
      this.loadCourseDetails();
    } else {
      this.presentToast('Course ID not found.', 'danger');
      this.navCtrl.back();
    }
  }

  ionViewWillEnter() {
    if (this.courseId) {
      this.loadCourseDetails();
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

  async loadCourseDetails(refresher?: any) {
    if (!this.courseId) return;
    this.isLoading = true;
    const loading = await this.loadingCtrl.create({
      message: 'Loading course details...',
    });
    if (!refresher) await loading.present();

    this.courseService.getCourse({ id: this.courseId }).subscribe({
      next: (response) => {
        if (!refresher) loading.dismiss();
        if (refresher) refresher.target.complete();
        this.isLoading = false;
        if (response.data) {
          this.course = response.data;
        } else {
          this.presentToast('Course not found.', 'danger');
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

  async openChangeTeacherModal() {
    await this.loadAvailableTeachersForModal();

    const alertInputs: IonAlertInput[] = this.availableTeachers.map(
      (teacher) => ({
        name: 'teacherId',
        type: 'radio',
        label: `${teacher.firstName} ${teacher.lastName}`,
        value: teacher.id,
        checked: this.course?.teacher?.id === teacher.id,
      })
    );

    alertInputs.unshift({
      name: 'teacherId',
      type: 'radio',
      label: '-- No Teacher --',
      value: null,
      checked: !this.course?.teacher,
    });

    const alert = await this.alertCtrl.create({
      header: 'Select Teacher',
      inputs: alertInputs,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Ok',
          handler: (selectedTeacherId) => {
            if (selectedTeacherId === undefined) {
              this.presentToast('Please make a selection.', 'warning');
              return false;
            }
            this.handleChangeTeacher(selectedTeacherId);
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  async loadAvailableTeachersForModal() {
    if (this.availableTeachers.length > 0 && !this.isLoadingTeachers) return;
    this.isLoadingTeachers = true;
    const loading = await this.loadingCtrl.create({
      message: 'Loading teachers...',
    });
    await loading.present();
    const filter: SimpleStringFilterDto = {
      filter: null,
      pagination: { pageNumber: 0, pageSize: 100 },
    };
    this.teacherService.filterTeachers(filter).subscribe({
      next: (res) => {
        loading.dismiss();
        this.isLoadingTeachers = false;
        this.availableTeachers = res.slice?.content || [];
      },
      error: (err) => {
        loading.dismiss();
        this.isLoadingTeachers = false;
        this.presentToast('Failed to load teachers.', 'danger');
      },
    });
  }

  async handleChangeTeacher(selectedTeacherId: number | null | undefined) {
    if (!this.courseId) return;

    if (selectedTeacherId === undefined) {
      this.presentToast('No teacher selected.', 'warning');
      return;
    }

    const currentTeacherId = this.course?.teacher?.id || null;

    if (selectedTeacherId === currentTeacherId) {
      this.presentToast('No change in teacher selection.', 'medium');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Updating teacher...',
    });
    await loading.present();

    let operationObservable;
    const assocDto: CourseTeacherAssocDto = {
      idCourse: this.courseId,
      idTeacher: null,
    };
    if (selectedTeacherId !== null) {
      assocDto.idTeacher = selectedTeacherId;
      operationObservable =
        this.courseService.associateTeacherToCourse(assocDto);
    } else if (currentTeacherId !== null) {
      assocDto.idTeacher = currentTeacherId;
      operationObservable =
        this.courseService.removeTeacherFromCourse(assocDto);
    } else {
      loading.dismiss();
      this.presentToast('No teacher action to perform.', 'medium');
      return;
    }

    operationObservable.subscribe({
      next: (response) => {
        loading.dismiss();
        if (
          response.status &&
          response.status.some((s) => s.code !== ServerErrorEnum.OK)
        ) {
        } else {
          this.presentToast('Teacher updated successfully.', 'success');
          this.loadCourseDetails();
        }
      },
      error: (err) => {
        loading.dismiss();
      },
    });
  }

  async confirmRemoveStudentFromCourse(studentId: number | null) {
    if (!studentId || !this.courseId) return;
    const alert = await this.alertCtrl.create({
      header: 'Confirm Removal',
      message: 'Are you sure you want to remove this student from the course?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Remove',
          handler: () =>
            this.removeStudentFromCourse(studentId, this.courseId!),
        },
      ],
    });
    await alert.present();
  }

  private async removeStudentFromCourse(studentId: number, courseId: number) {
    const loading = await this.loadingCtrl.create({
      message: 'Removing student...',
    });
    await loading.present();
    const assocDto: CourseStudentAssocDto = {
      idStudent: studentId,
      idCourse: courseId,
    };
    this.studentService.removeStudentFromCourse(assocDto).subscribe({
      next: (response) => {
        loading.dismiss();
        if (
          response.status &&
          response.status.some((s) => s.code !== ServerErrorEnum.OK)
        ) {
        } else {
          this.presentToast('Student removed successfully.', 'success');
          this.loadCourseDetails();
        }
      },
      error: (err) => {
        loading.dismiss();
      },
    });
  }

  async openAddStudentModal() {
    await this.loadAvailableStudentsForModal();

    if (this.availableStudents.length === 0) {
      this.presentToast(
        'No students available to add, or all eligible students are already in a course.',
        'medium'
      );
      return;
    }

    const alertInputs: IonAlertInput[] = this.availableStudents.map(
      (student) => ({
        name: 'studentId',
        type: 'radio',
        label: `${student.firstName} ${student.lastName} (${student.serialNumber})`,
        value: student.id,
      })
    );

    if (alertInputs.length === 0) {
      this.presentToast(
        'No students available to add to this course.',
        'medium'
      );
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Add Student to Course',
      inputs: alertInputs,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Add',
          handler: (selectedStudentId) => {
            if (selectedStudentId && this.courseId) {
              this.addStudentToCourse(selectedStudentId, this.courseId);
            } else if (!selectedStudentId) {
              this.presentToast('No student selected.', 'warning');
            }
          },
        },
      ],
    });
    await alert.present();
  }

  async loadAvailableStudentsForModal() {
    if (
      !this.isLoadingStudents &&
      this.availableStudents.length > 0 &&
      this.course
    ) {
      const enrolledStudentIds = new Set(
        this.course.students?.map((s) => s.id)
      );
      this.availableStudents = this.availableStudents.filter(
        (s) => !enrolledStudentIds.has(s.id) && !s.course
      );
      return;
    }

    this.isLoadingStudents = true;
    const loading = await this.loadingCtrl.create({
      message: 'Loading students...',
    });
    await loading.present();
    const filter: SimpleStringFilterDto = {
      filter: null,
      pagination: { pageNumber: 0, pageSize: 200 },
    };
    this.studentService.filterStudents(filter).subscribe({
      next: (res) => {
        loading.dismiss();
        this.isLoadingStudents = false;
        let allStudents = res.slice?.content || [];
        if (this.course && this.course.students) {
          const enrolledStudentIds = new Set(
            this.course.students.map((s) => s.id)
          );
          this.availableStudents = allStudents.filter(
            (s) => !enrolledStudentIds.has(s.id) && !s.course
          );
        } else {
          this.availableStudents = allStudents.filter((s) => !s.course);
        }

        if (this.availableStudents.length === 0 && allStudents.length > 0) {
          this.presentToast(
            'All available students are already assigned to a course.',
            'medium'
          );
        }
      },
      error: (err) => {
        loading.dismiss();
        this.isLoadingStudents = false;
        this.presentToast('Failed to load students.', 'danger');
      },
    });
  }

  private async addStudentToCourse(studentId: number, courseId: number) {
    const loading = await this.loadingCtrl.create({
      message: 'Adding student to course...',
    });
    await loading.present();
    const assocDto: CourseStudentAssocDto = {
      idStudent: studentId,
      idCourse: courseId,
    };
    this.studentService.associateStudentToCourse(assocDto).subscribe({
      next: (response) => {
        loading.dismiss();
        if (
          response.status &&
          response.status.some((s) => s.code !== ServerErrorEnum.OK)
        ) {
        } else {
          this.presentToast('Student added successfully.', 'success');
          this.loadCourseDetails();
          this.availableStudents = this.availableStudents.filter(
            (s) => s.id !== studentId
          );
        }
      },
      error: (err) => {
        loading.dismiss();
      },
    });
  }

  goToEditCourse() {
    if (this.courseId) {
      this.router.navigate(['/tabs/courses/edit', this.courseId]);
    }
  }
}
