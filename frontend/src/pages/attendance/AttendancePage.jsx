import { CalendarCheck } from 'lucide-react';
import { ModulePlaceholderPage } from '../../components/common/ModulePlaceholderPage';

export function AttendancePage() {
  return (
    <ModulePlaceholderPage
      title="Attendance Management"
      subtitle="Record daily artisan attendance, working hours, and attendance history."
      breadcrumb="Workforce / Attendance"
      icon={CalendarCheck}
      features={[
        'Daily unit-wise attendance register',
        'Working hours & shift tracking',
        'Monthly attendance summaries',
        'Wage calculation integration',
      ]}
    />
  );
}
