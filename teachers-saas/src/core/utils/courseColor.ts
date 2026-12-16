type CourseColor = {
  from: string;
  to: string;
  text: string;
  bar: string;
  chipBg: string;
  chipText: string;
  darkChipBg: string;
  darkChipText: string;
};

// Class strings are written out literally so Tailwind can see them.
// One brand blue for every course (user asked: course cards blue everywhere).
const COURSE_COLOR: CourseColor = { from: "from-primary", to: "to-primary-darkest", text: "text-primary-dark dark:text-blue-300", bar: "bg-primary", chipBg: "bg-primary-bg", chipText: "text-primary-dark", darkChipBg: "dark:bg-primary-darkest/40", darkChipText: "dark:text-blue-300" };

/** Course colour; same for every course. */
export function courseColor(_courseId: string): CourseColor {
  return COURSE_COLOR;
}
