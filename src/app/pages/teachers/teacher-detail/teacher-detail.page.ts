import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
  LoadingController,
  NavController,
  ToastController,
  IonicModule,
} from '@ionic/angular';
import { TeacherService } from '../../../core/services/teacher.service';
import { TeacherDto } from '../../../core/models/teacher.dto';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';

@Component({
  selector: 'app-teacher-detail',
  templateUrl: './teacher-detail.page.html',
  styleUrls: ['./teacher-detail.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, SharedModule],
})
export class TeacherDetailPage implements OnInit {
  teacher: TeacherDto | null = null;
  teacherId: number | null = null;
  isLoading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private teacherService: TeacherService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private navCtrl: NavController
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.teacherId = +id;
      this.loadTeacherDetails();
    } else {
      this.presentToast('Teacher ID not found.', 'danger');
      this.navCtrl.back();
    }
  }

  ionViewWillEnter() {
    if (this.teacherId && this.teacher) {
      this.loadTeacherDetails();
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

  async loadTeacherDetails(refresher?: any) {
    if (!this.teacherId) return;
    this.isLoading = true;
    const loading = await this.loadingCtrl.create({
      message: 'Loading teacher details...',
    });
    if (!refresher) await loading.present();

    this.teacherService.getTeacher({ id: this.teacherId }).subscribe({
      next: (response) => {
        if (!refresher) loading.dismiss();
        if (refresher) refresher.target.complete();
        this.isLoading = false;
        if (response.data) {
          this.teacher = response.data;
        } else {
          this.presentToast('Teacher not found.', 'danger');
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

  goToEditTeacher() {
    if (this.teacherId) {
      this.router.navigate(['/tabs/teachers/edit', this.teacherId]);
    }
  }

  goToCourseDetail(courseId: number | null | undefined) {
    if (courseId) {
      this.router.navigate(['/tabs/courses/detail', courseId]);
    }
  }
}
