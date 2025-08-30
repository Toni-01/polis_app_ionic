export interface LongIdDto {
  id: number | null;
}

export interface Pagination {
  pageNumber: number;
  pageSize: number;
  sort?: Sorting[];
}

export interface Sorting {
  field: string;
  direction: string;
  ignoreCase?: boolean;
  nullHandling?: string;
}

export interface SimpleStringFilterDto {
  filter: string | null;
  pagination: Pagination;
}

export interface ServerStatus {
  code: ServerErrorEnum;
  severity: ErrorSeverityEnum;
  message: string;
  action: string;
  helpReference?: string;
  traceId?: string;
}

export interface ResponseWithStatusDto {
  status: ServerStatus[];
}

export interface RespSingleDto<T> extends ResponseWithStatusDto {
  data: T | null;
}

export interface Slice<T> {
  content: T[];
  pageable: {
    sort: {
      sorted: boolean;
      unsorted: boolean;
      empty: boolean;
    };
    offset: number;
    pageNumber: number;
    pageSize: number;
    paged: boolean;
    unpaged: boolean;
  };
  last: boolean;
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  sort: {
    sorted: boolean;
    unsorted: boolean;
    empty: boolean;
  };
  first: boolean;
  numberOfElements: number;
  empty: boolean;
  hasNext?: boolean;
}

export interface RespSliceDto<T> extends ResponseWithStatusDto {
  slice: Slice<T> | null;
}

export enum ErrorSeverityEnum {
  OK = 0,
  INFO = 1,
  WARNING = 2,
  ERROR = 3,
  FATAL = 4,
}

export enum ServerErrorEnum {
  OK = 'OK',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
  TEACHER_MISSING = 'TEACHER_MISSING',
  COURSE_MISSING = 'COURSE_MISSING',
  COURSE_NOT_FOUND = 'COURSE_NOT_FOUND',
  TEACHER_NOT_FOUND = 'TEACHER_NOT_FOUND',
  STUDENT_NOT_FOUND = 'STUDENT_NOT_FOUND',
  FILTER_MISSING = 'FILTER_MISSING',
  STUDENT_MISSING = 'STUDENT_MISSING',
  DELETE_COURSE_NOT_ALLOWED = 'DELETE_COURSE_NOT_ALLOWED',
  DELETE_TEACHER_NOT_ALLOWED = 'DELETE_TEACHER_NOT_ALLOWED',
  DELETE_STUDENT_NOT_ALLOWED = 'DELETE_STUDENT_NOT_ALLOWED',
}
