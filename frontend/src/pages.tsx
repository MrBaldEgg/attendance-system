import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiGet, apiSend } from './api';

//  Группы 
export function GroupsPage() {
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet('/groups').then((data) => {
      setGroups(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div>Загрузка...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Группы</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {groups.map((g) => (
          <Link
            key={g.id}
            to={'/groups/' + g.id}
            className="block bg-slate-800 p-4 rounded hover:bg-slate-700"
          >
            <div className="font-semibold">{g.name}</div>
            <div className="text-sm text-slate-400">
              {g.course} курс, {g.semester} семестр
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

//  Одна группа 
export function GroupPage() {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    apiGet('/groups/' + id).then(setData);
  }, [id]);

  if (!data) return <div>Загрузка...</div>;

  return (
    <div>
      <Link to="/groups" className="text-slate-400 text-sm hover:text-white">
        ← назад
      </Link>
      <h1 className="text-2xl font-bold mt-1 mb-4">{data.name}</h1>

      <h2 className="font-semibold mb-2">Студенты</h2>
      <table className="w-full text-sm mb-6">
        <thead className="text-left text-slate-400">
          <tr>
            <th className="pb-2">ФИО</th>
            <th className="pb-2">Зачётка</th>
          </tr>
        </thead>
        <tbody>
          {data.students.map((s: any) => (
            <tr key={s.id} className="border-t border-slate-700">
              <td className="py-2">{s.fullName}</td>
              <td className="py-2 text-slate-400">{s.recordBook}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="font-semibold mb-2">Занятия</h2>
      <table className="w-full text-sm">
        <thead className="text-left text-slate-400">
          <tr>
            <th className="pb-2">Дата</th>
            <th className="pb-2">Тема</th>
          </tr>
        </thead>
        <tbody>
          {data.lessons.map((l: any) => (
            <tr key={l.id} className="border-t border-slate-700">
              <td className="py-2 text-slate-400">
                {new Date(l.date).toLocaleDateString('ru-RU')}
              </td>
              <td className="py-2">{l.topic}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

//  Массовая отметка 
export function AttendancePage() {
  const [lessons, setLessons] = useState<any[]>([]);
  const [lessonId, setLessonId] = useState('');
  const [students, setStudents] = useState<any[]>([]);
  const [statuses, setStatuses] = useState<Record<number, string>>({});

  useEffect(() => {
    apiGet('/lessons').then(setLessons);
  }, []);

  useEffect(() => {
    if (!lessonId) return;
    apiGet('/lessons/' + lessonId + '/attendance').then((data) => {
      setStudents(data.students);
      const init: Record<number, string> = {};
      data.students.forEach((s: any) => {
        init[s.studentId] = s.status || 'present';
      });
      setStatuses(init);
    });
  }, [lessonId]);

  async function save() {
    const records = Object.keys(statuses).map((sid) => ({
      studentId: Number(sid),
      status: statuses[Number(sid)],
    }));
    await apiSend('/lessons/' + lessonId + '/attendance', 'PATCH', { records });
    alert('Сохранено');
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Отметка посещаемости</h1>

      <select
        className="bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-4 w-full max-w-xl"
        value={lessonId}
        onChange={(e) => setLessonId(e.target.value)}
      >
        <option value="">— выберите занятие —</option>
        {lessons.map((l) => (
          <option key={l.id} value={l.id}>
            {new Date(l.date).toLocaleDateString('ru-RU')} — {l.group?.name} — {l.topic}
          </option>
        ))}
      </select>

      {students.length > 0 && (
        <div className="bg-slate-800 rounded p-4">
          <table className="w-full text-sm">
            <tbody>
              {students.map((s) => (
                <tr key={s.studentId} className="border-t border-slate-700 first:border-0">
                  <td className="py-2">{s.fullName}</td>
                  <td className="py-2 w-48">
                    <select
                      className="bg-slate-900 border border-slate-700 rounded px-2 py-1 w-full"
                      value={statuses[s.studentId]}
                      onChange={(e) =>
                        setStatuses({ ...statuses, [s.studentId]: e.target.value })
                      }
                    >
                      <option value="present">Присутствует</option>
                      <option value="absent">Отсутствует</option>
                      <option value="late">Опоздал</option>
                      <option value="excused">Уважительная</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            onClick={save}
            className="mt-4 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded"
          >
            Сохранить
          </button>
        </div>
      )}
    </div>
  );
}

//  Отчёты 
export function ReportsPage() {
  const [groups, setGroups] = useState<any[]>([]);
  const [groupId, setGroupId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    apiGet('/groups').then(setGroups);
  }, []);

  useEffect(() => {
    if (!groupId) return;
    let url = '/reports/group/' + groupId;
    const params = [];
    if (from) params.push('from=' + from);
    if (to) params.push('to=' + to);
    if (params.length) url += '?' + params.join('&');
    apiGet(url).then(setReport);
  }, [groupId, from, to]);

  const pdfUrl = groupId
    ? `http://localhost:3000/api/reports/group/${groupId}/pdf${
        from || to ? '?' + [from && `from=${from}`, to && `to=${to}`].filter(Boolean).join('&') : ''
      }`
    : '';

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Отчёты</h1>

      <div className="flex flex-wrap gap-3 mb-6">
        <select
          className="bg-slate-800 border border-slate-700 rounded px-3 py-2"
          value={groupId}
          onChange={(e) => setGroupId(e.target.value)}
        >
          <option value="">— группа —</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
        <input
          type="date"
          className="bg-slate-800 border border-slate-700 rounded px-3 py-2"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <input
          type="date"
          className="bg-slate-800 border border-slate-700 rounded px-3 py-2"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
        {pdfUrl && (
          <a
            href={pdfUrl}
            target="_blank"
            className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded"
          >
            Скачать PDF
          </a>
        )}
      </div>

      {report && (
        <>
          <div className="mb-4 text-slate-300">
            Занятий: <b>{report.totals.lessonsInPeriod}</b> · Средний %:{' '}
            <b>{report.totals.percentage}%</b>
          </div>

          <table className="w-full text-sm bg-slate-800 rounded">
            <thead className="text-left text-slate-400">
              <tr>
                <th className="p-3">Студент</th>
                <th className="p-3">Занятий</th>
                <th className="p-3">Посещено</th>
                <th className="p-3">Уваж.</th>
                <th className="p-3">Неуваж.</th>
                <th className="p-3">%</th>
              </tr>
            </thead>
            <tbody>
              {report.students.map((s: any) => (
                <tr key={s.studentId} className="border-t border-slate-700">
                  <td className="p-3">
                    {s.fullName}
                    <div className="text-xs text-slate-500">{s.recordBook}</div>
                  </td>
                  <td className="p-3">{s.lessons}</td>
                  <td className="p-3">{s.attended}</td>
                  <td className="p-3 text-green-400">{s.missedExcused}</td>
                  <td className="p-3 text-red-400">{s.missedUnexcused}</td>
                  <td className="p-3 font-bold">{s.percentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}