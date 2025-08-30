import { CourseDto } from './course.dto';

export interface TeacherDto {
  id: number | null;
  firstName: string | null;
  lastName: string | null;
  title: string | null;
  courses: CourseDto[] | null;
}
