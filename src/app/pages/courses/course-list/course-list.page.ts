import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import {
  AlertController,
  IonInfiniteScroll,
  LoadingController,
  ToastController,
  IonicModule,
} from '@ionic/angular';
import { CourseService } from '../../../core/services/course.service';
import { CourseDto } from '../../../core/models/course.dto';
import {
  Pagination,
  ServerErrorEnum,
  SimpleStringFilterDto,
  Slice,
} from '../../../core/models/common.dto';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';

@Component({
  selector: 'app-course-list',
  templateUrl: './course-list.page.html',
  styleUrls: ['./course-list.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, SharedModule],
})
export class CourseListPage implements OnInit {
  @ViewChild(IonInfiniteScroll) infiniteScroll?: IonInfiniteScroll;

  courses: CourseDto[] = [];
  currentPagination: Pagination = { pageNumber: 0, pageSize: 15 };
  currentSearchTerm: string | null = null;
  isLoading = false;
  initialLoadComplete = false;

  private activeLoader: HTMLIonLoadingElement | null = null;

  constructor(
    private courseService: CourseService,
    private router: Router,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    console.log('CourseListPage: ngOnInit');
  }

  ionViewWillEnter() {
    console.log('CourseListPage: ionViewWillEnter');
    this.resetAndLoadCourses();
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

  async presentAppLoader(message: string) {
    console.log(
      'CourseListPage: presentAppLoader called with message -',
      message
    );
    if (this.activeLoader) {
      console.log(
        'CourseListPage: An active loader exists, attempting to dismiss it first.'
      );
      try {
        await this.activeLoader.dismiss();
        console.log('CourseListPage: Previous active loader dismissed.');
      } catch (e) {
        console.warn(
          'CourseListPage: Error dismissing previous active loader:',
          e
        );
      }
      this.activeLoader = null;
    }
    this.activeLoader = await this.loadingCtrl.create({ message });
    await this.activeLoader.present();
    console.log('CourseListPage: New loader presented.');
  }

  async dismissAppLoader() {
    console.log('CourseListPage: dismissAppLoader called.');
    if (this.activeLoader) {
      console.log(
        'CourseListPage: Active loader found, attempting to dismiss.'
      );
      try {
        await this.activeLoader.dismiss();
        console.log('CourseListPage: Active loader successfully dismissed.');
      } catch (e) {
        console.warn('CourseListPage: Error dismissing active loader:', e);
      }
      this.activeLoader = null;
    } else {
      console.log('CourseListPage: No active loader to dismiss.');
    }
  }

  async loadCourses(event?: any, isInitialSearch: boolean = false) {
    console.log(
      `%c[LOAD COURSES START]%c Page: ${this.currentPagination.pageNumber}, isInitialSearch: ${isInitialSearch}, Current courses count: ${this.courses.length}, SearchTerm: '${this.currentSearchTerm}'`,
      'color: blue; font-weight: bold;',
      'color: blue;'
    );

    if (this.isLoading && !isInitialSearch) {
      console.log(
        'CourseListPage: Already loading (isLoading=true), and not an initial search. Skipping.'
      );
      if (event?.target?.complete) event.target.complete();
      return;
    }
    this.isLoading = true;
    if (isInitialSearch) {
      console.log(
        'CourseListPage: Initial search true. Resetting local pagination pageNumber to 0 and courses array.'
      );
      if (this.infiniteScroll) {
        this.infiniteScroll.disabled = false;
        console.log(
          'CourseListPage: Infinite scroll component re-enabled for initial search.'
        );
      }
    }

    const pageNumForRequest = this.currentPagination.pageNumber;

    if (pageNumForRequest === 0 || isInitialSearch) {
      await this.presentAppLoader('Loading courses...');
    }

    const filterDto: SimpleStringFilterDto = {
      filter: this.currentSearchTerm,
      pagination: {
        pageNumber: pageNumForRequest,
        pageSize: this.currentPagination.pageSize,
      },
    };
    console.log(
      `%c[REQUESTING]%c filterDto: ${JSON.stringify(filterDto)}`,
      'color: green; font-weight: bold;',
      'color: green;'
    );

    this.courseService.filterCourses(filterDto).subscribe({
      next: (response) => {
        console.log(
          `%c[RESPONSE RECEIVED]%c For Page requested: ${pageNumForRequest}`,
          'color: purple; font-weight: bold;',
          'color: purple;'
        );

        this.isLoading = false;
        if (pageNumForRequest === 0) {
          this.initialLoadComplete = true;
          console.log(
            'CourseListPage: Initial load complete (page 0 processed).'
          );
        }

        const responseSlice = response.slice as Slice<CourseDto>;

        if (responseSlice?.content?.length > 0) {
          const newContentIds = responseSlice.content
            .map((c) => c.id)
            .join(', ');
          console.log(
            `%c[DATA RECEIVED]%c New course IDs: [${newContentIds}]. Current courses before handling: ${this.courses.length}`,
            'color: orange; font-weight: bold;',
            'color: orange;'
          );

          if (isInitialSearch) {
            this.courses = responseSlice.content;
            console.log(
              `%c[DATA SET]%c Initial search. Courses array replaced. New count: ${this.courses.length}`,
              'color: brown; font-weight: bold;',
              'color: brown;'
            );
          } else {
            this.courses = this.courses.concat(responseSlice.content);
            console.log(
              `%c[DATA APPENDED]%c Courses array concatenated. New count: ${this.courses.length}`,
              'color: brown; font-weight: bold;',
              'color: brown;'
            );
          }

          this.currentPagination.pageNumber = pageNumForRequest + 1;
          console.log(
            `%c[PAGINATION UPDATE]%c this.currentPagination.pageNumber set to: ${this.currentPagination.pageNumber} (for next request)`,
            'color: red; font-weight: bold;',
            'color: red;'
          );
        } else {
          console.log(
            '%c[NO NEW DATA]%c Response slice or content was empty.',
            'color: gray; font-weight: bold;',
            'color: gray;'
          );
        }

        if (this.infiniteScroll) {
          const hasMoreData = responseSlice ? !responseSlice.last : false;
          this.infiniteScroll.disabled = !hasMoreData;
          console.log(
            `CourseListPage: Infinite scroll disabled state: ${this.infiniteScroll.disabled}. HasMoreData: ${hasMoreData} (from slice.last: ${responseSlice?.last})`
          );
        }

        console.log('CourseListPage: About to dismiss loader in NEXT.');
        this.dismissAppLoader().then(() => {
          if (event?.target?.complete) {
            event.target.complete();
            console.log(
              'CourseListPage: Infinite scroll event.target.complete() called in NEXT.'
            );
          }
        });
      },
      error: (errResp) => {
        console.error(
          'CourseListPage: filterCourses - ERROR callback reached.',
          errResp
        );
        this.isLoading = false;
        if (pageNumForRequest === 0) this.initialLoadComplete = true;

        if (this.infiniteScroll) {
          this.infiniteScroll.disabled = true;
          console.log('CourseListPage: Infinite scroll disabled due to error.');
        }
        console.log('CourseListPage: About to dismiss loader in ERROR.');
        this.dismissAppLoader().then(() => {
          if (event?.target?.complete) event.target.complete();
        });
      },
      complete: () => {
        console.log(
          'CourseListPage: filterCourses - COMPLETE callback reached.'
        );
      },
    });
  }

  async resetAndLoadCourses(isNewSearchTrigger: boolean = false) {
    console.log(
      `CourseListPage: resetAndLoadCourses called. Is new search trigger: ${isNewSearchTrigger}`
    );
    await this.dismissAppLoader();
    this.isLoading = false;

    this.currentPagination.pageNumber = 0;
    this.courses = [];
    if (this.infiniteScroll) {
      this.infiniteScroll.disabled = false;
      console.log(
        'CourseListPage: Infinite scroll explicitly re-enabled in resetAndLoadCourses.'
      );
    }
    this.initialLoadComplete = false;
    this.loadCourses(null, true);
  }

  handleSearch(searchTerm: string | null) {
    console.log('CourseListPage: Search term changed to:', searchTerm);
    this.currentSearchTerm = searchTerm;
    this.resetAndLoadCourses(true);
  }

  goToAddCourse() {
    this.router.navigateByUrl('/tabs/courses/new');
  }

  goToEditCourse(courseId: number | null, event: Event) {
    event.stopPropagation();
    if (courseId) this.router.navigate(['/tabs/courses/edit', courseId]);
  }

  goToCourseDetail(courseId: number | null) {
    if (courseId) this.router.navigate(['/tabs/courses/detail', courseId]);
  }

  async confirmDelete(courseId: number | null, event: Event) {
    event.stopPropagation();
    if (!courseId) return;

    const alert = await this.alertCtrl.create({
      header: 'Confirm Delete',
      message:
        'Are you sure you want to delete this course? This may fail if it has active relationships.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', handler: () => this.deleteCourse(courseId) },
      ],
    });
    await alert.present();
  }

  private async deleteCourse(courseId: number) {
    await this.presentAppLoader('Deleting course...');

    this.courseService.deleteCourse({ id: courseId }).subscribe({
      next: (response) => {
        this.dismissAppLoader();
        if (response.status?.some((s) => s.code !== ServerErrorEnum.OK)) {
          console.warn(
            'CourseListPage: Delete course responded with error statuses:',
            response.status
          );
        } else {
          this.presentToast('Course deleted successfully.', 'success');
          this.resetAndLoadCourses();
        }
      },
      error: (errResp) => {
        this.dismissAppLoader();
        console.error('Error deleting course', errResp);
      },
    });
  }
}
