import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { StudentDto, CourseStudentAssocDto } from '../models/student.dto';
import {
  LongIdDto,
  SimpleStringFilterDto,
  RespSingleDto,
  RespSliceDto,
} from '../models/common.dto';

@Injectable({
  providedIn: 'root',
})
export class StudentService {
  private basePath = '/';

  constructor(private apiService: ApiService) {}

  upsertStudent(student: StudentDto): Observable<RespSingleDto<StudentDto>> {
    return this.apiService.post<RespSingleDto<StudentDto>>(
      `${this.basePath}upsertStudent`,
      student
    );
  }

  filterStudents(
    filter: SimpleStringFilterDto
  ): Observable<RespSliceDto<StudentDto>> {
    return this.apiService.post<RespSliceDto<StudentDto>>(
      `${this.basePath}filterStudents`,
      filter
    );
  }

  deleteStudent(idDto: LongIdDto): Observable<RespSingleDto<void>> {
    return this.apiService.post<RespSingleDto<void>>(
      `${this.basePath}deleteStudent`,
      idDto
    );
  }

  getStudent(idDto: LongIdDto): Observable<RespSingleDto<StudentDto>> {
    return this.apiService.post<RespSingleDto<StudentDto>>(
      `${this.basePath}getStudent`,
      idDto
    );
  }

  associateStudentToCourse(
    assocDto: CourseStudentAssocDto
  ): Observable<RespSingleDto<void>> {
    return this.apiService.post<RespSingleDto<void>>(
      `${this.basePath}associateStudentToCourse`,
      assocDto
    );
  }

  removeStudentFromCourse(
    assocDto: CourseStudentAssocDto
  ): Observable<RespSingleDto<void>> {
    return this.apiService.post<RespSingleDto<void>>(
      `${this.basePath}removeStudentFromCourse`,
      assocDto
    );
  }
}
