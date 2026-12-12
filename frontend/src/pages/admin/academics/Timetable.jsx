import AcademicCrud from "../../../components/academics/AcademicCrud";

const config = {
  resource: "timetables",
  title: "Timetable",
  singular: "Timetable Entry",
  description: "Schedule class periods with teachers, subjects, rooms and time slots.",
  columns: [
    { key: "class_name", label: "Class" },
    { key: "section_name", label: "Section" },
    { key: "day", label: "Day" },
    { key: "period", label: "Period" },
    { key: "subject_name", label: "Subject" },
    { key: "teacher_name", label: "Teacher" },
    { key: "room", label: "Room" },
    { key: "start_time", label: "Start" },
    { key: "end_time", label: "End" }
  ],
  fields: [
    { name: "class_id", label: "Class", type: "select", required: true, optionsResource: "classes" },
    { name: "section_id", label: "Section", type: "select", required: true, optionsResource: "sections" },
    { name: "teacher_id", label: "Teacher", type: "select", required: true, optionsResource: "teachers", optionLabel: (item) => item.full_name || item.name || item.username || `#${item.id}` },
    { name: "subject_id", label: "Subject", type: "select", required: true, optionsResource: "subjects" },
    { name: "day", label: "Day", type: "select", required: true, options: [{"value": "Monday", "label": "Monday"}, {"value": "Tuesday", "label": "Tuesday"}, {"value": "Wednesday", "label": "Wednesday"}, {"value": "Thursday", "label": "Thursday"}, {"value": "Friday", "label": "Friday"}, {"value": "Saturday", "label": "Saturday"}] },
    { name: "period", label: "Period Number", type: "number", required: true },
    { name: "room", label: "Room / Lab", type: "text", required: false },
    { name: "start_time", label: "Start Time", type: "time", required: true },
    { name: "end_time", label: "End Time", type: "time", required: true },
    { name: "is_active", label: "Active", type: "checkbox", required: false }
  ],
  defaults: {"is_active": true},
};

export default function Timetable() {
  return <AcademicCrud config={config} />;
}
