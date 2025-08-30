import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { TeacherDto } from '../models/teacher.dto';
import {
  LongIdDto,
  SimpleStringFilterDto,
  RespSingleDto,
  RespSliceDto,
} from '../models/common.dto';

@Injectable({
  providedIn: 'root',
})
export class TeacherService {
  private basePath = '/';

  constructor(private apiService: ApiService) {}

  upsertTeacher(teacher: TeacherDto): Observable<RespSingleDto<TeacherDto>> {
    return this.apiService.post<RespSingleDto<TeacherDto>>(
      `${this.basePath}upsertTeacher`,
      teacher
    );
  }

  filterTeachers(
    filter: SimpleStringFilterDto
  ): Observable<RespSliceDto<TeacherDto>> {
    return this.apiService.post<RespSliceDto<TeacherDto>>(
      `${this.basePath}filterTeachers`,
      filter
    );
  }

  deleteTeacher(idDto: LongIdDto): Observable<RespSingleDto<void>> {
    return this.apiService.post<RespSingleDto<void>>(
      `${this.basePath}deleteTeacher`,
      idDto
    );
  }

  getTeacher(idDto: LongIdDto): Observable<RespSingleDto<TeacherDto>> {
    return this.apiService.post<RespSingleDto<TeacherDto>>(
      `${this.basePath}getTeacher`,
      idDto
    );
  }
}
