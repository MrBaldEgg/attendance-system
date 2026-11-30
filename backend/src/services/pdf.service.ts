import puppeteer from 'puppeteer';
import { reportService } from './report.service';

const fmtDate = (d: Date | null) =>
  d ? new Date(d).toLocaleDateString('ru-RU') : '—';

const buildHtml = (report: Awaited<ReturnType<typeof reportService.groupReport>>) => {
  if (!report) return '';

  const periodText =
    report.period.from && report.period.to
      ? `${fmtDate(report.period.from)} — ${fmtDate(report.period.to)}`
      : 'весь период';

  const rows = report.students
    .map(
      (s, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${s.fullName}</td>
        <td>${s.recordBook}</td>
        <td>${s.lessons}</td>
        <td>${s.attended}</td>
        <td>${s.missedExcused}</td>
        <td>${s.missedUnexcused}</td>
        <td class="${s.percentage >= 75 ? 'ok' : s.percentage >= 50 ? 'warn' : 'bad'}">
          ${s.percentage}%
        </td>
      </tr>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 12px; color: #222; }
    h1 { font-size: 20px; margin: 0 0 6px; }
    .meta { color: #666; margin-bottom: 4px; }
    .subtitle { margin: 18px 0 6px; font-size: 14px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
    th { background: #f2f2f2; }
    tfoot td { font-weight: bold; background: #fafafa; }
    .ok { color: #2e7d32; }
    .warn { color: #ed6c02; }
    .bad { color: #c62828; }
  </style>
</head>
<body>
  <h1>Отчёт посещаемости группы ${report.group.name}</h1>
  <div class="meta">Курс: ${report.group.course}, семестр: ${report.group.semester}</div>
  <div class="meta">Период: ${periodText}</div>
  <div class="meta">Занятий в периоде: ${report.totals.lessonsInPeriod}</div>

  <div class="subtitle">Посещаемость по студентам</div>
  <table>
    <thead>
      <tr>
        <th>№</th>
        <th>Студент</th>
        <th>Зачётка</th>
        <th>Занятий</th>
        <th>Посещено</th>
        <th>Пропуск (уваж.)</th>
        <th>Пропуск (неуваж.)</th>
        <th>%</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr>
        <td colspan="3">Итого по группе</td>
        <td>${report.totals.lessonsInPeriod}</td>
        <td>${report.totals.attended}</td>
        <td colspan="2"></td>
        <td>${report.totals.percentage}%</td>
      </tr>
    </tfoot>
  </table>
</body>
</html>`;
};

export const pdfService = {
  async groupReportPdf(
    groupId: number,
    range: { from?: Date; to?: Date },
  ): Promise<Buffer | null> {
    const report = await reportService.groupReport(groupId, range);
    if (!report) return null;

    const html = buildHtml(report);

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'load' });
      await page.evaluate(() => (document as any).fonts.ready);

      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '15mm', bottom: '15mm', left: '12mm', right: '12mm' },
      });

      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  },
};