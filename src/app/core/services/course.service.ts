import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { CourseDto, CourseTeacherAssocDto } from '../models/course.dto';
import {
  LongIdDto,
  SimpleStringFilterDto,
  RespSingleDto,
  RespSliceDto,
} from '../models/common.dto';

@Injectable({
  providedIn: 'root',
})
export class CourseService {
  private basePath = '/';
  constructor(private apiService: ApiService) {}

  upsertCourse(course: CourseDto): Observable<RespSingleDto<CourseDto>> {
    return this.apiService.post<RespSingleDto<CourseDto>>(
      `${this.basePath}upsertCourse`,
      course
    );
  }

  filterCourses(
    filter: SimpleStringFilterDto
  ): Observable<RespSliceDto<CourseDto>> {
    return this.apiService.post<RespSliceDto<CourseDto>>(
      `${this.basePath}filterCourses`,
      filter
    );
  }

  deleteCourse(idDto: LongIdDto): Observable<RespSingleDto<void>> {
    return this.apiService.post<RespSingleDto<void>>(
      `${this.basePath}deleteCourse`,
      idDto
    );
  }

  getCourse(idDto: LongIdDto): Observable<RespSingleDto<CourseDto>> {
    return this.apiService.post<RespSingleDto<CourseDto>>(
      `${this.basePath}getCourse`,
      idDto
    );
  }

  associateTeacherToCourse(
    assocDto: CourseTeacherAssocDto
  ): Observable<RespSingleDto<void>> {
    return this.apiService.post<RespSingleDto<void>>(
      `${this.basePath}associateTeacherToCourse`,
      assocDto
    );
  }

  removeTeacherFromCourse(
    assocDto: CourseTeacherAssocDto
  ): Observable<RespSingleDto<void>> {
    return this.apiService.post<RespSingleDto<void>>(
      `${this.basePath}removeTeacherFromCourse`,
      assocDto
    );
  }
}
