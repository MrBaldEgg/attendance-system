import { prisma } from '../db';

type DateRange = { from?: Date; to?: Date };

const dateFilter = (range: DateRange) => {
  const filter: Record<string, Date> = {};
  if (range.from) filter.gte = range.from;
  if (range.to) filter.lte = range.to;
  return Object.keys(filter).length ? filter : undefined;
};

const calcStats = (
  statuses: ('present' | 'absent' | 'late' | 'excused')[],
) => {
  const present = statuses.filter((s) => s === 'present').length;
  const late = statuses.filter((s) => s === 'late').length;
  const absent = statuses.filter((s) => s === 'absent').length;
  const excused = statuses.filter((s) => s === 'excused').length;
  const attended = present + late;
  const total = statuses.length;
  const percentage = total === 0 ? 0 : Math.round((attended / total) * 1000) / 10;

  return {
    lessons: total,
    attended,
    present,
    late,
    missedExcused: excused,     // уважительная причина
    missedUnexcused: absent,    // неуважительная причина
    percentage,
  };
};

export const reportService = {
  async studentReport(studentId: number, range: DateRange) {
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: { group: true },
    });
    if (!student) return null;

    const where: any = { studentId, lesson: {} };
    const df = dateFilter(range);
    if (df) where.lesson.date = df;

    const attendances = await prisma.attendance.findMany({
      where,
      include: { lesson: true },
      orderBy: { lesson: { date: 'asc' } },
    });

    const stats = calcStats(attendances.map((a) => a.status));

    return {
      student: {
        id: student.id,
        fullName: student.fullName,
        recordBook: student.recordBook,
        group: { id: student.group.id, name: student.group.name },
      },
      period: { from: range.from ?? null, to: range.to ?? null },
      totals: stats,
      attendances: attendances.map((a) => ({
        lessonId: a.lessonId,
        date: a.lesson.date,
        topic: a.lesson.topic,
        status: a.status,
      })),
    };
  },

  async groupReport(groupId: number, range: DateRange) {
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: { students: { orderBy: { fullName: 'asc' } } },
    });
    if (!group) return null;

    const df = dateFilter(range);
    const lessonWhere: any = { groupId };
    if (df) lessonWhere.date = df;

    const lessons = await prisma.lesson.findMany({
      where: lessonWhere,
      select: { id: true },
    });
    const lessonIds = lessons.map((l) => l.id);

    const attendances = await prisma.attendance.findMany({
      where: { lessonId: { in: lessonIds } },
    });

    const byStudent = new Map<number, ('present' | 'absent' | 'late' | 'excused')[]>();
    for (const a of attendances) {
      if (!byStudent.has(a.studentId)) byStudent.set(a.studentId, []);
      byStudent.get(a.studentId)!.push(a.status);
    }

    const students = group.students.map((s) => ({
      studentId: s.id,
      fullName: s.fullName,
      recordBook: s.recordBook,
      ...calcStats(byStudent.get(s.id) ?? []),
    }));

    const totalAttendance = students.reduce((acc, s) => acc + s.lessons, 0);
    const totalAttended = students.reduce((acc, s) => acc + s.attended, 0);
    const groupPercentage =
      totalAttendance === 0
        ? 0
        : Math.round((totalAttended / totalAttendance) * 1000) / 10;

    return {
      group: {
        id: group.id,
        name: group.name,
        course: group.course,
        semester: group.semester,
      },
      period: { from: range.from ?? null, to: range.to ?? null },
      totals: {
        lessonsInPeriod: lessons.length,
        attendanceRecords: totalAttendance,
        attended: totalAttended,
        percentage: groupPercentage,
      },
      students,
    };
  },
};