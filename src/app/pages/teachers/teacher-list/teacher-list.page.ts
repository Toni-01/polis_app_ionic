import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import {
  AlertController,
  IonInfiniteScroll,
  LoadingController,
  ToastController,
  IonicModule,
} from '@ionic/angular';
import { TeacherService } from '../../../core/services/teacher.service';
import { TeacherDto } from '../../../core/models/teacher.dto';
import {
  Pagination,
  ServerErrorEnum,
  SimpleStringFilterDto,
  Slice,
} from '../../../core/models/common.dto';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';

@Component({
  selector: 'app-teacher-list',
  templateUrl: './teacher-list.page.html',
  styleUrls: ['./teacher-list.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, SharedModule],
})
export class TeacherListPage implements OnInit {
  @ViewChild(IonInfiniteScroll) infiniteScroll?: IonInfiniteScroll;

  teachers: TeacherDto[] = [];
  currentPagination: Pagination = { pageNumber: 0, pageSize: 15 };
  currentSearchTerm: string | null = null;
  isLoading = false;
  initialLoadComplete = false;

  constructor(
    private teacherService: TeacherService,
    private router: Router,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {}

  ionViewWillEnter() {
    this.resetAndLoadTeachers();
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

  async loadTeachers(event?: any, isInitialSearch: boolean = false) {
    console.log(
      `TeacherListPage: loadTeachers called. Event: ${
        event ? 'present' : 'null'
      }, isInitialSearch: ${isInitialSearch}, Page: ${
        this.currentPagination.pageNumber
      }, Current teachers count: ${this.teachers.length}, SearchTerm: '${
        this.currentSearchTerm
      }'`
    );

    if (this.isLoading && !isInitialSearch) {
      console.log(
        'TeacherListPage: Already loading (template spinner active), and not an initial search. Skipping.'
      );
      if (event?.target?.complete) event.target.complete();
      return;
    }
    this.isLoading = true;
    const pageNumForRequest = this.currentPagination.pageNumber;
    let overlayLoader: HTMLIonLoadingElement | null = null;
    try {
      if (pageNumForRequest === 0 || isInitialSearch) {
        overlayLoader = await this.loadingCtrl.create({
          message: 'Loading teachers...',
        });
        await overlayLoader.present();
      }

      const filterDto: SimpleStringFilterDto = {
        filter: this.currentSearchTerm,
        pagination: {
          pageNumber: pageNumForRequest,
          pageSize: this.currentPagination.pageSize,
        },
      };
      console.log(
        `TeacherListPage: [REQUESTING] filterDto: ${JSON.stringify(filterDto)}`
      );

      this.teacherService.filterTeachers(filterDto).subscribe({
        next: (response) => {
          console.log(
            `TeacherListPage: [RESPONSE RECEIVED] For Page requested: ${pageNumForRequest}`
          );
          this.isLoading = false;
          if (pageNumForRequest === 0) this.initialLoadComplete = true;

          const responseSlice = response.slice as Slice<TeacherDto>;
          if (responseSlice?.content?.length > 0) {
            if (isInitialSearch) {
              this.teachers = responseSlice.content;
              console.log(
                `TeacherListPage: [DATA SET] Initial search. Teachers array replaced. New count: ${this.teachers.length}`
              );
            } else {
              this.teachers = this.teachers.concat(responseSlice.content);
              console.log(
                `TeacherListPage: [DATA APPENDED] Teachers array concatenated. New count: ${this.teachers.length}`
              );
            }
            this.currentPagination.pageNumber = pageNumForRequest + 1;
            console.log(
              `TeacherListPage: [PAGINATION UPDATE] this.currentPagination.pageNumber set to: ${this.currentPagination.pageNumber} (for next request)`
            );
          } else {
            console.log(
              'TeacherListPage: [NO NEW DATA] Response slice or content was empty.'
            );
          }

          if (this.infiniteScroll) {
            const hasMoreData = responseSlice ? !responseSlice.last : false;
            this.infiniteScroll.disabled = !hasMoreData;
            console.log(
              `TeacherListPage: Infinite scroll disabled state: ${this.infiniteScroll.disabled}. HasMoreData: ${hasMoreData}`
            );
          }
          if (event?.target?.complete) event.target.complete();
        },
        error: (errResp) => {
          console.error(
            'TeacherListPage: filterTeachers - ERROR callback reached.',
            errResp
          );
          this.isLoading = false;
          if (pageNumForRequest === 0) this.initialLoadComplete = true;
          if (this.infiniteScroll) this.infiniteScroll.disabled = true;
          if (event?.target?.complete) event.target.complete();
        },
        complete: () => {
          console.log(
            'TeacherListPage: filterTeachers - COMPLETE callback reached.'
          );
          if (overlayLoader) {
            overlayLoader
              .dismiss()
              .catch((e) =>
                console.warn(
                  'TeacherListPage: Error dismissing overlayLoader in complete:',
                  e
                )
              );
          }
        },
      });
    } catch (error) {
      console.error(
        'TeacherListPage: Synchronous error in loadTeachers:',
        error
      );
      this.isLoading = false;
      if (overlayLoader) {
        overlayLoader
          .dismiss()
          .catch((e) =>
            console.warn(
              'TeacherListPage: Error dismissing overlayLoader in catch:',
              e
            )
          );
      }
      if (event?.target?.complete) event.target.complete();
    }
  }

  resetAndLoadTeachers(isNewSearchTrigger: boolean = false) {
    console.log(
      `TeacherListPage: resetAndLoadTeachers called. Is new search trigger: ${isNewSearchTrigger}`
    );
    this.loadingCtrl
      .getTop()
      .then((loader) => loader?.dismiss().catch(() => {}));

    this.currentPagination.pageNumber = 0;
    this.teachers = [];
    if (this.infiniteScroll) this.infiniteScroll.disabled = false;
    this.initialLoadComplete = false;
    this.isLoading = false;
    this.loadTeachers(null, true);
  }

  handleSearch(searchTerm: string | null) {
    console.log('TeacherListPage: Search term changed to:', searchTerm);
    this.currentSearchTerm = searchTerm;
    this.resetAndLoadTeachers(true);
  }

  goToAddTeacher() {
    this.router.navigateByUrl('/tabs/teachers/new');
  }

  goToEditTeacher(teacherId: number | null, event: Event) {
    event.stopPropagation();
    if (teacherId) this.router.navigate(['/tabs/teachers/edit', teacherId]);
  }

  goToTeacherDetail(teacherId: number | null) {
    if (teacherId) this.router.navigate(['/tabs/teachers/detail', teacherId]);
  }

  async confirmDelete(teacherId: number | null, event: Event) {
    event.stopPropagation();
    if (!teacherId) return;

    const alert = await this.alertCtrl.create({
      header: 'Confirm Delete',
      message:
        'Are you sure you want to delete this teacher? This may fail if associated with courses.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', handler: () => this.deleteTeacher(teacherId) },
      ],
    });
    await alert.present();
  }

  private async deleteTeacher(teacherId: number) {
    const loading = await this.loadingCtrl.create({
      message: 'Deleting teacher...',
    });
    await loading.present();

    this.teacherService.deleteTeacher({ id: teacherId }).subscribe({
      next: (response) => {
        loading.dismiss();
        if (response.status?.some((s) => s.code !== ServerErrorEnum.OK)) {
        } else {
          this.presentToast('Teacher deleted successfully.', 'success');
          this.resetAndLoadTeachers();
        }
      },
      error: (errResp) => {
        loading.dismiss();
        console.error('Error deleting teacher', errResp);
      },
    });
  }
}
