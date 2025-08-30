import { CourseDto } from './course.dto';

export interface StudentDto {
  id: number | null;
  firstName: string | null;
  lastName: string | null;
  serialNumber: string | null;
  course: CourseDto | null;
}

export interface CourseStudentAssocDto {
  idStudent: number | null;
  idCourse: number | null;
}
