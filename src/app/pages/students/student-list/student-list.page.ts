import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import {
  AlertController,
  IonInfiniteScroll,
  LoadingController,
  ToastController,
  IonicModule,
} from '@ionic/angular';
import { StudentService } from '../../../core/services/student.service';
import { StudentDto } from '../../../core/models/student.dto';
import {
  Pagination,
  ServerErrorEnum,
  SimpleStringFilterDto,
  Slice,
} from '../../../core/models/common.dto';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';

@Component({
  selector: 'app-student-list',
  templateUrl: './student-list.page.html',
  styleUrls: ['./student-list.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, SharedModule],
})
export class StudentListPage implements OnInit {
  @ViewChild(IonInfiniteScroll) infiniteScroll?: IonInfiniteScroll;

  students: StudentDto[] = [];
  currentPagination: Pagination = { pageNumber: 0, pageSize: 15 };
  currentSearchTerm: string | null = null;
  isLoading = false;
  initialLoadComplete = false;

  constructor(
    private studentService: StudentService,
    private router: Router,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {}

  ionViewWillEnter() {
    this.resetAndLoadStudents();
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

  async loadStudents(event?: any, isInitialSearch: boolean = false) {
    console.log(
      `StudentListPage: loadStudents called. Event: ${
        event ? 'present' : 'null'
      }, isInitialSearch: ${isInitialSearch}, Page: ${
        this.currentPagination.pageNumber
      }, Current students count: ${this.students.length}, SearchTerm: '${
        this.currentSearchTerm
      }'`
    );

    if (this.isLoading && !isInitialSearch) {
      console.log(
        'StudentListPage: Already loading (template spinner active), and not an initial search. Skipping.'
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
          message: 'Loading students...',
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
        `StudentListPage: [REQUESTING] filterDto: ${JSON.stringify(filterDto)}`
      );

      this.studentService.filterStudents(filterDto).subscribe({
        next: (response) => {
          console.log(
            `StudentListPage: [RESPONSE RECEIVED] For Page requested: ${pageNumForRequest}`
          );
          this.isLoading = false;
          if (pageNumForRequest === 0) this.initialLoadComplete = true;

          const responseSlice = response.slice as Slice<StudentDto>;
          if (responseSlice?.content?.length > 0) {
            if (isInitialSearch) {
              this.students = responseSlice.content;
              console.log(
                `StudentListPage: [DATA SET] Initial search. Students array replaced. New count: ${this.students.length}`
              );
            } else {
              this.students = this.students.concat(responseSlice.content);
              console.log(
                `StudentListPage: [DATA APPENDED] Students array concatenated. New count: ${this.students.length}`
              );
            }
            this.currentPagination.pageNumber = pageNumForRequest + 1;
            console.log(
              `StudentListPage: [PAGINATION UPDATE] this.currentPagination.pageNumber set to: ${this.currentPagination.pageNumber} (for next request)`
            );
          } else {
            console.log(
              'StudentListPage: [NO NEW DATA] Response slice or content was empty.'
            );
          }

          if (this.infiniteScroll) {
            const hasMoreData = responseSlice ? !responseSlice.last : false;
            this.infiniteScroll.disabled = !hasMoreData;
            console.log(
              `StudentListPage: Infinite scroll disabled state: ${this.infiniteScroll.disabled}. HasMoreData: ${hasMoreData}`
            );
          }
          if (event?.target?.complete) event.target.complete();
        },
        error: (errResp) => {
          console.error(
            'StudentListPage: filterStudents - ERROR callback reached.',
            errResp
          );
          this.isLoading = false;
          if (pageNumForRequest === 0) this.initialLoadComplete = true;
          if (this.infiniteScroll) this.infiniteScroll.disabled = true;
          if (event?.target?.complete) event.target.complete();
        },
        complete: () => {
          console.log(
            'StudentListPage: filterStudents - COMPLETE callback reached.'
          );
          if (overlayLoader) {
            overlayLoader
              .dismiss()
              .catch((e) =>
                console.warn(
                  'StudentListPage: Error dismissing overlayLoader in complete:',
                  e
                )
              );
          }
        },
      });
    } catch (error) {
      console.error(
        'StudentListPage: Synchronous error in loadStudents:',
        error
      );
      this.isLoading = false;
      if (overlayLoader) {
        overlayLoader
          .dismiss()
          .catch((e) =>
            console.warn(
              'StudentListPage: Error dismissing overlayLoader in catch:',
              e
            )
          );
      }
      if (event?.target?.complete) event.target.complete();
    }
  }

  resetAndLoadStudents(isNewSearchTrigger: boolean = false) {
    console.log(
      `StudentListPage: resetAndLoadStudents called. Is new search trigger: ${isNewSearchTrigger}`
    );
    this.loadingCtrl
      .getTop()
      .then((loader) => loader?.dismiss().catch(() => {}));

    this.currentPagination.pageNumber = 0;
    this.students = [];
    if (this.infiniteScroll) this.infiniteScroll.disabled = false;
    this.initialLoadComplete = false;
    this.isLoading = false;
    this.loadStudents(null, true);
  }

  handleSearch(searchTerm: string | null) {
    console.log('StudentListPage: Search term changed to:', searchTerm);
    this.currentSearchTerm = searchTerm;
    this.resetAndLoadStudents(true);
  }

  goToAddStudent() {
    this.router.navigateByUrl('/tabs/students/new');
  }

  goToEditStudent(studentId: number | null, event: Event) {
    event.stopPropagation();
    if (studentId) this.router.navigate(['/tabs/students/edit', studentId]);
  }

  goToStudentDetail(studentId: number | null) {
    if (studentId) this.router.navigate(['/tabs/students/detail', studentId]);
  }

  async confirmDelete(studentId: number | null, event: Event) {
    event.stopPropagation();
    if (!studentId) return;

    const alert = await this.alertCtrl.create({
      header: 'Confirm Delete',
      message:
        'Are you sure you want to delete this student? This may fail if associated with a course.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', handler: () => this.deleteStudent(studentId) },
      ],
    });
    await alert.present();
  }

  private async deleteStudent(studentId: number) {
    const loading = await this.loadingCtrl.create({
      message: 'Deleting student...',
    });
    await loading.present();

    this.studentService.deleteStudent({ id: studentId }).subscribe({
      next: (response) => {
        loading.dismiss();
        if (response.status?.some((s) => s.code !== ServerErrorEnum.OK)) {
        } else {
          this.presentToast('Student deleted successfully.', 'success');
          this.resetAndLoadStudents();
        }
      },
      error: (errResp) => {
        loading.dismiss();
        console.error('Error deleting student', errResp);
      },
    });
  }
}
