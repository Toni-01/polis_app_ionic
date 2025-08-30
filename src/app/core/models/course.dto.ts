import { StudentDto } from './student.dto';
import { TeacherDto } from './teacher.dto';

export interface CourseDto {
  id: number | null;
  code: string | null;
  title: string | null;
  description: string | null;
  year: number | null;
  teacher: TeacherDto | null;
  students: StudentDto[] | null;
}

export interface CourseTeacherAssocDto {
  idTeacher: number | null;
  idCourse: number | null;
}
